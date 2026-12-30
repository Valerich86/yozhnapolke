// 'use client';

// import { useEffect, useRef } from 'react';

// type Tile = {
//   el: HTMLImageElement;
//   x: number;
//   y: number;
//   dir: 1 | -1;
//   speed: number;
//   target: number;
//   stateTimer: number;
//   baseSpeed: number;
//   pauseChance: number;
//   rot: number;   // угол клубка (используется только в состоянии «клубок»)
//   vrot: number;  // скорость кручения, град/сек
//   size: number;
// };

// export default function Decor({
//   count = 6,
//   src = '/tile-2.png',
//   idleSrc = '/tile.png',
//   ballSrc = '/tile-3.png',
// }: {
//   count?: number;
//   src?: string;
//   idleSrc?: string;
//   ballSrc?: string;
// }) {
//   const containerRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     const container = containerRef.current;
//     if (!container) return;

//     const preload = (url: string) => {
//       const img = new Image();
//       img.src = url;
//     };
//     preload(src);
//     preload(idleSrc);
//     preload(ballSrc);

//     const tiles: Tile[] = [];

//     const spawn = (w: number, h: number): Tile => {
//       const img = document.createElement('img');
//       img.src = src;
//       img.alt = '';
//       img.draggable = false;

//       const size = 30 + Math.random() * 50;
//       const dir: 1 | -1 = Math.random() < 0.5 ? -1 : 1;

//       const tile: Tile = {
//         el: img,
//         x: Math.random() * (w - size),
//         y: Math.random() * (h - size),
//         dir,
//         speed: 0,
//         target: 0,
//         stateTimer: Math.random() * 2,
//         baseSpeed: 20 + Math.random() * 30,
//         pauseChance: Math.random() < 0.5 ? 0.6 : 0.25,
//         rot: 0,
//         vrot: 0,
//         size,
//       };

//       img.style.cssText = [
//         'position:absolute',
//         'left:0',
//         'top:0',
//         `width:${size}px`,
//         'will-change:transform',
//         'object-position:bottom',
//         'object-fit:contain',
//         `height:${size * 0.8}px`,
//         `transform:translate3d(${tile.x}px, ${tile.y}px, 0) scaleX(${dir})`,
//       ].join(';');

//       container.appendChild(img);
//       return tile;
//     };

//     const w = () => window.innerWidth;
//     const h = () => window.innerHeight;

//     for (let i = 0; i < count; i++) tiles.push(spawn(w(), h()));

//     let raf = 0;
//     let last = performance.now();

//     const tick = (now: number) => {
//       const dt = Math.min((now - last) / 1000, 0.05);
//       last = now;

//       for (const t of tiles) {
//         t.stateTimer -= dt;
//         if (t.stateTimer <= 0) {
//           const roll = Math.random() < 0.02; // иногда сворачивается в клубок
//           if (roll) {
//             t.el.src = ballSrc;
//             t.target = t.baseSpeed * (1.2 + Math.random() * 0.8); // катится быстрее бега
//             t.vrot = (360 / ((t.size * Math.PI) / t.target)) * t.dir;
//             // ^ «физическое» кручение: скорость вращения согласована
//             // со скоростью движения, как будто катится по земле
//             t.stateTimer = 1 + Math.random() * 2; // катится 1–3 сек
//           } else {
//             const pause = Math.random() < t.pauseChance;
//             if (pause) {
//               t.el.src = idleSrc;
//               t.target = 0;
//               t.vrot = 0;
//               t.stateTimer = Math.random() < 0.15 ? 1.5 + Math.random() * 2 : 0.3 + Math.random() * 1.2;
//             } else {
//               t.el.src = src;
//               t.target = t.baseSpeed * (0.5 + Math.random() * 0.8);
//               t.vrot = 0;
//               t.stateTimer = 0.4 + Math.random() * 1.2;
//             }
//           }
//         }

//         t.speed += (t.target - t.speed) * Math.min(dt * 6, 1);

//         t.x += t.speed * t.dir * dt;

//         // крутится только в состоянии клубка
//         if (t.vrot !== 0) {
//           t.rot += t.vrot * dt;
//         }

//         if (t.dir === 1 && t.x > w() + 4) t.x = -t.size;
//         else if (t.dir === -1 && t.x < -t.size) t.x = w() + 4;

//         const transform = t.vrot !== 0
//           ? `translate3d(${t.x}px, ${t.y}px, 0) rotate(${t.rot}deg) scaleX(${t.dir})`
//           : `translate3d(${t.x}px, ${t.y}px, 0) scaleX(${t.dir})`;

//         t.el.style.transform = transform;
//       }

//       raf = requestAnimationFrame(tick);
//     };

//     raf = requestAnimationFrame(tick);

//     return () => {
//       cancelAnimationFrame(raf);
//       tiles.forEach((t) => t.el.remove());
//     };
//   }, [count, src, idleSrc, ballSrc]);

//   return (
//     <div
//       ref={containerRef}
//       aria-hidden="true"
//       className="pointer-events-none fixed inset-0 overflow-hidden -z-10 bg-linear-to-br from-primary from-80% to-80% to-c4"
//     />
//   );
// }

// components/WavyLines.tsx
"use client";

import { ReactNode, useEffect, useRef } from "react";

interface Props {
  children?: ReactNode;
}

type Stream = {
  yBase: number;   // доля высоты экрана
  amplitude: number;
  freq: number;
  phase: number;
  speed: number;
  delay: number;   // сек, задержка старта прочерчивания
  color: string;   // базовый rgb для rgba()
  alpha: number;
};

// Три потока: каждая пара ниже — со своей фазой и оттенком оранжевого
const STREAMS: Stream[] = [
  { yBase: 0.28, amplitude: 17, freq: 0.0035, phase: 0,   speed: 0.5,  delay: 0.1, color: "240,158,43",  alpha: 1 }, 
  { yBase: 0.50, amplitude: 14, freq: 0.0045, phase: 2.1, speed: 0.65, delay: 0.7, color: "247,183,92",  alpha: 0.95  }, 
  { yBase: 0.72, amplitude: 20, freq: 0.0030, phase: 4.2, speed: 0.45, delay: 1.3, color: "217,127,26",  alpha: 0.9 }, 
];

const REVEAL = 2.2; // секунд на прочерчивание одного потока

export default function WavyLines({ children }: Props) {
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

    const start = performance.now();
    let raf = 0;

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1.5 * dpr;

      STREAMS.forEach((s) => {
        const local = Math.max(t - s.delay, 0);
        const p = Math.min(local / REVEAL, 1);
        const eased = 1 - Math.pow(1 - p, 3); // easeOutCubic — линия тормозит в конце
        if (eased === 0) return;

        // Пара линий: вторая смещена вниз и тоньше по прозрачности
        const pair: Array<[number, number]> = [
          [0, 1],
          [18, 0.5],
          [36, 0.3],
        ];

        for (const [offset, alphaMul] of pair) {
          ctx.beginPath();
          const maxX = w * eased;
          const step = 8 * dpr;
          for (let x = 0; x <= maxX; x += step) {
            const y =
              s.yBase * h +
              Math.sin(x * s.freq + t * s.speed + s.phase) * s.amplitude * dpr +
              Math.sin(x * 0.0012 - t * 0.35 + s.phase * 0.7) * 12 * dpr +
              offset * dpr;
            x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
          }
          ctx.strokeStyle = `rgba(${s.color}, ${(s.alpha * alphaMul).toFixed(2)})`;
          ctx.stroke();
        }
      });

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section className="h-screen overflow-hidden fixed inset-0 bg-linear-to-br from-primary from-70% to-c4">
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </section>
  );
}

