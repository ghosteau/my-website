import { random } from "./random";

/* One small drawing per class, on a 400 by 300 board. Each is computed, not
   traced: the descent follows the gradient, the maze is searched, the dice are
   rolled. `t` runs from 0 to 1 once; at 1 the drawing is finished and stays. */

export const WIDTH = 400;
export const HEIGHT = 300;

/** The page's colors at this moment, from globals.css. */
export type Ink = Record<"ink" | "body" | "muted" | "subtle" | "line" | "strong" | "canvas" | "accent" | "green" | "violet" | "ember" | "blue" | "gold" | "rose", string>;
type Draw = (g: CanvasRenderingContext2D, c: Ink, t: number) => void;
export type Drawing = { ms: number; draw: Draw };

const clamp = (v: number) => Math.max(0, Math.min(1, v));
/** Progress of one part of the drawing, between two moments. */
const part = (t: number, from: number, to: number) => clamp((t - from) / (to - from));
const ease = (t: number) => 1 - (1 - t) ** 3;
const TAU = Math.PI * 2;

function line(g: CanvasRenderingContext2D, points: ArrayLike<readonly [number, number]>, count = points.length) {
  g.beginPath();
  for (let i = 0; i < count; i++) if (i) g.lineTo(points[i][0], points[i][1]); else g.moveTo(points[i][0], points[i][1]);
  g.stroke();
}
function dot(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
}
function text(g: CanvasRenderingContext2D, s: string, x: number, y: number, align: CanvasTextAlign = "center") {
  g.textAlign = align;
  g.textBaseline = "middle";
  g.fillText(s, x, y);
}
const mono = (g: CanvasRenderingContext2D, size: number) => {
  g.font = `500 ${size}px ${getComputedStyle(g.canvas).getPropertyValue("--font-jetbrains-mono") || "monospace"}, monospace`;
};
/** Work that is the same on every frame, done once. */
function once<T>(make: () => T) {
  let made: T | undefined;
  return () => (made ??= make());
}

/* ── Deep learning ── momentum descent on a surface with two valleys. */
const loss = (x: number, y: number) => 0.5 * (x * x - 1) ** 2 + 0.26 * x + 0.95 * (y - 0.35 * x) ** 2;
const descent = once(() => {
  const px = (x: number, y: number) => [200 + x * 100, 150 - y * 100] as const;
  const paths = [[-1.85, 1.3], [0.12, 1.35], [1.8, -1.05], [0.3, -1.35]].map(([x, y]) => {
    const path = [px(x, y)];
    let vx = 0;
    let vy = 0;
    for (let i = 0; i < 60; i++) {
      const tilt = 0.95 * 2 * (y - 0.35 * x);
      vx = vx * 0.72 - 0.035 * (2 * x * (x * x - 1) + 0.26 - tilt * 0.35);
      vy = vy * 0.72 - 0.035 * tilt;
      x += vx;
      y += vy;
      path.push(px(x, y));
    }
    return path;
  });
  // Contour lines by marching squares.
  const step = 5;
  const levels = Array.from({ length: 13 }, (_, k) => -0.255 + 0.03 * (k + 0.6) ** 1.95);
  const contours = levels.map((level) => {
    const lines = new Path2D();
    const at = (i: number, j: number) => loss((i * step - 200) / 100, (150 - j * step) / 100) - level;
    for (let j = 0; j < HEIGHT / step; j++)
      for (let i = 0; i < WIDTH / step; i++) {
        const v = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)];
        const corner = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
        const cuts: [number, number][] = [];
        for (let e = 0; e < 4; e++) {
          const f = (e + 1) % 4;
          if (v[e] > 0 === v[f] > 0) continue;
          const s = v[e] / (v[e] - v[f]);
          cuts.push([(corner[e][0] + (corner[f][0] - corner[e][0]) * s) * step, (corner[e][1] + (corner[f][1] - corner[e][1]) * s) * step]);
        }
        for (let k = 0; k + 1 < cuts.length; k += 2) {
          lines.moveTo(...cuts[k]);
          lines.lineTo(...cuts[k + 1]);
        }
      }
    return lines;
  });
  return { paths, contours };
});
const deepLearning: Draw = (g, c, t) => {
  const { paths, contours } = descent();
  g.strokeStyle = c.accent;
  g.lineWidth = 1.3;
  contours.forEach((lines, k) => {
    g.globalAlpha = (0.95 - k * 0.062) * ease(part(t, k * 0.012, 0.12 + k * 0.012));
    g.stroke(lines);
  });
  g.globalAlpha = 1;
  paths.forEach((path, i) => {
    const s = Math.floor(ease(part(t, 0.12 + i * 0.05, 0.9)) * (path.length - 1));
    g.strokeStyle = g.fillStyle = c.ink;
    g.lineWidth = 2;
    line(g, path, s + 1);
    for (let k = 0; k < s; k += 2) dot(g, path[k][0], path[k][1], 2);
    dot(g, path[s][0], path[s][1], 6.5);
    g.fillStyle = c.gold;
    dot(g, path[s][0], path[s][1], 4.5);
  });
};

/* ── Computer vision ── a Sobel filter over a picture of a cube. */
const SRC = 16;
const OUT = SRC - 2;
const vision = once(() => {
  const picture = Array.from({ length: SRC * SRC }, (_, i) => {
    const x = (i % SRC) + 0.5 - SRC / 2;
    const y = Math.floor(i / SRC) + 0.5 - SRC / 2;
    const r = 6.4;
    if (Math.abs(x) > r * 0.87) return 0.06;
    const slant = Math.abs(x) * 0.577;
    if (y < -r + slant || y > r - slant) return 0.06;
    if (y < -slant) return 0.95;
    return x < 0 ? 0.3 : 0.6;
  });
  const at = (x: number, y: number) => picture[y * SRC + x];
  const edges = Array.from({ length: OUT * OUT }, (_, i) => {
    const x = (i % OUT) + 1;
    const y = Math.floor(i / OUT) + 1;
    const across = at(x + 1, y - 1) + 2 * at(x + 1, y) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x - 1, y) - at(x - 1, y + 1);
    const down = at(x - 1, y + 1) + 2 * at(x, y + 1) + at(x + 1, y + 1) - at(x - 1, y - 1) - 2 * at(x, y - 1) - at(x + 1, y - 1);
    return Math.hypot(across, down);
  });
  const most = Math.max(...edges);
  return { picture, edges: edges.map((e) => e / most) };
});
const computerVision: Draw = (g, c, t) => {
  const { picture, edges } = vision();
  const cell = 11.5;
  const left = 8;
  const top = 58;
  const right = 392 - OUT * cell;
  const lower = top + cell;
  g.fillStyle = c.ink;
  picture.forEach((v, i) => {
    g.globalAlpha = v;
    g.fillRect(left + (i % SRC) * cell, top + Math.floor(i / SRC) * cell, cell - 1, cell - 1);
  });
  const now = Math.min(edges.length - 1, Math.floor(part(t, 0.04, 0.97) * edges.length));
  g.fillStyle = c.accent;
  edges.forEach((v, i) => {
    g.globalAlpha = i <= now ? 0.07 + v * 0.93 : 0.07;
    g.fillRect(right + (i % OUT) * cell, lower + Math.floor(i / OUT) * cell, cell - 1, cell - 1);
  });
  g.globalAlpha = 1;
  if (t >= 1) return;
  const wx = left + (now % OUT) * cell - 0.5;
  const wy = top + Math.floor(now / OUT) * cell - 0.5;
  const ox = right + (now % OUT) * cell - 0.5;
  const oy = lower + Math.floor(now / OUT) * cell - 0.5;
  g.strokeStyle = c.accent;
  g.lineWidth = 1;
  g.globalAlpha = 0.55;
  line(g, [[wx + cell * 3, wy], [ox, oy]]);
  line(g, [[wx + cell * 3, wy + cell * 3], [ox, oy + cell]]);
  g.globalAlpha = 1;
  g.lineWidth = 2;
  g.strokeRect(wx, wy, cell * 3, cell * 3);
  g.strokeRect(ox, oy, cell, cell);
};

/* ── AI & big data ── principal components of a tilted cloud. */
const cloud = once(() => {
  const rnd = random(9);
  const normal = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(TAU * rnd());
  const tilt = -0.56;
  const points = Array.from({ length: 150 }, () => {
    const a = normal() * 82;
    const b = normal() * 25;
    return [a * Math.cos(tilt) - b * Math.sin(tilt), a * Math.sin(tilt) + b * Math.cos(tilt)] as const;
  }).filter(([x, y]) => Math.abs(x) < 190 && Math.abs(y) < 140);
  const mean = (f: (p: readonly [number, number]) => number) => points.reduce((sum, p) => sum + f(p), 0) / points.length;
  const [mx, my] = [mean((p) => p[0]), mean((p) => p[1])];
  const [xx, yy, xy] = [mean((p) => (p[0] - mx) ** 2), mean((p) => (p[1] - my) ** 2), mean((p) => (p[0] - mx) * (p[1] - my))];
  const half = Math.hypot((xx - yy) / 2, xy);
  return {
    points: points.map(([x, y]) => [x - mx, y - my] as const),
    angle: Math.atan2(2 * xy, xx - yy) / 2,
    long: Math.sqrt((xx + yy) / 2 + half),
    short: Math.sqrt((xx + yy) / 2 - half),
  };
});
const bigData: Draw = (g, c, t) => {
  const { points, angle, long, short } = cloud();
  g.save();
  g.translate(200, 150);
  const turn = part(t, 0.16, 0.78);
  const swing = angle + 2.1 * Math.cos(turn * 11) * Math.exp(-turn * 5.2) * (1 - turn);
  const [ux, uy] = [Math.cos(swing), Math.sin(swing)];
  const settled = ease(part(t, 0.8, 1));
  g.strokeStyle = c.accent;
  g.lineWidth = 1;
  g.globalAlpha = 0.42 * part(t, 0.1, 0.2) * (1 - settled * 0.55);
  for (const [x, y] of points) {
    const along = x * ux + y * uy;
    line(g, [[x, y], [along * ux, along * uy]]);
  }
  g.globalAlpha = part(t, 0.1, 0.2);
  g.strokeStyle = c.strong;
  g.lineWidth = 1.5;
  line(g, [[-ux * 188, -uy * 188], [ux * 188, uy * 188]]);
  points.forEach(([x, y], i) => {
    const shown = ease(part(t, (i / points.length) * 0.14, (i / points.length) * 0.14 + 0.05));
    g.globalAlpha = shown * 0.9;
    g.fillStyle = c.accent;
    dot(g, x, y, 3 * shown);
  });
  g.globalAlpha = settled;
  g.strokeStyle = g.fillStyle = c.ink;
  g.lineWidth = 3;
  const arrow = (a: number, length: number) => {
    const [x, y] = [Math.cos(a) * length * settled, Math.sin(a) * length * settled];
    line(g, [[0, 0], [x, y]]);
    g.beginPath();
    g.moveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9);
    g.lineTo(x + Math.cos(a + 2.2) * 8, y + Math.sin(a + 2.2) * 8);
    g.lineTo(x + Math.cos(a - 2.2) * 8, y + Math.sin(a - 2.2) * 8);
    g.fill();
  };
  arrow(angle, long * 1.6);
  arrow(angle - Math.PI / 2, short * 1.6);
  g.restore();
};

/* ── Linear algebra ── a matrix moving the whole grid, unit square shaded. */
const MATRIX = [1.4, 0.7, -0.3, 1.1];
const linearAlgebra: Draw = (g, c, t) => {
  const p = part(t, 0.12, 0.86);
  const moved = p * p * (3 - 2 * p);
  const [a, b, d, e] = MATRIX.map((v, i) => (i % 3 ? 0 : 1) * (1 - moved) + v * moved);
  const unit = 58;
  const at = (x: number, y: number) => [172 + (a * x + b * y) * unit, 178 - (d * x + e * y) * unit] as const;
  g.lineWidth = 1;
  g.strokeStyle = c.strong;
  g.globalAlpha = 0.5;
  for (let k = -3; k <= 4; k++) {
    line(g, [[172 + k * unit, 0], [172 + k * unit, HEIGHT]]);
    line(g, [[0, 178 - k * unit], [WIDTH, 178 - k * unit]]);
  }
  g.strokeStyle = c.accent;
  for (let k = -9; k <= 9; k++) {
    g.globalAlpha = k ? 0.55 : 1;
    line(g, [at(k, -9), at(k, 9)]);
    line(g, [at(-9, k), at(9, k)]);
  }
  g.globalAlpha = 0.38;
  g.fillStyle = c.accent;
  g.beginPath();
  for (const corner of [at(0, 0), at(1, 0), at(1, 1), at(0, 1)]) g.lineTo(...corner);
  g.fill();
  g.globalAlpha = 1;
  g.strokeStyle = g.fillStyle = c.ink;
  g.lineWidth = 3;
  for (const [x, y] of [at(1, 0), at(0, 1)]) {
    const [ox, oy] = at(0, 0);
    const way = Math.atan2(y - oy, x - ox);
    line(g, [[ox, oy], [x - Math.cos(way) * 7, y - Math.sin(way) * 7]]);
    g.beginPath();
    for (const turn of [0, 2.55, -2.55]) g.lineTo(x + (turn ? Math.cos(way + turn) * 13 : 0), y + (turn ? Math.sin(way + turn) * 13 : 0));
    g.fill();
  }
  mono(g, 15);
  text(g, (a * e - b * d).toFixed(2), ...at(0.5, 0.5));
};

/* ── Differential equations ── the Lorenz system, twice, a thousandth apart. */
const lorenz = once(() =>
  [1, 1.001].map((start) => {
    const slope = ([x, y, z]: number[]) => [10 * (y - x), x * (28 - z) - y, x * y - (8 / 3) * z];
    const step = (v: number[], k: number[], h: number) => v.map((n, i) => n + k[i] * h);
    const h = 0.009;
    const path: [number, number][] = [];
    let v = [start, 1, 22];
    for (let i = 0; i < 2900; i++) {
      path.push([200 + v[0] * 9.2, 296 - v[2] * 5.9]);
      const k1 = slope(v);
      const k2 = slope(step(v, k1, h / 2));
      const k3 = slope(step(v, k2, h / 2));
      const k4 = slope(step(v, k3, h));
      v = v.map((n, j) => n + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    }
    return path;
  }),
);
const differentialEquations: Draw = (g, c, t) => {
  const paths = lorenz();
  const s = Math.max(1, Math.floor(t * paths[0].length));
  g.lineJoin = "round";
  g.lineWidth = 1.3;
  paths.forEach((path, i) => {
    g.strokeStyle = i ? c.accent : c.ink;
    g.globalAlpha = i ? 0.9 : 0.6;
    line(g, path, s);
  });
  g.globalAlpha = 1;
  paths.forEach((path, i) => {
    g.fillStyle = i ? c.accent : c.ink;
    dot(g, ...path[s - 1], 5);
  });
};

/* ── Optimization ── the simplex method on a small linear program. */
const CORNERS: (readonly [number, number])[] = [[60, 256], [56, 128], [118, 58], [230, 36], [322, 94], [352, 182], [332, 256]];
const optimization: Draw = (g, c, t) => {
  const score = ([x, y]: readonly [number, number]) => 0.8 * x - 0.6 * y; // up and to the right is better
  const level = ([x, y]: readonly [number, number]) => line(g, [[x - 360, y - 480], [x + 360, y + 480]]);
  g.lineWidth = 1;
  g.strokeStyle = c.strong;
  g.globalAlpha = 0.6 * part(t, 0, 0.1);
  for (let k = -9; k <= 9; k++) level([200 + k * 45, 150]);
  g.beginPath();
  for (const corner of CORNERS) g.lineTo(...corner);
  g.closePath();
  g.fillStyle = c.canvas;
  g.globalAlpha = 0.75;
  g.fill();
  g.fillStyle = g.strokeStyle = c.accent;
  g.globalAlpha = 0.2;
  g.fill();
  g.globalAlpha = 1;
  g.lineWidth = 2;
  g.stroke();
  // The best corner is the one no neighbor improves on.
  const best = CORNERS.findIndex((corner, i) => score(corner) >= score(CORNERS[(i + 1) % CORNERS.length]) && score(corner) >= score(CORNERS[(i || CORNERS.length) - 1]));
  const walked = part(t, 0.12, 0.92) * best;
  const leg = Math.min(best - 1, Math.floor(walked));
  const along = ease(walked - leg);
  const here = [0, 1].map((k) => CORNERS[leg][k] + (CORNERS[leg + 1][k] - CORNERS[leg][k]) * along) as [number, number];
  g.strokeStyle = c.ink;
  g.lineWidth = 1.5;
  g.setLineDash([5, 5]);
  level(here);
  g.setLineDash([]);
  g.lineWidth = 4;
  g.lineJoin = "round";
  line(g, [...CORNERS.slice(0, leg + 1), here]);
  g.fillStyle = c.ink;
  CORNERS.forEach((corner, i) => { if (i <= walked) dot(g, ...corner, 4.5); });
  dot(g, ...here, 8);
  g.fillStyle = c.accent;
  dot(g, ...here, 5);
};

/* ── Probability ── Buffon's needle: floorboards as wide as a needle is long. */
const NEEDLES = 320;
const needles = once(() => {
  const rnd = random(4);
  return Array.from({ length: NEEDLES }, () => {
    const [x, y, way] = [rnd() * WIDTH, rnd() * 250, rnd() * Math.PI];
    const reach = Math.sin(way) * 25;
    return { x, y, dx: Math.cos(way) * 25, dy: reach, crosses: Math.abs((y % 50) - 25) <= reach };
  });
});
const probability: Draw = (g, c, t) => {
  const count = Math.floor(part(t, 0.02, 0.97) * NEEDLES);
  g.strokeStyle = c.strong;
  g.lineWidth = 1;
  for (let y = 25; y < 250; y += 50) line(g, [[0, y + 0.5], [WIDTH, y + 0.5]]);
  g.save();
  g.beginPath();
  g.rect(0, 0, WIDTH, 250);
  g.clip();
  let crossed = 0;
  needles().slice(0, count).forEach(({ x, y, dx, dy, crosses }) => {
    if (crosses) crossed++;
    g.strokeStyle = crosses ? c.accent : c.muted;
    g.globalAlpha = crosses ? 0.95 : 0.45;
    g.lineWidth = crosses ? 2 : 1.5;
    line(g, [[x - dx, y - dy], [x + dx, y + dy]]);
  });
  g.restore();
  g.globalAlpha = 1;
  if (!crossed) return;
  mono(g, 16);
  g.fillStyle = c.muted;
  text(g, `2 × ${count} ÷ ${crossed} =`, 262, 280, "right");
  g.fillStyle = c.ink;
  text(g, ((2 * count) / crossed).toFixed(3), 272, 280, "left");
};

/* ── Statistics ── the central limit theorem, with dice. */
const ROLLS = 900;
const dice = once(() => {
  const rnd = random(6);
  return Array.from({ length: ROLLS }, () => {
    let sum = 0;
    for (let i = 0; i < 10; i++) sum += 1 + Math.floor(rnd() * 6);
    return sum; // of ten dice, so ten times their average
  });
});
const statistics: Draw = (g, c, t) => {
  const rolled = dice();
  const count = Math.floor(part(t, 0.02, 0.82) ** 1.6 * ROLLS);
  const x = (average: number) => 24 + ((average - 1) / 5) * 352;
  const wide = 352 / 50;
  const bins = new Map<number, number>();
  for (let i = 0; i < count; i++) bins.set(rolled[i], (bins.get(rolled[i]) ?? 0) + 1);
  const tall = 200 / (ROLLS * 0.1 * 0.7387); // the curve peaks 200 above the axis
  g.fillStyle = c.accent;
  g.globalAlpha = 0.72;
  bins.forEach((n, sum) => g.fillRect(x(sum / 10) - wide / 2 + 0.5, 258 - n * tall, wide - 1, n * tall));
  g.globalAlpha = 1;
  g.strokeStyle = c.strong;
  g.lineWidth = 1;
  line(g, [[12, 258.5], [388, 258.5]]);
  g.fillStyle = c.muted;
  mono(g, 13);
  for (let face = 1; face <= 6; face++) text(g, String(face), x(face), 276);
  const curve = Array.from({ length: 121 }, (_, i) => {
    const v = 1 + (i / 120) * 5;
    return [x(v), 258 - 200 * Math.exp(-((v - 3.5) ** 2) / (2 * (35 / 12 / 10)))] as const;
  });
  g.strokeStyle = c.ink;
  g.lineWidth = 2.5;
  const shown = Math.floor(ease(part(t, 0.72, 1)) * curve.length);
  if (shown > 1) line(g, curve, shown);
  // The latest average, on its way down to its bar.
  if (t > 0.02 && t < 0.82) {
    g.fillStyle = c.ink;
    for (let k = 0; k < 5; k++) dot(g, x(rolled[(count + k) % ROLLS] / 10), 18 + ((t * 9 + k * 0.2) % 1) * 90, 2.6);
  }
};

/* ── Signals & systems ── a square wave from five circles. */
const signals: Draw = (g, c, t) => {
  const phase = ease(t) * TAU * 2.25;
  const [ox, oy] = [106, 150];
  let [x, y] = [ox, oy];
  g.lineWidth = 1.2;
  for (let n = 1; n <= 9; n += 2) {
    const r = 72 / n;
    g.strokeStyle = c.accent;
    g.globalAlpha = 0.6;
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.stroke();
    const [nx, ny] = [x + Math.cos(n * phase) * r, y - Math.sin(n * phase) * r];
    g.globalAlpha = 1;
    g.strokeStyle = c.ink;
    g.lineWidth = 1.8;
    line(g, [[x, y], [nx, ny]]);
    [x, y] = [nx, ny];
  }
  const start = 214;
  const value = (p: number) => [1, 3, 5, 7, 9].reduce((sum, n) => sum + Math.sin(n * p) / n, 0) * 72;
  g.strokeStyle = c.strong;
  g.lineWidth = 1;
  line(g, [[start, oy], [394, oy]]);
  g.setLineDash([3, 4]);
  line(g, [[x, y], [start, y]]);
  g.setLineDash([]);
  const trace: [number, number][] = [];
  for (let s = 0; s <= 180; s++) {
    const p = phase - (s / 180) * TAU * 1.6;
    if (p < 0) break;
    trace.push([start + s, oy - value(p)]);
  }
  g.strokeStyle = c.accent;
  g.lineWidth = 2.6;
  g.lineJoin = "round";
  if (trace.length > 1) line(g, trace);
  g.fillStyle = c.ink;
  dot(g, x, y, 4);
  dot(g, start, y, 4);
};

/* ── Physics ── phase portrait of a damped pendulum, by Runge-Kutta. */
const DAMPING = 0.2;
const bend = (angle: number, speed: number) => -Math.sin(angle) - DAMPING * speed;
const pendulum = once(() =>
  [[-6.9, 3.05], [6.9, -3.05], [-6.9, 2.1], [6.9, -2.1], [-0.4, 3.35], [0.4, -3.35]].map(([a, v]) => {
    const path: [number, number][] = [];
    const h = 0.05;
    for (let i = 0; i < 620; i++) {
      path.push([200 + a * 29, 150 - v * 41]);
      const k1 = [v, bend(a, v)];
      const k2 = [v + (h / 2) * k1[1], bend(a + (h / 2) * k1[0], v + (h / 2) * k1[1])];
      const k3 = [v + (h / 2) * k2[1], bend(a + (h / 2) * k2[0], v + (h / 2) * k2[1])];
      const k4 = [v + h * k3[1], bend(a + h * k3[0], v + h * k3[1])];
      a += (h / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
      v += (h / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    }
    return path;
  }),
);
const physics: Draw = (g, c, t) => {
  g.strokeStyle = c.muted;
  g.lineWidth = 1.1;
  const shown = ease(part(t, 0, 0.14));
  for (let j = 0; j < 13; j++)
    for (let i = 0; i < 19; i++) {
      const [x, y] = [11 + i * 21, 12 + j * 23];
      const [a, v] = [(x - 200) / 29, (150 - y) / 41];
      const [dx, dy] = [v * 29, -bend(a, v) * 41];
      const speed = Math.hypot(dx, dy) || 1;
      g.globalAlpha = shown * (0.16 + Math.min(0.42, speed / 300));
      line(g, [[x - (dx / speed) * 5.5, y - (dy / speed) * 5.5], [x + (dx / speed) * 5.5, y + (dy / speed) * 5.5]]);
    }
  g.globalAlpha = 1;
  g.lineJoin = "round";
  pendulum().forEach((path, i) => {
    const s = Math.max(1, Math.floor(part(t, 0.08, 1) ** 0.8 * path.length));
    g.strokeStyle = i < 2 ? c.ink : c.accent;
    g.lineWidth = i < 2 ? 2.2 : 1.8;
    line(g, path, s);
    if (t >= 1) return;
    g.fillStyle = i < 2 ? c.ink : c.accent;
    dot(g, path[s - 1][0], path[s - 1][1], 4.5);
  });
};

/* ── Algorithms ── breadth-first search in a maze. */
const COLS = 25;
const ROWS = 18;
const maze = once(() => {
  for (let seed = 1; ; seed++) {
    const rnd = random(seed);
    const from = 8 * COLS + 1;
    const to = 9 * COLS + COLS - 2;
    const wall = Array.from({ length: COLS * ROWS }, (_, i) => rnd() < 0.34 && i !== from && i !== to);
    const far = new Array<number>(COLS * ROWS).fill(-1);
    const parent = new Array<number>(COLS * ROWS).fill(-1);
    far[from] = 0;
    const queue = [from];
    for (let i = queue.shift(); i !== undefined; i = queue.shift()) {
      const x = i % COLS;
      for (const next of [i - COLS, x < COLS - 1 ? i + 1 : -1, i + COLS, x > 0 ? i - 1 : -1])
        if (next >= 0 && next < far.length && !wall[next] && far[next] < 0) {
          far[next] = far[i] + 1;
          parent[next] = i;
          queue.push(next);
        }
    }
    if (far[to] < 38) continue; // no way through, or too easy
    const route: number[] = [];
    for (let i = to; i >= 0; i = parent[i]) route.unshift(i);
    return { wall, far, route, most: Math.max(...far) };
  }
});
const algorithms: Draw = (g, c, t) => {
  const { wall, far, route, most } = maze();
  const reach = part(t, 0.02, 0.72) * most;
  for (let i = 0; i < wall.length; i++) {
    const [x, y] = [(i % COLS) * 16, 6 + Math.floor(i / COLS) * 16];
    if (wall[i]) continue; // a wall is a square left out
    const flooded = far[i] >= 0 && far[i] <= reach;
    g.fillStyle = c.accent;
    g.globalAlpha = flooded ? 0.34 + 0.4 * (1 - far[i] / most) + 0.26 * clamp(1 - (reach - far[i]) / 3) : 0.13;
    g.fillRect(x, y, 15, 15);
  }
  g.globalAlpha = 1;
  const at = (i: number) => [(i % COLS) * 16 + 7.5, 6 + Math.floor(i / COLS) * 16 + 7.5] as const;
  const shown = Math.floor(part(t, 0.74, 1) * route.length);
  g.strokeStyle = c.ink;
  g.lineWidth = 4;
  g.lineJoin = "round";
  if (shown > 1) line(g, route.map(at), shown);
  g.fillStyle = c.ink;
  for (const end of [route[0], route[route.length - 1]]) dot(g, ...at(end), 6);
};

/* ── Formal methods ── Rule 110, a cellular automaton that is Turing complete. */
const [ACROSS, DOWN] = [100, 75];
const automaton = once(() => {
  const rnd = random(3);
  const rows: number[][] = [Array.from({ length: ACROSS }, () => (rnd() < 0.5 ? 1 : 0))];
  while (rows.length < DOWN) {
    const above = rows[rows.length - 1];
    rows.push(above.map((cell, i) => (110 >> (4 * above[(i + ACROSS - 1) % ACROSS] + 2 * cell + above[(i + 1) % ACROSS])) & 1));
  }
  return rows;
});
const formalMethods: Draw = (g, c, t) => {
  const shown = Math.max(1, Math.floor(part(t, 0, 0.98) * DOWN));
  automaton().slice(0, shown).forEach((row, y) => {
    g.fillStyle = t < 1 && y === shown - 1 ? c.ink : c.accent;
    g.globalAlpha = 0.9;
    row.forEach((cell, x) => { if (cell) g.fillRect(x * 4, y * 4, 3.5, 3.5); });
  });
  g.globalAlpha = 1;
};

/* ── Systems software ── a first-fit heap. */
const UNITS = 20 * 11;
type Block = { start: number; size: number; tone: number };
const heap = once(() => {
  const rnd = random(12);
  const frames: { blocks: Block[]; last: Block | null }[] = [];
  let blocks: Block[] = [];
  for (let k = 0; k < 46; k++) {
    let last: Block | null = null;
    if (blocks.length < 7 || rnd() < 0.58) {
      const size = 5 + Math.floor(rnd() ** 1.7 * 26);
      let start = 0;
      for (const b of blocks) {
        if (b.start - start >= size) break;
        start = b.start + b.size;
      }
      if (start + size <= UNITS) {
        last = { start, size, tone: k % 6 };
        blocks = [...blocks, last].sort((p, q) => p.start - q.start);
      }
    } else {
      const freed = Math.floor(rnd() * blocks.length);
      blocks = blocks.filter((_, i) => i !== freed);
    }
    frames.push({ blocks, last });
  }
  return frames;
});
const systemsSoftware: Draw = (g, c, t) => {
  const frames = heap();
  const { blocks, last } = frames[Math.min(frames.length - 1, Math.floor(t * frames.length))];
  const tones = [c.blue, c.accent, c.violet, c.green, c.gold, c.ember];
  g.fillStyle = c.muted;
  g.globalAlpha = 0.13;
  for (let i = 0; i < UNITS; i++) g.fillRect((i % 20) * 20, 7 + Math.floor(i / 20) * 26, 18, 24);
  for (const block of blocks)
    for (let i = block.start; i < block.start + block.size; i++) {
      g.fillStyle = tones[block.tone];
      g.globalAlpha = block === last && t < 1 ? 1 : 0.7;
      const ends = i === block.start + block.size - 1 || i % 20 === 19; // a gap only where the block stops
      g.fillRect((i % 20) * 20, 7 + Math.floor(i / 20) * 26, ends ? 18 : 20, 24);
    }
  g.globalAlpha = 1;
};

/* ── Cryptography ── one picture, encrypted with a real cipher (XTEA) in two
   ways. A pixel is a byte, a block is four pixels across and two down. */
const PIXEL = 4;
const [WIDE, TALL] = [48, 60]; // pixels per picture
const PICTURE_TOP = 14;
const SHADES = [0.07, 0.3, 0.58, 0.95];
const KEY = [0x67686f73, 0x74656175, 0, 43]; // "ghosteau"
export function encipher(a: number, b: number, key: number[]) {
  let sum = 0;
  for (let round = 0; round < 32; round++) {
    a = (a + ((((b << 4) ^ (b >>> 5)) + b) ^ (sum + key[sum & 3]))) >>> 0;
    sum = (sum + 0x9e3779b9) >>> 0;
    b = (b + ((((a << 4) ^ (a >>> 5)) + a) ^ (sum + key[(sum >>> 11) & 3]))) >>> 0;
  }
  return [a, b];
}
function ghost(x: number, y: number) {
  if ((Math.floor(x / 4) === 4 || Math.floor(x / 4) === 7) && y >= 20 && y < 28) return false; // eyes
  if (y < 24) return (x - 23.5) ** 2 + (y - 24) ** 2 < 260;
  return x >= 8 && x < 40 && y < (Math.floor(x / 4) % 2 ? 46 : 50);
}
const pictures = once(() => {
  const shades = () => SHADES.map(() => new Path2D());
  const plain = shades();
  const alone = shades(); // every block on its own (ECB)
  const counted = shades(); // every block mixed with an encrypted counter (CTR)
  let count = 0;
  for (let top = 0; top < TALL; top += 2)
    for (let left = 0; left < WIDE; left += 4) {
      const words = [0, 1].map((row) => [0, 1, 2, 3].reduce((word, i) => ((word << 8) | (ghost(left + i, top + row) ? 232 : 24)) >>> 0, 0));
      const mask = encipher(0, count++, KEY);
      const put = (paths: Path2D[], block: number[]) =>
        block.forEach((word, row) => {
          for (let i = 0; i < 4; i++) paths[(word >>> (30 - 8 * i)) & 3].rect((left + i) * PIXEL, (top + row) * PIXEL, PIXEL, PIXEL);
        });
      put(plain, words);
      put(alone, encipher(words[0], words[1], KEY));
      put(counted, words.map((word, i) => (word ^ mask[i]) >>> 0));
    }
  return { plain, alone, counted };
});
const cryptography: Draw = (g, c, t) => {
  const { plain, alone, counted } = pictures();
  const layer = (paths: Path2D[], x: number, from: number, to: number) => {
    if (to <= from) return;
    g.save();
    g.translate(x, PICTURE_TOP);
    g.beginPath();
    g.rect(0, from, WIDE * PIXEL, to - from);
    g.clip();
    g.fillStyle = c.accent;
    paths.forEach((path, i) => {
      g.globalAlpha = SHADES[i];
      g.fill(path);
    });
    g.restore();
  };
  mono(g, 14);
  ([[alone, 0, "ECB", part(t, 0.12, 0.5)], [counted, WIDTH - WIDE * PIXEL, "CTR", part(t, 0.52, 0.92)]] as const).forEach(([cipher, x, name, p]) => {
    const edge = Math.round((p * TALL) / 2) * 2 * PIXEL; // whole blocks
    layer(cipher, x, 0, edge);
    layer(plain, x, edge, TALL * PIXEL);
    if (p > 0 && p < 1) {
      g.fillStyle = c.ink;
      g.fillRect(x, PICTURE_TOP + edge - 1, WIDE * PIXEL, 2);
    }
    g.fillStyle = p > 0 ? c.ink : c.subtle;
    text(g, name, x + (WIDE * PIXEL) / 2, 278);
  });
};

/* ── Mathematical statistics ── the likelihood of a coin's bias, flip by flip. */
const FLIPS = 120;
const BIAS = 0.35;
const flips = once(() => {
  const chance = random(58);
  return Array.from({ length: FLIPS }, () => chance() < BIAS);
});
const mathematicalStatistics: Draw = (g, c, t) => {
  const coin = flips();
  const shown = Math.max(1, Math.round(FLIPS * part(t, 0.03, 0.96) ** 1.6));
  const at = (p: number) => 20 + p * 360;
  const base = 196;
  const curve = (n: number) => {
    const heads = coin.slice(0, n).filter(Boolean).length;
    const log = (p: number) => (heads ? heads * Math.log(p) : 0) + (n - heads ? (n - heads) * Math.log(1 - p) : 0);
    const best = Math.min(0.998, Math.max(0.002, heads / n));
    const points = Array.from({ length: 241 }, (_, i) => 0.002 + (i / 240) * 0.996).map((p) => [at(p), base - 158 * Math.exp(log(p) - log(best))] as const);
    return { points, guess: heads / n };
  };

  g.lineWidth = 1.25;
  g.strokeStyle = c.strong;
  for (const n of [4, 14, 42]) if (shown > n) line(g, curve(n).points);

  const { points, guess } = curve(shown);
  g.fillStyle = c.accent;
  g.globalAlpha = 0.2;
  g.beginPath();
  points.forEach(([x, y]) => g.lineTo(x, y));
  g.lineTo(at(1), base);
  g.lineTo(at(0), base);
  g.fill();
  g.globalAlpha = 1;
  g.strokeStyle = c.accent;
  g.lineWidth = 2.5;
  line(g, points);

  g.strokeStyle = c.muted;
  g.lineWidth = 1;
  line(g, [[at(0), base], [at(1), base]]);
  g.strokeStyle = c.ink;
  g.lineWidth = 1.5;
  g.setLineDash([4, 5]);
  line(g, [[at(BIAS), 24], [at(BIAS), base]]);
  g.setLineDash([]);
  mono(g, 15);
  g.fillStyle = c.ink;
  text(g, guess.toFixed(2), Math.max(40, Math.min(360, at(guess))), 14);

  // The flips themselves: heads filled, tails hollow.
  g.lineWidth = 1.25;
  coin.forEach((head, i) => {
    if (i >= shown) return;
    const [x, y] = [24.5 + (i % 40) * 9, 222 + Math.floor(i / 40) * 22];
    g.fillStyle = c.accent;
    g.strokeStyle = c.subtle;
    if (head) dot(g, x, y, 3.4);
    else {
      g.beginPath();
      g.arc(x, y, 2.8, 0, TAU);
      g.stroke();
    }
  });
};

/* ── Data science ── k-means, run until no point changes sides. */
const crowd = once(() => {
  const chance = random(8);
  const spread = () => (chance() + chance() + chance() + chance() - 2) * 1.7;
  const points = [[92, 88, 36], [298, 74, 34], [214, 178, 30], [84, 226, 28], [322, 224, 34]].flatMap(([x, y, r]) =>
    Array.from({ length: 34 }, () => [x + spread() * r, y + spread() * r * 0.85]),
  );
  let centers = [[176, 128], [206, 112], [236, 134], [184, 158], [222, 162]];
  const steps: { centers: number[][]; side: number[] }[] = [];
  for (let i = 0; i < 40; i++) {
    const side = points.map(([x, y]) => {
      const far = centers.map(([a, b]) => (x - a) ** 2 + (y - b) ** 2);
      return far.indexOf(Math.min(...far));
    });
    const done = steps.length > 0 && steps[steps.length - 1].side.every((s, k) => s === side[k]);
    steps.push({ centers, side });
    if (done) break;
    centers = centers.map((center, k) => {
      const mine = points.filter((_, j) => side[j] === k);
      return mine.length ? [0, 1].map((axis) => mine.reduce((sum, point) => sum + point[axis], 0) / mine.length) : center;
    });
  }
  return { points, steps };
});
const dataScience: Draw = (g, c, t) => {
  const { points, steps } = crowd();
  const time = part(t, 0.1, 0.94) * (steps.length - 1);
  const i = Math.min(steps.length - 1, Math.floor(time));
  const next = steps[Math.min(steps.length - 1, i + 1)];
  const move = ease(clamp((time - i) * 1.4));
  const colors = [c.violet, c.gold, c.green, c.ember, c.blue];
  colors.forEach((color, k) => {
    const [x, y] = steps[i].centers[k].map((v, axis) => v + (next.centers[k][axis] - v) * move);
    const mine = points.filter((_, j) => steps[i].side[j] === k);
    g.strokeStyle = g.fillStyle = color;
    g.globalAlpha = 0.28;
    g.lineWidth = 1;
    g.beginPath();
    for (const [px, py] of mine) {
      g.moveTo(x, y);
      g.lineTo(px, py);
    }
    g.stroke();
    g.globalAlpha = 1;
    for (const [px, py] of mine) dot(g, px, py, 3);
    // Where this center has been.
    g.strokeStyle = c.muted;
    g.lineWidth = 1.25;
    line(g, [...steps.slice(0, i + 1).map((step) => [step.centers[k][0], step.centers[k][1]] as const), [x, y]]);
    g.fillStyle = c.canvas;
    dot(g, x, y, 9);
    g.fillStyle = c.ink;
    dot(g, x, y, 6.5);
  });
};

/* ── Team project ── a commit graph: branches leave the main line and return. */
const MAIN = 170;
const COMMITS = [22, 88, 176, 250, 318, 380];
const BRANCHES = [
  { y: 112, color: "green", from: 22, commits: [66, 100, 134], to: 176 },
  { y: 228, color: "violet", from: 88, commits: [130, 170, 206], to: 250 },
  { y: 54, color: "gold", from: 88, commits: [140, 176, 212, 248, 270], to: 318 },
  { y: 228, color: "ember", from: 250, commits: [292, 316, 338], to: 380 },
] as const;
const teamProject: Draw = (g, c, t) => {
  const now = 10 + 380 * part(t, 0, 0.94);
  const commit = (x: number, y: number, color: string, r: number) => {
    const p = ease(clamp((now - x) / 14));
    if (!p) return;
    g.fillStyle = c.canvas;
    dot(g, x, y, (r + 3) * p);
    g.fillStyle = color;
    dot(g, x, y, r * p);
  };
  g.save();
  g.beginPath();
  g.rect(0, 0, now, HEIGHT);
  g.clip();
  g.lineWidth = 3;
  for (const { y, color, from, commits, to } of BRANCHES) {
    const [first, last] = [commits[0] - 8, commits[commits.length - 1] + 6];
    g.strokeStyle = c[color];
    g.beginPath();
    g.moveTo(from, MAIN);
    g.bezierCurveTo((from + first) / 2, MAIN, (from + first) / 2, y, first, y);
    g.lineTo(last, y);
    g.bezierCurveTo((last + to) / 2, y, (last + to) / 2, MAIN, to, MAIN);
    g.stroke();
  }
  g.strokeStyle = c.ink;
  line(g, [[COMMITS[0], MAIN], [COMMITS[COMMITS.length - 1], MAIN]]);
  g.restore();
  for (const { y, color, commits } of BRANCHES) for (const x of commits) commit(x, y, c[color], 5);
  for (const x of COMMITS) commit(x, MAIN, c.ink, 7);
};

/* ── Computer organization ── 91 + 54 on a ripple-carry adder. */
const computerOrganization: Draw = (g, c, t) => {
  const [a, b] = [91, 54];
  const bit = (v: number, k: number) => (v >> k) & 1;
  const done = part(t, 0.12, 0.92) * 8;
  const x = (k: number) => 268 - k * 34;
  const cell = (k: number, y: number, on: number, color: string, shown: number) => {
    g.globalAlpha = shown * (on ? 1 : 0.14);
    g.fillStyle = on ? color : c.muted;
    g.fillRect(x(k), y, 30, 30);
    g.globalAlpha = shown;
    g.fillStyle = on ? c.canvas : c.muted;
    text(g, String(on), x(k) + 15, y + 16);
  };
  mono(g, 15);
  for (let k = 0; k < 8; k++) {
    const shown = part(t, 0.01 * k, 0.06 + 0.01 * k);
    cell(k, 92, bit(a, k), c.accent, shown);
    cell(k, 134, bit(b, k), c.accent, shown);
    const low = (2 << k) - 1;
    const settled = clamp((done - k) * 3);
    if (settled > 0) cell(k, 204, bit(a + b, k), c.ink, settled);
    const carry = (a & low) + (b & low) > low ? 1 : 0;
    if (carry && k < 7) {
      const moved = ease(clamp((done - k - 0.35) * 2));
      if (moved <= 0) continue;
      const from = x(k) + 15;
      g.globalAlpha = moved;
      g.strokeStyle = g.fillStyle = c.gold;
      g.lineWidth = 1.8;
      g.beginPath();
      g.arc(from - 17, 84, 17, 0, -Math.PI * moved, true);
      g.stroke();
      text(g, "1", from - 34, 52);
    }
  }
  g.globalAlpha = 1;
  g.strokeStyle = c.strong;
  g.lineWidth = 1;
  line(g, [[30, 184.5], [388, 184.5]]);
  mono(g, 21);
  g.fillStyle = c.accent;
  text(g, String(a), 386, 108, "right");
  text(g, `+ ${b}`, 386, 150, "right");
  g.fillStyle = c.ink;
  g.globalAlpha = part(t, 0.92, 1);
  text(g, String(a + b), 386, 220, "right");
  g.globalAlpha = 1;
};

/* ── Operating systems ── round robin, a quantum of three. */
const schedule = once(() => {
  const jobs = [{ at: 0, need: 7 }, { at: 1, need: 4 }, { at: 3, need: 9 }, { at: 5, need: 5 }];
  const left = jobs.map((job) => job.need);
  const runs: { job: number; from: number; to: number }[] = [];
  const queue = [0];
  const seen = new Set(queue);
  let now = 0;
  for (let job = queue.shift(); job !== undefined; job = queue.shift()) {
    const to = now + Math.min(3, left[job]);
    runs.push({ job, from: now, to });
    left[job] -= to - now;
    now = to;
    jobs.forEach((other, i) => {
      if (!seen.has(i) && other.at <= now) {
        seen.add(i);
        queue.push(i);
      }
    });
    if (left[job] > 0) queue.push(job);
  }
  return { jobs, runs, end: now };
});
const operatingSystems: Draw = (g, c, t) => {
  const { jobs, runs, end } = schedule();
  const unit = 350 / end;
  const x = (time: number) => 40 + time * unit;
  const now = part(t, 0.03, 0.97) * end;
  const tones = [c.blue, c.violet, c.gold, c.green];
  mono(g, 14);
  jobs.forEach((job, i) => {
    const y = 34 + i * 62;
    const finish = Math.max(...runs.filter((run) => run.job === i).map((run) => run.to));
    g.globalAlpha = 1;
    g.fillStyle = c.muted;
    text(g, `P${i + 1}`, 4, y + 20, "left");
    g.strokeStyle = c.strong;
    g.lineWidth = 1;
    if (now > job.at) line(g, [[x(job.at), y + 20.5], [x(Math.min(now, finish)), y + 20.5]]);
    g.fillStyle = tones[i];
    for (const run of runs)
      if (run.job === i && run.from < now) g.fillRect(x(run.from) + 0.5, y, (Math.min(now, run.to) - run.from) * unit - 1, 40);
  });
  if (t < 1) {
    g.strokeStyle = c.ink;
    g.lineWidth = 1.5;
    line(g, [[x(now), 14], [x(now), 286]]);
  }
};

/* ── Microprocessors ── one byte on an SPI bus. */
const microprocessors: Draw = (g, c, t) => {
  const byte = 0x4d; // "M"
  const bits = Array.from({ length: 8 }, (_, i) => (byte >> (7 - i)) & 1);
  const wide = 38;
  const x0 = 76;
  const end = x0 + part(t, 0.02, 0.88) * 316;
  const wave = (label: string, y: number, color: string, points: [number, number][]) => {
    g.fillStyle = c.muted;
    mono(g, 12);
    text(g, label, 2, y + 14, "left");
    g.save();
    g.beginPath();
    g.rect(0, 0, end, HEIGHT);
    g.clip();
    g.strokeStyle = color;
    g.lineWidth = 2.4;
    g.lineJoin = "miter";
    line(g, points.map(([x, v]) => [x, y + (1 - v) * 34 - 3] as const));
    g.restore();
  };
  const clock: [number, number][] = [[x0 - 12, 0]];
  const data: [number, number][] = [[x0 - 12, 0]];
  bits.forEach((v, i) => {
    const x = x0 + i * wide;
    clock.push([x + wide / 2, 0], [x + wide / 2, 1], [x + wide, 1], [x + wide, 0]);
    data.push([x, data[data.length - 1][1]], [x, v], [x + wide, v]);
  });
  data.push([x0 + 8 * wide, 0], [392, 0]);
  clock.push([392, 0]);
  wave("CS", 36, c.muted, [[x0 - 12, 1], [x0 - 6, 1], [x0 - 6, 0], [x0 + 8 * wide + 5, 0], [x0 + 8 * wide + 5, 1], [392, 1]]);
  wave("SCLK", 100, c.accent, clock);
  wave("MOSI", 164, c.gold, data);
  bits.forEach((v, i) => {
    const x = x0 + i * wide + wide / 2;
    const read = ease(clamp((end - x) / 14));
    if (read <= 0) return;
    g.globalAlpha = read * 0.6;
    g.strokeStyle = c.strong;
    g.lineWidth = 1;
    g.setLineDash([2, 4]);
    line(g, [[x, 100], [x, 226]]);
    g.setLineDash([]);
    g.globalAlpha = read;
    g.fillStyle = c.ink;
    dot(g, x, 164 + (1 - v) * 34 - 3, 4);
    mono(g, 17);
    text(g, String(v), x, 242);
  });
  g.globalAlpha = part(t, 0.9, 1);
  g.fillStyle = c.gold;
  mono(g, 17);
  text(g, "0x4D = M", x0 + 4 * wide, 276);
  g.globalAlpha = 1;
};

export const drawings = {
  "deep-learning": { ms: 4200, draw: deepLearning },
  "computer-vision": { ms: 6500, draw: computerVision },
  "big-data": { ms: 4200, draw: bigData },
  "linear-algebra": { ms: 3600, draw: linearAlgebra },
  "differential-equations": { ms: 9000, draw: differentialEquations },
  optimization: { ms: 4200, draw: optimization },
  probability: { ms: 6000, draw: probability },
  statistics: { ms: 5200, draw: statistics },
  signals: { ms: 7500, draw: signals },
  physics: { ms: 6500, draw: physics },
  algorithms: { ms: 5200, draw: algorithms },
  "formal-methods": { ms: 4500, draw: formalMethods },
  "systems-software": { ms: 6000, draw: systemsSoftware },
  "computer-organization": { ms: 4600, draw: computerOrganization },
  "operating-systems": { ms: 5000, draw: operatingSystems },
  microprocessors: { ms: 4600, draw: microprocessors },
  cryptography: { ms: 5200, draw: cryptography },
  "mathematical-statistics": { ms: 6000, draw: mathematicalStatistics },
  "data-science": { ms: 5600, draw: dataScience },
  "team-project": { ms: 4200, draw: teamProject },
} satisfies Record<string, Drawing>;

export type CourseId = keyof typeof drawings;
