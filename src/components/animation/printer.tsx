// components/PrintBackground.tsx
"use client";

import { useEffect, useRef } from "react";

type Pt = [number, number];
type Seg = [number, number];

const LAYERS = 60; // печатных полос на высоту блоба
const LAYER_TIME = 0.16; // сек на слой (сборка ≈ 9.6 сек)
const HOLD_TIME = 1.6; // завершённый блоб держится и светится
const FADE_TIME = 1.6; // растворение перед новым циклом

// Палитра светлого фона
const C = {
  core: "240,158,43", // основной #F09E2B
  deep: "176,92,18", // тёмный след лазера и линии слоёв
  hi: "255,225,180", // светлый: свечение точки и подсветка ряда
};

// Блоб — радиальная функция с гармониками. Фазы гармоник кратны 2π
// за цикл, поэтому морфинг бесшовно зациклен.
const N = 64;
const HARMS: Array<[number, number]> = [
  [3, 0.16],
  [5, 0.1],
  [2, 0.07],
]; // [частота, амплитуда]
const PULSE = 0.05;

const contour = (
  phase01: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): Pt[] => {
  const pts: Pt[] = [];
  for (let i = 0; i < N; i++) {
    const th = (i / N) * 2 * Math.PI;
    let k = 1 + PULSE * Math.sin(2 * Math.PI * phase01);
    for (let j = 0; j < HARMS.length; j++) {
      const [f, a] = HARMS[j];
      k += a * Math.sin(f * th + 2 * Math.PI * (j + 1) * phase01 + j * 2.1);
    }
    pts.push([cx + rx * Math.cos(th) * k, cy - ry * Math.sin(th) * k]);
  }
  return pts;
};

// Пересечения горизонтальной линии с полигоном: пары, объединение наложений
const scanline = (y: number, pts: Pt[]): Seg[] => {
  const xs: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) {
      xs.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    }
  }
  xs.sort((a, b) => a - b);
  const merged: Seg[] = [];
  for (let i = 0; i + 1 < xs.length; i += 2) {
    const last = merged[merged.length - 1];
    if (last && xs[i] <= last[1] + 1e-9) last[1] = Math.max(last[1], xs[i + 1]);
    else merged.push([xs[i], xs[i + 1]]);
  }
  return merged;
};

const easeInOut = (p: number) =>
  p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

export default function Printer1() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      canvas.width = canvas.offsetWidth * dpr;
      canvas.height = canvas.offsetHeight * dpr;
    };
    resize();
    window.addEventListener("resize", resize);

    let t = 0;
    let last = performance.now();
    let raf = 0;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const BUILD = LAYERS * LAYER_TIME;
      const CYCLE = BUILD + HOLD_TIME + FADE_TIME;
      const phase = t - Math.floor(t / CYCLE) * CYCLE;
      const phase01 = (t / CYCLE) % 1;

      const rx = w * 0.3; // радиус блоба по X
      const ry = h * 0.24; // радиус блоба по Y
      const cx = w / 2;
      const cy = h * 0.5;

      // Контур блоба на текущей фазе — и его реальные границы
      const pts = contour(phase01, cx, cy, rx, ry);
      let bottom = -Infinity;
      let top = Infinity;
      for (const [, y] of pts) {
        if (y > bottom) bottom = y;
        if (y < top) top = y;
      }

      let alpha = 1;
      const building = phase < BUILD;
      const holding = !building && phase < BUILD + HOLD_TIME;
      const fading = !building && !holding;

      // прогресс печати: 0..1 от низа блоба до вершины
      const progress = building ? phase / BUILD : 1;
      if (fading)
        alpha = Math.max(1 - (phase - BUILD - HOLD_TIME) / FADE_TIME, 0);

      const layerH = (bottom - top) / LAYERS;
      const stripes = Math.min(Math.floor(progress * LAYERS), LAYERS);
      const laserY = bottom - progress * (bottom - top);

      // Напечатанные полосы: сечения текущего контура ниже фронта печати.
      // Перерисовываются каждый кадр — блоб «живёт» и во время печати.
      for (let i = 0; i < stripes; i++) {
        const yMid = bottom - (i + 0.5) * layerH;
        const segs = scanline(yMid, pts);
        if (!segs.length) continue;
        const y = bottom - (i + 1) * layerH;
        for (const [x0, x1] of segs) {
          ctx.fillStyle = `rgba(${C.core}, ${0.42 * alpha})`;
          ctx.fillRect(x0, y, x1 - x0, Math.max(layerH - 1.5 * dpr, 1));
          ctx.fillStyle = `rgba(${C.deep}, ${0.5 * alpha})`;
          ctx.fillRect(x0, y, x1 - x0, 1 * dpr);
        }
      }

      // Активный слой: змейка через всю ширину сечения.
      // Луч убран — осталась точка со светлым свечением и подсветка ряда.
      if (phase < BUILD) {
        const idx = Math.min(Math.floor(progress * LAYERS), LAYERS - 1);
        const lp = easeInOut(Math.min(Math.max(progress * LAYERS - idx, 0), 1));
        const yMid = bottom - (idx + 0.5) * layerH;
        const y = bottom - (idx + 1) * layerH;
        const segs = scanline(yMid, pts);
        const dir = idx % 2 === 0 ? 1 : -1;
        let laserX: number;
        if (segs.length) {
          const minX = segs[0][0];
          const maxX = segs[segs.length - 1][1];
          laserX =
            dir === 1 ? minX + (maxX - minX) * lp : maxX - (maxX - minX) * lp;
          for (const [x0, x1] of segs) {
            const fillFrom = Math.max(dir === 1 ? x0 : laserX, x0);
            const fillTo = Math.min(dir === 1 ? laserX : x1, x1);
            if (fillTo > fillFrom) {
              ctx.fillStyle = `rgba(${C.deep}, ${0.35 * alpha})`;
              ctx.fillRect(fillFrom, y, fillTo - fillFrom, layerH);
            }
          }
        } else {
          // сечения ещё нет — точка бежит по опорному диапазону
          const lo = cx - rx * 0.6;
          const hi = cx + rx * 0.6;
          laserX = dir === 1 ? lo + (hi - lo) * lp : hi - (hi - lo) * lp;
        }

        const ly = laserY - layerH / 2;

        // —— Подсветка всего активного ряда ——
        // Светлая полоса на всю ширину сечения ряда (или опорного диапазона,
        // пока сечения нет) — мягкий вертикальный градиент, без резких краёв.
        const bandL = segs.length ? segs[0][0] : cx - rx * 0.6;
        const bandR = segs.length ? segs[segs.length - 1][1] : cx + rx * 0.6;
        const bandG = ctx.createLinearGradient(0, y, 0, y + layerH);
        bandG.addColorStop(0, `rgba(${C.hi}, ${0.1 * alpha})`);
        bandG.addColorStop(0.5, `rgba(${C.hi}, ${0.2 * alpha})`);
        bandG.addColorStop(1, `rgba(${C.hi}, ${0.1 * alpha})`);
        ctx.fillStyle = bandG;
        ctx.fillRect(bandL, y, bandR - bandL, layerH);
        // светлая линия печати по низу ряда — ряд читается как «текущий»
        ctx.fillStyle = `rgba(${C.hi}, ${0.5 * alpha})`;
        ctx.fillRect(bandL, y + layerH - 1 * dpr, bandR - bandL, 1 * dpr);

        // —— Лазерная точка: светлое свечение без луча ——
        const flick = 0.85 + 0.15 * Math.sin(t * 17.3);
        const pr = (1 + 0.2 * Math.sin(t * 6.3)) * 16 * dpr;
        const g1 = ctx.createRadialGradient(laserX, ly, 0, laserX, ly, pr);
        g1.addColorStop(0, `rgba(${C.hi}, ${0.7 * flick})`);
        g1.addColorStop(0.45, `rgba(${C.hi}, ${0.35 * flick})`);
        g1.addColorStop(1, `rgba(${C.hi}, 0)`);
        ctx.fillStyle = g1;
        ctx.beginPath();
        ctx.arc(laserX, ly, pr, 0, Math.PI * 2);
        ctx.fill();

        // яркое светлое ядро
        ctx.fillStyle = `rgba(${C.hi}, ${0.95 * flick})`;
        ctx.beginPath();
        ctx.arc(laserX, ly, 3 * dpr, 0, Math.PI * 2);
        ctx.fill();

        // тонкое расходящееся кольцо-искра
        ctx.strokeStyle = `rgba(${C.hi}, ${0.4 * flick})`;
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.arc(
          laserX,
          ly,
          (5.5 + 1.5 * Math.sin(t * 6.3)) * dpr,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
      }

      // Завершение: мягкая тёплая волна изнутри блоба
      if (holding) {
        const pulse = Math.sin(((phase - BUILD) / HOLD_TIME) * Math.PI);
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx * 1.3);
        g.addColorStop(0, `rgba(${C.deep}, ${0.16 * pulse * alpha})`);
        g.addColorStop(1, `rgba(${C.deep}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(cx - rx * 1.5, cy - ry * 2, rx * 3, ry * 4);
      }

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />;
}
