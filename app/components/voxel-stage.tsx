"use client";

import { useEffect, useRef } from "react";
import { random } from "./random";
import { css, mix, rgb, SHADOW, WHITE, type Rgb } from "./voxel-color";

/* 256 voxel columns that rearrange into a shape: one per project in the hero
   (hero.tsx), one per place in About (ties.tsx). It is always the same set of
   blocks, so one shape turns into the next instead of cross-fading.

   Every shape is a drawing made here, not output from the projects; the
   captions say what each one is.

   Drag to turn it, point at it to lift the columns underneath, click to send
   a ripple. "wave" is different: it is a pool, and once its blocks are in
   place they follow the wave equation, so the cursor leaves a wake and a
   click drops a stone. Nothing runs while it is still: frames are requested
   only while something has somewhere to go. */

const N = 16;
const COUNT = N * N;
const BASE = 3; // voxels of ground below height 0
const TALLEST = 14; // highest any shape reaches, in voxels
const RISE = 0.72; // height of a voxel relative to its side, on screen
const MORPH_MS = 760;
const SPREAD_MS = 520; // delay between the center column and the corners
const QUARTER = Math.PI / 2;
const HOME = Math.PI / 4; // the classic isometric angle

export type Shape = "terrain" | "clusters" | "bell" | "wave" | "tower" | "bridge" | "chateau" | "eiffel";

/* ── Color ── */
/** A color along a list of stops, from 0 (first) to 1 (last). */
function along(stops: Rgb[], at: number): Rgb {
  const t = Math.max(0, Math.min(1, at)) * (stops.length - 1);
  const low = Math.min(stops.length - 2, Math.floor(t));
  return mix(stops[low], stops[low + 1], t - low);
}

/* Teal is the ground every shape stands on. Each project adds its own color,
   the same one its row uses (globals.css, "Project colors"). */
const GROUND = rgb("#2b7f89");
const FLOOR = rgb("#1d6771");
const WATER = rgb("#2f9fb0");
const LAND = ["#dcc88f", "#86c57c", "#5aa96c", "#94a7a8", "#f3faf9"].map(rgb); // sand, grass, forest, rock, snow
const GROUPS_COLORS = ["#a896f5", "#f2bd5c", "#f08a6c", "#6fd0d8", "#7fcf8a", "#e88fb8"].map(rgb);
const HEAT = ["#1d6771", "#3f6f97", "#94609a", "#e2705f", "#f8a955", "#fff0c4"].map(rgb);
const DEEP = ["#143f80", "#2261b8", "#3d86e2", "#84bffa", "#f2faff"].map(rgb);
const LIMESTONE = ["#b79f74", "#d8c59b", "#f4e9cb"].map(rgb);
const LAWN = rgb("#5aa96c");
const TREE = rgb("#3f8a57");
const PATH = rgb("#d9c79c");
const ROAD = rgb("#5d6b71");
const GOLD = ["#f4bd3c", "#e3a326"].map(rgb); // Pittsburgh paints its bridges
const DOWNTOWN = ["#8fb0c4", "#80594a", "#cdbb95", "#56788f", "#b5c4ca"].map(rgb);
const IRON = ["#7a573c", "#ab8058", "#e0b985"].map(rgb);
const SNOW = rgb("#e8f1f2");
const ICE = rgb("#a9d3df");
const RIVER = rgb("#4f9db4");
const CLIFF = rgb("#7f8a8c");
const BOARDWALK = rgb("#b8946a");
const BRICK = rgb("#c08d63");
const COPPER = ["#4f9a83", "#6cb79c"].map(rgb);
const FIR = rgb("#2f7560");

/* One column is eight numbers: top, bottom, surface color, side color. Every
   square holds two of them: the one on the ground, and a second that can
   float above it (a bridge deck, a roof). Unused, it folds flat. */
const TOP = 0;
const BOTTOM = 1;
const SURFACE = 2;
const SIDE = 5;
const FIELDS = 8;
const UPPER = COUNT * FIELDS; // where the second columns start
type Column = [top: number, bottom: number, surface: Rgb, side: Rgb];
type Square = Column | [ground: Column, above: Column];
type Field = { data: Float32Array; peak: number };

const isPair = (square: Square): square is [Column, Column] => Array.isArray(square[0]);

function field(peak: number, square: (x: number, y: number) => Square): Field {
  const data = new Float32Array(UPPER * 2);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const here = square(x, y);
      const [ground, above]: [Column, Column] = isPair(here) ? here : [here, [here[0], here[0], here[2], here[2]]];
      const at = (y * N + x) * FIELDS;
      data.set(ground.flat(), at);
      data.set(above.flat(), UPPER + at);
    }
  return { data, peak };
}

/** Three octaves of value noise, quantized to whole voxels. */
function terrain(seed: number): Field {
  const high = 10;
  const sea = 3;
  const rnd = random(seed);
  const octave = (cells: number) => {
    const grid = Array.from({ length: (cells + 1) ** 2 }, rnd);
    const smooth = (t: number) => t * t * (3 - 2 * t);
    const at = (a: number, b: number) => grid[b * (cells + 1) + a];
    return (x: number, y: number) => {
      const gx = (x / N) * cells;
      const gy = (y / N) * cells;
      const ix = Math.floor(gx);
      const iy = Math.floor(gy);
      const fx = smooth(gx - ix);
      const fy = smooth(gy - iy);
      const near = at(ix, iy) * (1 - fx) + at(ix + 1, iy) * fx;
      const far = at(ix, iy + 1) * (1 - fx) + at(ix + 1, iy + 1) * fx;
      return near * (1 - fy) + far * fy;
    };
  };
  const a = octave(2);
  const b = octave(4);
  const c = octave(8);
  const raw: number[] = [];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      // High ground leans to the back, so it never hides the land behind it.
      const front = (x + y) / (2 * (N - 1));
      raw.push(a(x, y) * 0.55 + b(x, y) * 0.33 + c(x, y) * 0.12 - front * 0.42);
    }
  // Stretch every world to the full range, so none comes out flat.
  const lo = Math.min(...raw);
  const span = Math.max(...raw) - lo;
  return field(high, (x, y) => {
    const h = Math.max(sea, Math.round(((raw[y * N + x] - lo) / span) ** 1.25 * (high - 1)) + 1);
    if (h <= sea) return [h, -BASE, WATER, GROUND];
    return [h, -BASE, LAND[Math.min(4, Math.floor((h - sea) / ((high - sea) / 5)))], GROUND];
  });
}

/* [x, y, height] of each group of floating cubes. */
const GROUPS = [
  [2.8, 3.2, 9.5],
  [10.8, 2.2, 10.2],
  [13.2, 8.8, 4.8],
  [7, 8, 5],
  [2.4, 11.6, 3.4],
  [10.4, 13.2, 1.6],
];

/** Cubes lift out of the floor into groups, like points in an embedding. */
function clusters(): Field {
  const rnd = random(5);
  return field(11, (x, y) => {
    const jitter = rnd();
    const spread = rnd();
    const [group, away] = GROUPS.map((g, i) => [i, Math.hypot(x - g[0], y - g[1])] as const).reduce((p, q) => (q[1] < p[1] ? q : p));
    if (away > 1.5 + spread * 1.5) return [-BASE + 0.5, -BASE, FLOOR, FLOOR];
    const z = GROUPS[group][2] + (jitter - 0.5) * 4.2;
    return [z, z - 1, GROUPS_COLORS[group], GROUPS_COLORS[group]];
  });
}

/** A normal density over two variables, hotter toward the peak. */
function bell(): Field {
  return field(11, (x, y) => {
    const p = Math.exp(-((x - 7.5) ** 2 + (y - 7.5) ** 2) / (2 * 2.6 ** 2));
    const color = along(HEAT, p ** 0.8);
    return [-BASE + 0.6 + p * 14, -BASE, color, color];
  });
}

const LEVEL = 2; // the pool at rest
const waterColor = (height: number) => along(DEEP, 0.42 + (height - LEVEL) * 0.3);

/** A pool with rings spreading from the middle. The simulation starts from
    this picture, and it is what reduced motion shows. */
function wave(): Field {
  return field(6, (x, y) => {
    const r = Math.hypot(x - 7.5, y - 7.5);
    const top = LEVEL + 3.4 * Math.cos(r * 1.05) * Math.exp(-r * 0.16);
    return [top, -BASE, waterColor(top), DEEP[1]];
  });
}

/** The Cathedral of Learning: a stepped tower on a lawn with a few trees. */
function tower(): Field {
  const rnd = random(11);
  return field(TALLEST, (x, y) => {
    const ax = Math.abs(x - 7.5);
    const ay = Math.abs(y - 7.5);
    const far = Math.max(ax, ay);
    const near = Math.min(ax, ay);
    const corner = near === far;
    const tree = rnd() < 0.13;
    let h = 0;
    if (far < 1) h = 17;
    else if (far < 2) h = corner ? 14.4 : 15.6;
    else if (far < 3) h = corner ? 9.4 : 12.8;
    else if (far < 4 && near < 2) h = 6.6;
    else if (far < 5) h = corner ? 1.7 : 2.7;
    if (h === 0) return tree ? [-BASE + 1.9, -BASE, TREE, TREE] : [-BASE + 0.6, -BASE, LAWN, GROUND];
    const stone = along(LIMESTONE, h / 17);
    return [-BASE + h, -BASE, stone, stone];
  });
}

/** Pittsburgh: the Roberto Clemente Bridge, from downtown to the North Shore.
    Its cables hang in a parabola, the curve of an evenly loaded deck. */
function bridge(): Field {
  const rnd = random(7);
  const skyline = [3.4, 6.2, 4.4, 8.6, 5.4, 2.6, 0, 0, 0, 0, 7.6, 10.4, 5.6, 8.2, 4.6, 2.8];
  const cable = (x: number) => {
    const span = Math.abs(x - 7.5);
    return span <= 3.5 ? 2.3 + span ** 2 * 0.33 : 6.3 - (span - 3.5) * 1.75;
  };
  return field(11, (x, y) => {
    const near = rnd();
    const pick = rnd();
    let ground: Column = [-1.5, -BASE, mix(WATER, WHITE, near * 0.13), GROUND];
    if (x < 3 || x > 12) ground = [-0.8, -BASE, LAWN, GROUND];
    if (x < 2 && skyline[y] > 0) {
      const tall = skyline[y] * (x === 0 ? 1 : 0.42 + pick * 0.4);
      const glass = DOWNTOWN[Math.floor(near * DOWNTOWN.length)];
      return [tall - 1, -BASE, mix(glass, WHITE, 0.12), glass];
    }
    if (y === 7 || y === 8) return [ground, [1.5, 0.8, ROAD, GOLD[1]]];
    if (y === 6 || y === 9) {
      if (x === 4 || x === 11) return [ground, [7.2, -1.5, GOLD[0], GOLD[1]]];
      if (x > 1 && x < 14) return [ground, [cable(x), cable(x) - 0.85, GOLD[0], GOLD[1]]];
      return ground;
    }
    if (x > 13 && near < 0.3) return [ground, [0.7 + pick * 0.7, -0.8, TREE, TREE]];
    return ground;
  });
}

/** Québec City in winter: the Château Frontenac above the St. Lawrence. Two
    wings meet at the tower, which faces the reader. */
function chateau(): Field {
  const rnd = random(31);
  return field(TALLEST, (x, y) => {
    const near = rnd();
    const pick = rnd();
    const wall = mix(BRICK, WHITE, (x + y) % 2 ? 0.16 : 0); // bays, light and dark
    const roofed = (walls: number, roof: number): Square => [[walls, -BASE, wall, wall], [walls + roof, walls, COPPER[1], COPPER[0]]];
    if (x >= 7 && x <= 10 && y >= 7 && y <= 10) {
      const rim = x === 7 || x === 10 || y === 7 || y === 10;
      const corner = (x === 7 || x === 10) && (y === 7 || y === 10);
      if (corner) return roofed(6.8, 2.6);
      return rim ? roofed(7.4, 1.6) : roofed(9, 5);
    }
    // A wing is three squares deep, with its ridge in the middle.
    const [step, across] = y >= 7 && y <= 9 && x < 7 ? [x, y - 8] : x >= 7 && x <= 9 && y < 7 ? [y, x - 8] : [-1, 0];
    if (step >= 1) {
      const pavilion = step <= 2;
      return roofed(pavilion ? 3.8 : 2.8, across === 0 ? (pavilion ? 2.9 : 2) : 0.8);
    }
    const shore = x + y;
    if (shore >= 25) return [-2.3, -BASE, near < 0.3 ? SNOW : mix(RIVER, ICE, pick), RIVER];
    if (shore >= 23) return [-1.2 - (shore - 23) * 0.5, -BASE, CLIFF, CLIFF];
    if (shore >= 21) return [0.1, -BASE, BOARDWALK, CLIFF];
    if (near < 0.13) return [[0, -BASE, SNOW, CLIFF], [1.4 + pick * 1.1, 0, FIR, FIR]];
    return [0, -BASE, SNOW, CLIFF];
  });
}

/** Paris: the Eiffel Tower on the Champ de Mars. Four legs lean in, meet at
    two platforms, and end in one column. */
function eiffel(): Field {
  const rnd = random(19);
  const GRASS = -BASE + 0.6;
  // [bottom, top] above the grass, by distance from the middle: `far` is the
  // larger of the two, `near` the smaller.
  const piece = (far: number, near: number): [number, number] | null => {
    if (far === 5) return near >= 4 ? [0, 1.5] : null;
    if (far === 4) return near === 4 ? [0, 3.1] : near === 3 ? [1.4, 3.1] : null;
    if (far === 3) return [[3.7, 3.4, 2.6, 1.4][near], near === 3 ? 5.3 : 4.6];
    if (far === 2) return near === 2 ? [3.7, 7.4] : [3.7, 4.6];
    if (far === 1) return near === 1 ? [6.3, 10] : [6.6, 11.8];
    return far === 0 ? [6.6, 16.6] : null;
  };
  return field(TALLEST, (x, y) => {
    const ax = Math.abs(x - 7);
    const ay = Math.abs(y - 7);
    const far = Math.max(ax, ay);
    const tree = rnd() < 0.3;
    const tall = rnd();
    const plain = far <= 5 || ax <= 1;
    const ground: Column = [GRASS, -BASE, plain ? PATH : LAWN, GROUND];
    const iron = piece(far, Math.min(ax, ay));
    if (iron) {
      const color = along(IRON, iron[1] / 15);
      return [ground, [GRASS + iron[1], GRASS + iron[0], mix(color, WHITE, 0.1), color]];
    }
    return !plain && far > 5 && tree ? [ground, [GRASS + 1 + tall * 0.8, GRASS, TREE, TREE]] : ground;
  });
}

function build(shape: Shape, seed: number): Field {
  switch (shape) {
    case "terrain": return terrain(seed);
    case "clusters": return clusters();
    case "bell": return bell();
    case "wave": return wave();
    case "tower": return tower();
    case "bridge": return bridge();
    case "chateau": return chateau();
    case "eiffel": return eiffel();
  }
}

/** The same shape after the view has made `turns` quarter turns, so its
    front still faces the reader. */
function facing(source: Field, turns: number): Field {
  let { data } = source;
  for (let k = 0; k < ((turns % 4) + 4) % 4; k++) {
    const turned = new Float32Array(data.length);
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        for (const layer of [0, UPPER]) {
          const from = layer + (x * N + (N - 1 - y)) * FIELDS;
          turned.set(data.subarray(from, from + FIELDS), layer + (y * N + x) * FIELDS);
        }
      }
    data = turned;
  }
  return { data, peak: source.peak };
}

/* ── Light ── the same colors in both themes, lit for each background. */
const LIGHT = {
  dark: { wash: 0, left: 0.52, right: 0.27, line: "rgba(6, 18, 22, .32)" },
  light: { wash: 0.16, left: 0.34, right: 0.13, line: "rgba(5, 45, 54, .26)" },
};

/* ── Water ── the 2D wave equation on the same 16 by 16 grid. */
const SPEED = 6.5; // columns a wave crosses in a second
const DRAG = 0.6; // how quickly the water calms down
const STEP = 1 / 120;
const STONES = 5; // dropped by themselves before the pool is left alone
const STONE_EVERY = 1900;

class Pool {
  height = new Float32Array(COUNT);
  speed = new Float32Array(COUNT);
  private owed = 0;

  /** Take over from the picture the blocks are standing in. */
  start(data: Float32Array) {
    for (let i = 0; i < COUNT; i++) this.height[i] = data[i * FIELDS + TOP] - LEVEL;
    this.speed.fill(0);
    this.owed = 0;
  }

  drop(x: number, y: number, depth = 4) {
    for (let i = 0; i < COUNT; i++) this.height[i] -= depth * Math.exp(-((i % N - x) ** 2 + (Math.floor(i / N) - y) ** 2) / 2.4);
  }

  /** Advance by `ms`. Returns false once the water is still. */
  run(ms: number): boolean {
    const { height: h, speed: v } = this;
    for (this.owed += ms / 1000; this.owed >= STEP; this.owed -= STEP) {
      let mean = 0;
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++) {
          const i = y * N + x;
          // The walls reflect: a missing neighbor counts as this column.
          const around =
            h[x > 0 ? i - 1 : i] + h[x < N - 1 ? i + 1 : i] + h[y > 0 ? i - N : i] + h[y < N - 1 ? i + N : i] - 4 * h[i];
          v[i] += (around * SPEED * SPEED - v[i] * DRAG) * STEP;
          mean += h[i] / COUNT;
        }
      // Stones push water down; it comes back up everywhere.
      for (let i = 0; i < COUNT; i++) h[i] += v[i] * STEP - mean * 0.03;
    }
    let most = 0;
    for (let i = 0; i < COUNT; i++) most = Math.max(most, Math.abs(h[i]), Math.abs(v[i]) / SPEED);
    if (most > 0.03) return true;
    h.fill(0);
    v.fill(0);
    return false;
  }
}

const easeOut = (t: number) => 1 - (1 - t) ** 4;

type Engine = { show: (shape: Shape, seed: number, turn: number) => void; stone: () => void };

export function VoxelStage({ shape, seed, turn, stones, label }: {
  shape: Shape;
  /** A different seed gives a different terrain. */
  seed: number;
  /** Which way to spin when the shape changes: 1 or -1. */
  turn: number;
  /** Counts up by one for every stone to drop in the pool. */
  stones: number;
  label: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const wanted = useRef({ shape, seed, turn });

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let target = build(wanted.current.shape, wanted.current.seed);
    // Starts as flat water; the first shape rises out of it.
    const now = field(target.peak, () => [0, -BASE, WATER, GROUND]);
    let from: Field = { data: now.data.slice(), peak: now.peak };
    let morphing = false;
    let start = 0;

    let turns = 0; // quarter turns from the home angle
    let yawGoal = HOME;
    let yaw = HOME + (reduced.matches ? 0 : 0.9);
    let spin = 0; // radians per second
    let drag: { id: number; x: number; time: number; moved: boolean } | null = null;
    let dragged = false; // swallow the click that ends a drag

    const lift = new Float32Array(COUNT);
    let pointer: { x: number; y: number } | null = null;
    let ripple: { x: number; y: number; time: number } | null = null;

    // The pool runs only once every block of "wave" is in place.
    let wet = wanted.current.shape === "wave";
    const pool = new Pool();
    let running = false;
    let stonesLeft = 0;
    let nextStone = 0;
    const chance = random(23);

    let frame = 0;
    let last = 0;
    let visible = false;
    let begun = false;
    let width = 0;
    let height = 0;
    let size = 0; // side of a voxel in px

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      width = el.clientWidth;
      height = el.clientHeight;
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Fit the tallest shape at its widest angle, whichever side runs out first.
      const across = (N + 0.5) * Math.SQRT2;
      const tall = (N * Math.SQRT2) / 2 + (TALLEST + BASE + 1.2) * RISE;
      size = Math.min(width / across, height / tall);
    };
    const centerY = () => {
      const deep = (N * Math.SQRT2 * size) / 2;
      const tall = (now.peak + BASE) * RISE * size;
      return (height - deep - tall) / 2 + now.peak * RISE * size + deep / 2;
    };

    /** Screen position of a column's center at ground level. */
    const place = (x: number, y: number, cos: number, sin: number, oy: number) => {
      const dx = x - (N - 1) / 2;
      const dy = y - (N - 1) / 2;
      return [width / 2 + (dx * cos - dy * sin) * size, oy + ((dx * sin + dy * cos) * size) / 2];
    };

    const draw = (time: number) => {
      const light = LIGHT[document.documentElement.dataset.theme === "light" ? "light" : "dark"];
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 0.75;
      ctx.lineJoin = "round";
      ctx.strokeStyle = light.line;

      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      const oy = centerY();
      const unit = RISE * size;
      // Half-steps along the grid's two axes, on screen.
      const ax = (cos * size) / 2;
      const ay = (sin * size) / 4;
      const bx = (-sin * size) / 2;
      const by = (cos * size) / 4;
      const corners = [[-ax - bx, -ay - by], [ax - bx, ay - by], [ax + bx, ay + by], [-ax + bx, -ay + by]];
      // Of a column's four sides, the two turned toward the reader. Each is
      // lit by how far it faces right.
      const faces = [
        { dx: 1, dy: 0, near: sin, right: cos, a: 1, b: 2 },
        { dx: 0, dy: 1, near: cos, right: -sin, a: 3, b: 2 },
        { dx: -1, dy: 0, near: -sin, right: -cos, a: 0, b: 3 },
        { dx: 0, dy: -1, near: -cos, right: sin, a: 0, b: 1 },
      ]
        .filter((face) => face.near > 0.01)
        .map((face) => {
          const lit = Math.max(0, Math.min(1, 0.5 + (face.right / Math.SQRT1_2) * 0.5));
          return { ...face, dark: light.left + (light.right - light.left) * lit };
        });

      const ring = (x: number, y: number) => {
        if (!ripple) return 0;
        const t = (time - ripple.time) / 1000;
        const off = Math.hypot(x - ripple.x, y - ripple.y) - t * 15;
        return 1.5 * Math.exp(-(off * off) / 3) * Math.exp(-t * 1.5);
      };
      const d = now.data;
      const rise = (i: number) => (running ? 0 : lift[i]); // water moves by itself
      const colorAt = (at: number): Rgb => mix([d[at], d[at + 1], d[at + 2]], WHITE, light.wash);
      const topAt = (x: number, y: number, layer = 0) => {
        const i = y * N + x;
        return d[layer + i * FIELDS + TOP] + rise(i) + ring(x, y);
      };
      // A floating piece moves as a whole; a grounded column stretches.
      const bottomAt = (x: number, y: number, layer = 0) => {
        const i = y * N + x;
        const low = d[layer + i * FIELDS + BOTTOM];
        return low + (rise(i) + ring(x, y)) * Math.max(0, Math.min(1, low + BASE));
      };

      const column = (x: number, y: number, layer: number) => {
        const at = layer + (y * N + x) * FIELDS;
        if (d[at + TOP] - d[at + BOTTOM] < 0.02) return;
        const top = topAt(x, y, layer);
        const bottom = bottomAt(x, y, layer);
        const [cx, ground] = place(x, y, cos, sin, oy);
        const surface = colorAt(at + SURFACE);
        const side = colorAt(at + SIDE);
        // One voxel of surface color over plain ground.
        const capped = Math.abs(surface[0] - side[0]) + Math.abs(surface[1] - side[1]) + Math.abs(surface[2] - side[2]) > 30;

        for (const face of faces) {
          const nx = x + face.dx;
          const ny = y + face.dy;
          let low = bottom;
          if (nx >= 0 && ny >= 0 && nx < N && ny < N && bottomAt(nx, ny, layer) <= bottom + 0.01) low = Math.max(bottom, topAt(nx, ny, layer));
          if (top - low < 0.01) continue;
          const [x1, y1] = corners[face.a];
          const [x2, y2] = corners[face.b];
          const slab = (high: number, base: number, color: string) => {
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.moveTo(cx + x1, ground + y1 - high * unit);
            ctx.lineTo(cx + x2, ground + y2 - high * unit);
            ctx.lineTo(cx + x2, ground + y2 - base * unit);
            ctx.lineTo(cx + x1, ground + y1 - base * unit);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
          };
          slab(top, low, css(mix(side, SHADOW, face.dark)));
          if (capped) slab(top, Math.max(low, top - 1), css(mix(surface, SHADOW, face.dark)));
          if (Math.abs(x2 - x1) < 1.5) continue;
          ctx.beginPath();
          for (let h = top - 1; h > low + 0.05; h--) {
            ctx.moveTo(cx + x1, ground + y1 - h * unit);
            ctx.lineTo(cx + x2, ground + y2 - h * unit);
          }
          ctx.stroke();
        }

        ctx.fillStyle = css(surface);
        ctx.beginPath();
        corners.forEach(([px, py], k) => (k ? ctx.lineTo : ctx.moveTo).call(ctx, cx + px, ground + py - top * unit));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      };

      // Back to front, whichever corner is at the back now.
      for (let row = 0; row < N; row++) {
        const y = cos >= 0 ? row : N - 1 - row;
        for (let col = 0; col < N; col++) {
          const x = sin >= 0 ? col : N - 1 - col;
          column(x, y, 0);
          column(x, y, UPPER);
        }
      }
    };

    /** Set the blocks to the water's height and color. */
    const pour = () => {
      for (let i = 0; i < COUNT; i++) {
        const top = Math.max(-BASE + 0.4, LEVEL + pool.height[i]);
        now.data[i * FIELDS + TOP] = top;
        now.data.set(waterColor(top), i * FIELDS + SURFACE);
        now.data[UPPER + i * FIELDS + TOP] = top;
        now.data[UPPER + i * FIELDS + BOTTOM] = top;
      }
    };

    const tick = (time: number) => {
      frame = 0;
      const dt = Math.min(48, time - last || 16);
      last = time;
      let busy = false;

      if (morphing) {
        const t = time - start;
        const mid = (N - 1) / 2;
        for (let i = 0; i < COUNT; i++) {
          const away = Math.hypot((i % N) - mid, Math.floor(i / N) - mid) / Math.hypot(mid, mid);
          const p = easeOut(Math.max(0, Math.min(1, (t - away * SPREAD_MS) / MORPH_MS)));
          for (const layer of [0, UPPER])
            for (let k = layer + i * FIELDS; k < layer + (i + 1) * FIELDS; k++) now.data[k] = from.data[k] + (target.data[k] - from.data[k]) * p;
        }
        now.peak = from.peak + (target.peak - from.peak) * easeOut(Math.min(1, t / (MORPH_MS + SPREAD_MS)));
        if (t >= MORPH_MS + SPREAD_MS) {
          morphing = false;
          if (wet) {
            pool.start(now.data);
            running = true;
            stonesLeft = STONES;
            nextStone = time + STONE_EVERY;
          }
        } else busy = true;
      }

      if (running) {
        if (stonesLeft > 0 && time > nextStone) {
          pool.drop(2 + chance() * (N - 5), 2 + chance() * (N - 5));
          stonesLeft--;
          nextStone = time + STONE_EVERY;
        }
        if (pool.run(dt) || stonesLeft > 0) busy = true;
        pour();
      }

      // A critically damped spring, so turns start and stop softly.
      if (!drag?.moved) {
        const s = dt / 1000;
        spin += ((yawGoal - yaw) * 34 - spin * 11.6) * s;
        yaw += spin * s;
        if (Math.abs(yawGoal - yaw) + Math.abs(spin) > 0.002) busy = true;
        else {
          yaw = yawGoal;
          spin = 0;
        }
      }

      if (ripple) {
        if (time - ripple.time > 2200) ripple = null;
        else busy = true;
      }

      const pull = 1 - Math.exp(-dt / 90); // same feel at 60 and 144 Hz
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      const oy = centerY();
      for (let i = 0; i < COUNT; i++) {
        let goal = 0;
        if (pointer && !drag?.moved) {
          const [px, py] = place(i % N, Math.floor(i / N), cos, sin, oy);
          const dx = (px - pointer.x) / size;
          const dy = ((py - now.data[UPPER + i * FIELDS + TOP] * RISE * size - pointer.y) * 2) / size;
          goal = 1.5 * Math.exp(-(dx * dx + dy * dy) / 7);
        }
        const step = goal - lift[i];
        if (Math.abs(step) > 0.004) {
          lift[i] += step * pull;
          if (running) pool.speed[i] += step * pull * 2.6; // the cursor leaves a wake
          busy = true;
        } else lift[i] = goal;
      }

      draw(time);
      if (busy && visible) frame = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!frame && visible) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };

    const morph = () => {
      if (reduced.matches) {
        now.data.set(target.data);
        now.peak = target.peak;
        yaw = yawGoal;
        draw(performance.now());
        return;
      }
      from = { data: now.data.slice(), peak: now.peak };
      start = performance.now();
      morphing = true;
      wake();
    };

    engine.current = {
      show: (next, nextSeed, way) => {
        turns = Math.round((yawGoal - HOME) / QUARTER) + way;
        yawGoal = HOME + turns * QUARTER;
        target = facing(build(next, nextSeed), turns);
        wet = next === "wave";
        running = false;
        if (begun) morph();
      },
      stone: () => {
        const x = 3 + chance() * (N - 7);
        const y = 3 + chance() * (N - 7);
        if (running) {
          pool.drop(x, y, 5);
          wake();
        } else if (wet && reduced.matches) {
          // Reduced motion: show where the rings get to, as a still.
          pool.start(now.data);
          pool.drop(x, y, 5);
          pool.run(320);
          pour();
          draw(performance.now());
        }
      },
    };

    const local = (event: PointerEvent | MouseEvent) => {
      const box = el.getBoundingClientRect();
      return { x: event.clientX - box.left, y: event.clientY - box.top };
    };
    const onDown = (event: PointerEvent) => {
      if (event.button !== 0 || reduced.matches) return;
      drag = { id: event.pointerId, x: event.clientX, time: event.timeStamp, moved: false };
      dragged = false;
    };
    const onMove = (event: PointerEvent) => {
      if (reduced.matches) return;
      if (drag && drag.id === event.pointerId) {
        const dx = event.clientX - drag.x;
        if (!drag.moved && Math.abs(dx) < 5) return;
        if (!drag.moved) {
          drag.moved = true;
          dragged = true;
          el.setPointerCapture(event.pointerId);
          el.dataset.dragging = "true";
        }
        const step = -dx * 0.0085;
        yaw += step;
        yawGoal = yaw;
        spin = spin * 0.6 + (step / Math.max(8, event.timeStamp - drag.time)) * 400;
        drag.x = event.clientX;
        drag.time = event.timeStamp;
      }
      if (event.pointerType !== "touch") pointer = local(event);
      wake();
    };
    const onUp = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return;
      if (drag.moved) {
        // Coast a little, unless the hand had already stopped.
        if (event.timeStamp - drag.time > 80) spin = 0;
        spin = Math.max(-7, Math.min(7, spin));
        yawGoal = yaw + spin * 0.22;
      }
      drag = null;
      delete el.dataset.dragging;
      wake();
    };
    const onLeave = () => {
      pointer = null;
      wake();
    };
    const onClick = (event: MouseEvent) => {
      if (dragged || reduced.matches) return;
      const at = local(event);
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      const oy = centerY();
      let best = Infinity;
      let hit = 0;
      for (let i = 0; i < COUNT; i++) {
        const [px, py] = place(i % N, Math.floor(i / N), cos, sin, oy);
        const far = Math.hypot(px - at.x, (py - now.data[UPPER + i * FIELDS + TOP] * RISE * size - at.y) * 2);
        if (far < best) {
          best = far;
          hit = i;
        }
      }
      if (running) pool.drop(hit % N, Math.floor(hit / N), 5);
      else ripple = { x: hit % N, y: Math.floor(hit / N), time: performance.now() };
      wake();
    };

    resize();
    const sizes = new ResizeObserver(() => {
      resize();
      draw(performance.now());
    });
    sizes.observe(el);
    const themes = new MutationObserver(() => draw(performance.now()));
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !begun) {
        begun = true;
        morph();
      } else if (visible) wake();
    });
    views.observe(el);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("pointerleave", onLeave);
    el.addEventListener("click", onClick);

    return () => {
      engine.current = null;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      themes.disconnect();
      views.disconnect();
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("pointerleave", onLeave);
      el.removeEventListener("click", onClick);
    };
  }, []);

  useEffect(() => {
    const before = wanted.current;
    if (before.shape === shape && before.seed === seed) return;
    // A new world is the same project, so the view stays where it is.
    engine.current?.show(shape, seed, before.shape === shape ? 0 : turn);
    wanted.current = { shape, seed, turn };
  }, [shape, seed, turn]);

  useEffect(() => {
    if (stones > 0) engine.current?.stone();
  }, [stones]);

  return <canvas ref={canvas} role="img" aria-label={label} />;
}
