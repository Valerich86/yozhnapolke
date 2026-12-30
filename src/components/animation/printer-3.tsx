// components/PrintBackground.tsx
"use client";

import { ReactNode, useEffect, useRef } from "react";

const CYCLE = 14; // сек — полное прохождение кривой (луп)
const FADE = 8; // сек — время таяния штриха за точкой

// Палитра светлого фона
const C = {
  core: "240,158,43", // основной #F09E2B
  deep: "176,92,18", // тёмный след
  hi: "255,225,180", // светлый: свечение точки и свежий штрих
};

// Фигура Лиссажу: x = sin(fx·θ + phase), y = sin(fy·θ), θ за цикл 0..2π.
// fx/fy взаимно простые — кривая обходится ровно один раз и замыкается.
const CURVE = {
  ax: 0.34,
  ay: 0.28, // полуоси в долях экрана
  fx: 3,
  fy: 2,
  phase: Math.PI / 2,
};
const BREATH = 0.05; // дыхание амплитуды (период = CYCLE / 2 — бесшовно)

type TrailPt = { x: number; y: number; t: number };

const pos = (
  phase01: number,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
): [number, number] => {
  const th = 2 * Math.PI * phase01;
  const breath = 1 + BREATH * Math.sin(2 * Math.PI * 2 * phase01);
  const x = cx + CURVE.ax * rx * Math.sin(CURVE.fx * th + CURVE.phase) * breath;
  const y = cy - CURVE.ay * ry * Math.sin(CURVE.fy * th) * breath;
  return [x, y];
};

export default function Printer3() {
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
    let trail: TrailPt[] = [];

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      t += dt;

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const phase01 = (t / CYCLE) % 1;
      const cx = w / 2;
      const cy = h * 0.5;
      const rx = w * 0.8; // база для долей ax/ay
      const ry = h * 0.8;

      // —— Штрих: копим точки, срезаем остывшие ——
      const [px, py] = pos(phase01, cx, cy, rx, ry);
      const tail = trail[trail.length - 1];
      if (!tail || Math.hypot(px - tail.x, py - tail.y) > 1.5 * dpr) {
        trail.push({ x: px, y: py, t });
      }
      while (trail.length && t - trail[0].t > FADE) trail.shift();

      // Штрих рисуется сегментами: чем старше, тем тоньше и прозрачнее.
      // Возраст непрерывен через границу цикла, позиция периодична —
      // поэтому луп бесшовный при любом FADE.
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1];
        const b = trail[i];
        const age = (t - b.t) / FADE; // 0 — свежий, 1 — истаявший
        const k = 1 - age;
        const head = Math.max(0, 1 - (trail.length - 1 - i) / 14); // «перо» у точки

        ctx.strokeStyle = `rgba(${C.core}, ${0.55 * k * k})`;
        ctx.lineWidth = Math.max(2.6 * k + 0.4, 0.5) * dpr;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        // свежий конец штриха подсвечен светлым — как раскалённое жерло
        if (head > 0) {
          ctx.strokeStyle = `rgba(${C.hi}, ${0.5 * head * k})`;
          ctx.lineWidth = Math.max(1.6 * k + 0.3, 0.4) * dpr;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }

      // —— Лазерная точка: светлое свечение без луча ——
      const flick = 0.85 + 0.15 * Math.sin(t * 17.3);
      const pr = (1 + 0.2 * Math.sin(t * 6.3)) * 16 * dpr;

      const g1 = ctx.createRadialGradient(px, py, 0, px, py, pr);
      g1.addColorStop(0, `rgba(${C.hi}, ${0.7 * flick})`);
      g1.addColorStop(0.45, `rgba(${C.hi}, ${0.35 * flick})`);
      g1.addColorStop(1, `rgba(${C.hi}, 0)`);
      ctx.fillStyle = g1;
      ctx.beginPath();
      ctx.arc(px, py, pr, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = `rgba(${C.hi}, ${0.95 * flick})`;
      ctx.beginPath();
      ctx.arc(px, py, 3 * dpr, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(${C.hi}, ${0.4 * flick})`;
      ctx.lineWidth = 1 * dpr;
      ctx.beginPath();
      ctx.arc(px, py, (5.5 + 1.5 * Math.sin(t * 6.3)) * dpr, 0, Math.PI * 2);
      ctx.stroke();

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="h-full w-full" />;
}
