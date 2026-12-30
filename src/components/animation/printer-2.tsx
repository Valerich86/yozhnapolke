// components/PrintBackground.tsx
"use client";

import { ReactNode, useEffect, useRef } from "react";

const LAYERS = 40; // слоёв в стопке
const LAYER_TIME = 0.25; // сек на слой (сборка ≈ 10 сек)
const HOLD_TIME = 2; // готовая стопка держится
const FADE_TIME = 3.5; // медленное растворение перед новым циклом

// Палитра светлого фона
const C = {
  core: "240,158,43", // основной #F09E2B
  deep: "176,92,18", // линии слоёв и тёмный след
  hi: "255,225,180", // светлый: свечение точки и подсветка ряда
};

// Волны верхнего края слоя: [циклов по ширине экрана, циклов за цикл анимации,
// амплитуда в долях layerH, фаза]. Временные частоты целые — луп бесшовный.
const WAVES: Array<[number, number, number, number]> = [
  [2.2, 1, 0.4, 0],
  [3.7, 2, 0.22, 2.1],
  [1.4, 3, 0.13, 4.4],
];

const easeInOut = (p: number) =>
  p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;

export default function Printer2() {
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

      const plateY = h * 0.8; // уровень «стола» — низ стопки
      const stackH = h * 0.52; // полная высота стопки
      const layerH = stackH / LAYERS;
      const xL = w * 0.1; // поля слоёв по бокам
      const xR = w * 0.9;

      let alpha = 1;
      const building = phase < BUILD;
      const holding = !building && phase < BUILD + HOLD_TIME;
      const fading = !building && !holding;

      const built = building
        ? Math.min(Math.floor(phase / LAYER_TIME) + 1, LAYERS)
        : LAYERS;
      if (fading)
        alpha = Math.max(1 - (phase - BUILD - HOLD_TIME) / FADE_TIME, 0);
      else if (holding) alpha = 0.92 + 0.08 * Math.sin(t * 1.2);

      // Волнистый верхний край слоя j: свой набор фаз, поверхность «дышит»
      const edge = (j: number, x: number): number => {
        const base = plateY - (j + 1) * layerH;
        let y = base;
        for (const [cycX, cycT, amp, ph] of WAVES) {
          y +=
            amp *
            layerH *
            Math.sin(
              (x / w) * 2 * Math.PI * cycX +
                2 * Math.PI * cycT * phase01 +
                j * 1.7 +
                ph,
            );
        }
        return y;
      };

      const stepX = Math.max(8 * dpr, 5);
      const edgePts = (j: number): Array<[number, number]> => {
        const pts: Array<[number, number]> = [];
        for (let x = xL; x <= xR + 0.5; x += stepX) pts.push([x, edge(j, x)]);
        pts.push([xR, edge(j, xR)]);
        return pts;
      };

      // Путь замкнутого слоя: волнистый верх + плоское дно
      const layerPath = (j: number, pts: Array<[number, number]>) => {
        ctx.beginPath();
        ctx.moveTo(xL, plateY - j * layerH);
        for (const [x, y] of pts) ctx.lineTo(x, y);
        ctx.lineTo(xR, plateY - j * layerH);
        ctx.closePath();
      };

      // Слои снизу вверх: полупрозрачная заливка + линия по верхнему краю.
      // Пересечения волн соседних слоёв дают «мутные» стыки — эффект смолы.
      for (let j = 0; j < built; j++) {
        const pts = edgePts(j);
        const isCurrent = building && j === built - 1;

        layerPath(j, pts);
        ctx.fillStyle = `rgba(${C.core}, ${(isCurrent ? 0.07 : 0.15) * alpha})`;
        ctx.fill();

        // линия верхнего края
        ctx.strokeStyle = `rgba(${C.deep}, ${(isCurrent ? 0.3 : 0.45) * alpha})`;
        ctx.lineWidth = 1.2 * dpr;
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (const [x, y] of pts) ctx.lineTo(x, y);
        ctx.stroke();

        // Активный слой: подсветка пройденной лучом части ряда
        if (isCurrent) {
          const lp = easeInOut(
            phase - (built - 1) * LAYER_TIME >= 0
              ? (phase - (built - 1) * LAYER_TIME) / LAYER_TIME
              : 0,
          );
          const dir = (built - 1) % 2 === 0 ? 1 : -1;
          const px0 = dir === 1 ? xL : xL + (xR - xL) * lp;
          const px1 = dir === 1 ? xL + (xR - xL) * lp : xR;

          ctx.save();
          layerPath(j, pts);
          ctx.clip();
          const bandG = ctx.createLinearGradient(
            0,
            plateY - built * layerH - layerH,
            0,
            plateY - (built - 1) * layerH,
          );
          bandG.addColorStop(0, `rgba(${C.hi}, ${0.12 * alpha})`);
          bandG.addColorStop(0.5, `rgba(${C.hi}, ${0.22 * alpha})`);
          bandG.addColorStop(1, `rgba(${C.hi}, ${0.12 * alpha})`);
          ctx.fillStyle = bandG;
          ctx.fillRect(
            px0,
            plateY - built * layerH - layerH,
            px1 - px0,
            layerH * 2,
          );
          ctx.restore();

          // светлая линия края только на пройденной части
          ctx.strokeStyle = `rgba(${C.hi}, ${0.55 * alpha})`;
          ctx.lineWidth = 1.4 * dpr;
          ctx.beginPath();
          const from = dir === 1 ? 0 : pts.length - 1;
          const to =
            dir === 1
              ? Math.max(
                  1,
                  Math.round(((px1 - xL) / (xR - xL)) * (pts.length - 1)),
                )
              : pts.length -
                1 -
                Math.max(
                  1,
                  Math.round(((xR - px0) / (xR - xL)) * (pts.length - 1)),
                );
          ctx.moveTo(pts[from][0], pts[from][1]);
          const s = dir === 1 ? 1 : -1;
          for (let i = from + s; dir === 1 ? i <= to : i >= to; i += s) {
            ctx.lineTo(pts[i][0], pts[i][1]);
          }
          ctx.stroke();

          // —— Лазерная точка: едет по волнистому краю текущего слоя ——
          const laserX = dir === 1 ? xL + (xR - xL) * lp : xR - (xR - xL) * lp;
          const ly = edge(built - 1, laserX);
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

          ctx.fillStyle = `rgba(${C.hi}, ${0.95 * flick})`;
          ctx.beginPath();
          ctx.arc(laserX, ly, 3 * dpr, 0, Math.PI * 2);
          ctx.fill();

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
      }

      // базовая линия «стола»
      ctx.strokeStyle = `rgba(${C.deep}, ${0.25 * alpha})`;
      ctx.lineWidth = 1 * dpr;
      ctx.beginPath();
      ctx.moveTo(xL, plateY + 0.5);
      ctx.lineTo(xR, plateY + 0.5);
      ctx.stroke();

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
