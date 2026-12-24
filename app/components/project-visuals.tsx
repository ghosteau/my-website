"use client";

import { useEffect, useRef } from "react";

/* Small drawings that stand in for each project in the index. They
   illustrate the idea; none of them is a screenshot or real output. */

/** Embeddings Visualizer: clusters of points turning in 3D. */
export function PointCloud() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    // A fixed sequence, so the cloud looks the same on every visit.
    let s = 7;
    const rnd = () => {
      s = (s * 16807) % 2147483647;
      return s / 2147483647;
    };
    const spread = () => (rnd() + rnd() + rnd() - 1.5) / 1.5;
    const points: { x: number; y: number; z: number; group: number }[] = [];
    for (let k = 0; k < 7; k++) {
      const turn = k * 2.4;
      const cy = 0.72 - k * 0.24;
      const ring = Math.sqrt(1 - cy * cy) * 0.86;
      for (let j = 0; j < 46; j++)
        points.push({
          x: Math.cos(turn) * ring + spread() * 0.32,
          y: cy * 0.8 + spread() * 0.3,
          z: Math.sin(turn) * ring + spread() * 0.32,
          group: k,
        });
    }

    let width = 0;
    let height = 0;
    let frame = 0;
    let angle = 0.6;
    let last = 0;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

    const draw = () => {
      const style = getComputedStyle(el);
      const colors = ["--violet", "--gold", "--ember", "--signal", "--green", "--blue", "--rose"].map((name) => style.getPropertyValue(name));
      ctx.clearRect(0, 0, width, height);
      const size = Math.min(width, height) * 0.44;
      const sin = Math.sin(angle);
      const cos = Math.cos(angle);
      for (const p of points) {
        const x = p.x * cos - p.z * sin;
        const depth = 1 / (2.6 + p.x * sin + p.z * cos);
        ctx.globalAlpha = Math.min(1, (depth - 0.2) * 4);
        ctx.fillStyle = colors[p.group];
        ctx.beginPath();
        ctx.arc(width / 2 + x * size * depth * 2.6, height / 2 + p.y * size * depth * 2.6, depth * 5.2, 0, 7);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };
    const tick = (time: number) => {
      angle += Math.min(48, time - last) * 0.00038;
      last = time;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const sizes = new ResizeObserver(() => {
      width = el.clientWidth;
      height = el.clientHeight;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      el.width = width * dpr;
      el.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    });
    sizes.observe(el);
    // Turns only while on screen. A closed row or a hidden preview has no
    // visible box, so it costs nothing.
    const views = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.intersectionRatio === 0 || still) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    });
    views.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      views.disconnect();
    };
  }, []);

  return <canvas ref={canvas} className="visual" aria-hidden="true" />;
}

const BARS = 25;

/** probforge: a normal density evaluated across many points at once. */
export function DensityPlot() {
  const density = (z: number) => Math.exp(-(z * z) / 2);
  const x = (i: number) => 30 + i * ((340 - 12) / (BARS - 1));
  const curve = Array.from({ length: 81 }, (_, i) => {
    const z = -3.2 + i * 0.08;
    return `${(36 + (i / 80) * 328).toFixed(1)} ${(236 - density(z) * 178).toFixed(1)}`;
  }).join(" L");
  return (
    <svg className="visual density" viewBox="0 0 400 300" aria-hidden="true">
      {Array.from({ length: BARS }, (_, i) => {
        const tall = density(-3.2 + (i / (BARS - 1)) * 6.4) * 178;
        return <rect key={i} x={x(i)} y={(236 - tall).toFixed(1)} width="9" height={tall.toFixed(1)} style={{ animationDelay: `${i * 16}ms` }} />;
      })}
      <path d={`M${curve}`} pathLength="1" />
      <line x1="24" y1="236.5" x2="376" y2="236.5" />
    </svg>
  );
}

/** physicsforge: the same throw at five angles, without air. 45 degrees goes
    the farthest; the steeper and flatter ones land in pairs. */
export function Trajectories() {
  const paths = [20, 32.5, 45, 57.5, 70].map((degrees) => {
    const angle = (degrees * Math.PI) / 180;
    const range = Math.sin(2 * angle); // in units of the farthest throw
    const points = Array.from({ length: 41 }, (_, i) => {
      const x = (range * i) / 40;
      const y = x * Math.tan(angle) - (x * x) / (2 * Math.cos(angle) ** 2);
      return `${(34 + x * 330).toFixed(1)} ${(236 - y * 330).toFixed(1)}`;
    });
    return { degrees, d: `M${points.join(" L")}`, landing: 34 + range * 330 };
  });
  return (
    <svg className="visual trajectories" viewBox="0 0 400 300" aria-hidden="true">
      {paths.map(({ degrees, d }, i) => (
        <path key={degrees} className={degrees === 45 ? "best" : undefined} d={d} pathLength="1" style={{ animationDelay: `${i * 90}ms` }} />
      ))}
      <line x1="24" y1="236.5" x2="376" y2="236.5" />
      {paths.map(({ degrees, landing }) => <circle key={degrees} className={degrees === 45 ? "best" : undefined} cx={landing.toFixed(1)} cy="236.5" r="4" />)}
    </svg>
  );
}

/* [row, first column, length] of each booked slot. */
const SLOTS = [[0, 0, 3], [0, 5, 2], [1, 2, 4], [2, 1, 2], [2, 4, 3], [3, 0, 2], [3, 6, 2], [4, 3, 3]];

/** PittAPI: study rooms down the side, hours across, one new reservation. */
export function RoomSchedule() {
  return (
    <svg className="visual rooms" viewBox="0 0 400 300" aria-hidden="true">
      {Array.from({ length: 5 }, (_, row) =>
        Array.from({ length: 8 }, (_, col) => (
          <rect key={`${row}-${col}`} className="room-cell" x={30 + col * 43} y={34 + row * 48} width="39" height="40" />
        )),
      )}
      {SLOTS.map(([row, col, length], i) => (
        <rect
          key={i}
          className={i === 4 ? "room-slot room-slot--mine" : "room-slot"}
          x={30 + col * 43}
          y={34 + row * 48}
          width={length * 43 - 4}
          height="40"
          style={{ animationDelay: `${i === 4 ? 620 : i * 55}ms` }}
        />
      ))}
    </svg>
  );
}
