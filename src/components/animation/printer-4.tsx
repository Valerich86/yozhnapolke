// components/PrintBackground.tsx
"use client";

import { ReactNode, useEffect, useRef } from "react";

const COLS = 12; // столбцов в сетке
const ROWS = 9; // рядов в глубину
const PATH_TIME = 18; // сек — путь точки от края до горизонта
const HOLD = 5; // сек — плита остывает перед новым циклом
const COOL = 4; // сек — остывание ячейки от горячего до нуля
const CYCLE = PATH_TIME + HOLD;
const HEAT_R = 1.6; // радиус нагрева вокруг точки (в индексах ячеек)

// Палитра светлого фона
const C = {
  core: "240,158,43", // основной #F09E2B
  deep: "176,92,18", // остывающий след и линии сетки
  hi: "255,225,180", // свежий горячий след и свечение точки
};

const mixRGB = (a: string, b: string, k: number): [number, number, number] => {
  const pa = a.split(",").map(Number);
  const pb = b.split(",").map(Number);
  return [
    Math.round(pa[0] + (pb[0] - pa[0]) * k),
    Math.round(pa[1] + (pb[1] - pa[1]) * k),
    Math.round(pa[2] + (pb[2] - pa[2]) * k),
  ];
};

// Цвет ячейки по теплу: свежий след светлый → основной → тёмно-янтарный
const heatColor = (k: number): [number, number, number] => {
  if (k > 0.66) return mixRGB(C.core, C.hi, (k - 0.66) / 0.34);
  if (k > 0.25) return mixRGB(C.deep, C.core, (k - 0.25) / 0.41);
  return mixRGB(C.deep, C.core, 0.1);
};

const tri = (s: number): number => {
  const k = s - Math.floor(s / 2) * 2; // s mod 2
  return k <= 1 ? k : 2 - k;
};

export default function Printer4() {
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

    // Тепло ячеек, live-массив
    const heat = new Float32Array(ROWS * COLS);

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

      const cycle = Math.floor(t / CYCLE);
      const phase = t - cycle * CYCLE;
      const walking = phase < PATH_TIME;
      const cx = w / 2;
      const horizonY = h * 0.46;
      const bottomY = h * 1.04;

      // Перспектива: r=0 — передний край (низ), r=1 — горизонт
      const yOf = (r: number) =>
        horizonY + (bottomY - horizonY) * Math.pow(1 - r, 1.7);
      const spread = (r: number) => 1.5 - 1.2 * Math.pow(r, 1.2);
      const xOf = (u: number, r: number) => cx + (u - 0.5) * w * spread(r);

      // —— Путь точки: непрерывная змейка (u — пила, r растёт равномерно) ——
      const p = Math.min(phase / PATH_TIME, 1) * ROWS * COLS;
      const fr = p / COLS; // позиция в индексах рядов
      const rT = Math.min((fr + 0.5) / ROWS, 1); // глубина точки
      const uT = tri(p); // 0..1..0 — змейка без скачков
      const colPos = uT * COLS - 0.5; // в индексах столбцов
      const rowPos = Math.min(fr, ROWS - 0.5);

      // Нагрев ячеек вокруг точки
      if (walking) {
        for (let row = 0; row < ROWS; row++) {
          for (let col = 0; col < COLS; col++) {
            const du = col - colPos;
            const dv = row - rowPos;
            const d = Math.hypot(du, dv);
            if (d < HEAT_R) {
              const target = Math.pow(1 - d / HEAT_R, 1.4);
              const idx = row * COLS + col;
              if (target > heat[idx]) heat[idx] = target;
            }
          }
        }
      }

      // Остывание: линейно, за COOL секунд от 1 до 0 — луп точный
      const cool = dt / COOL;
      for (let i = 0; i < heat.length; i++) {
        if (heat[i] > 0) heat[i] = Math.max(0, heat[i] - cool);
      }

      // —— Линии сетки (столбы и ряды) ——
      ctx.lineWidth = 1 * dpr;
      ctx.strokeStyle = `rgba(${C.deep}, 0.16)`;
      for (let i = 0; i <= COLS; i++) {
        const u = i / COLS;
        ctx.beginPath();
        for (let r = 0; r <= 1.001; r += 0.05) {
          const x = xOf(u, r);
          const y = yOf(r);
          if (r === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      for (let i = 0; i <= ROWS; i++) {
        const r = i / ROWS;
        const y = yOf(r);
        ctx.beginPath();
        ctx.moveTo(xOf(0, r), y);
        ctx.lineTo(xOf(1, r), y);
        ctx.stroke();
      }

      // Слабая линия горизонта
      ctx.strokeStyle = `rgba(${C.deep}, 0.1)`;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w, horizonY);
      ctx.stroke();

      // —— Горячие ячейки поверх сетки ——
      for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
          const k = heat[row * COLS + col];
          if (k < 0.015) continue;
          const [r_, g_, b_] = heatColor(k);
          const a = 0.12 + 0.42 * k;
          // центр ячейки с отступом — клетки читаются по отдельности
          const uc = (col + 0.5) / COLS;
          const rc = (row + 0.5) / ROWS;
          const quad: Array<[number, number]> = [
            [col / COLS, row / ROWS],
            [(col + 1) / COLS, row / ROWS],
            [(col + 1) / COLS, (row + 1) / ROWS],
            [col / COLS, (row + 1) / ROWS],
          ].map(([u, r]) => [
            xOf(uc + (u - uc) * 0.92, rc + (r - rc) * 0.9),
            yOf(rc + (r - rc) * 0.9),
          ]);
          ctx.fillStyle = `rgba(${r_},${g_},${b_},${a})`;
          ctx.beginPath();
          ctx.moveTo(quad[0][0], quad[0][1]);
          for (let i = 1; i < 4; i++) ctx.lineTo(quad[i][0], quad[i][1]);
          ctx.closePath();
          ctx.fill();
        }
      }

      // —— Лазерная точка: светлое свечение, размер по перспективе ——
      const scale = spread(rT) / 1.5; // у горизонта точка меньше
      const dotAlpha = walking ? 1 : Math.max(0, 1 - (phase - PATH_TIME) / 0.8);
      if (dotAlpha > 0) {
        const px = xOf(uT, rT);
        const py = yOf(rT);
        const flick = 0.85 + 0.15 * Math.sin(t * 17.3);
        const pr = (1 + 0.2 * Math.sin(t * 6.3)) * 16 * dpr * scale;

        const g1 = ctx.createRadialGradient(px, py, 0, px, py, pr);
        g1.addColorStop(0, `rgba(${C.hi}, ${0.7 * flick * dotAlpha})`);
        g1.addColorStop(0.45, `rgba(${C.hi}, ${0.35 * flick * dotAlpha})`);
        g1.addColorStop(1, `rgba(${C.hi}, 0)`);
        ctx.fillStyle = g1;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${C.hi}, ${0.95 * flick * dotAlpha})`;
        ctx.beginPath();
        ctx.arc(px, py, 3 * dpr * scale, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `rgba(${C.hi}, ${0.4 * flick * dotAlpha})`;
        ctx.lineWidth = 1 * dpr;
        ctx.beginPath();
        ctx.arc(
          px,
          py,
          (5.5 + 1.5 * Math.sin(t * 6.3)) * dpr * scale,
          0,
          Math.PI * 2,
        );
        ctx.stroke();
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
