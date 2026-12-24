"use client";

import { useEffect, useRef } from "react";
import { random } from "./random";
import { css, mix, rgb, SHADOW, WHITE, type Rgb } from "./voxel-color";

/* A 4, a ghost and a 4, in the same cubes as the hero. The ghost comes
   together when the page opens, looks both ways for the missing page, then
   watches the cursor. Poke it and it falls to pieces for a second. Frames are
   requested only while something moves. */

const clamp = (v: number, most = 1) => Math.max(-most, Math.min(most, v));

type Point = [x: number, y: number, z: number]; // y points down, z at the reader
type Part = "body" | "eye" | "glint" | "mouth" | "digit";
/** `open` lists the sides with no neighbor, as indexes into SIDES. */
type Cell = { at: Point; part: Part; open: number[]; away: Point; late: number };

/* Each side: the way it faces, and its four corners. */
const SIDES = ([[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]] as Point[]).map((normal) => {
  const axis = normal.findIndex(Boolean);
  const corners = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]].map(([u, v]) => {
    const corner: Point = [0, 0, 0];
    corner[axis] = normal[axis] / 2;
    corner[(axis + 1) % 3] = u;
    corner[(axis + 2) % 3] = v;
    return corner;
  });
  return { normal, corners };
});

/** The cubes on the surface of a shape. The ones inside are never seen. */
function solid([wide, tall, deep]: Point, filled: (x: number, y: number, z: number) => Part | null): Cell[] {
  const chance = random(4);
  const has = (x: number, y: number, z: number) => x >= 0 && y >= 0 && z >= 0 && x < wide && y < tall && z < deep && filled(x, y, z) !== null;
  const cells: Cell[] = [];
  for (let y = 0; y < tall; y++)
    for (let z = 0; z < deep; z++)
      for (let x = 0; x < wide; x++) {
        const part = filled(x, y, z);
        if (!part) continue;
        const open = SIDES.flatMap(({ normal: [a, b, c] }, i) => (has(x + a, y + b, z + c) ? [] : [i]));
        if (!open.length) continue;
        const at: Point = [x - (wide - 1) / 2, y - (tall - 1) / 2, z - (deep - 1) / 2];
        // Mostly sideways, so no cube leaves through the top or the bottom.
        const [across, along, toward] = [chance(), chance() - 0.5, chance() - 0.5];
        const away: Point = [clamp(at[0] * (1.7 + across * 1.6) + along * 5, 17) - at[0], Math.max(-5.2, clamp(at[1] + toward * 9, 6.4)) - at[1], toward * 5];
        cells.push({ at, part, open, away, late: 1 - y / tall });
      }
  return cells;
}

/* ── The ghost ── a dome on a cylinder with a wavy hem. */
const [ROUND, HIGH] = [12, 14];
const EYES = [2, 3, 8, 9];
const ghost = solid([ROUND, HIGH, ROUND], (x, y, z) => {
  const [dx, dz] = [x - (ROUND - 1) / 2, z - (ROUND - 1) / 2];
  const inside = (depth: number) => Math.hypot(dx, depth) < (y < 5 ? 6.1 * Math.sqrt(1 - ((5.5 - y) / 6.1) ** 2) : 6.1);
  if (!inside(dz)) return null;
  const wave = Math.cos(Math.atan2(dz, dx) * 6);
  if ((y === HIGH - 1 && wave < 0.25) || (y === HIGH - 2 && wave < -0.45)) return null;
  if (dz > 0 && !inside(dz + 1)) {
    if (EYES.includes(x) && y >= 5 && y <= 7) return y === 5 && (x === 3 || x === 9) ? "glint" : "eye";
    if ((x === 5 || x === 6) && (y === 9 || y === 10)) return "mouth";
  }
  return "body";
});

/* ── The fours ── */
const four = solid([9, 13, 3], (x, y) => (x >= 6 || (x < 3 && y < 9) || (y >= 6 && y < 9) ? "digit" : null));

const GAP = 2;
const SPAN = 9 * 2 + ROUND + GAP * 2;
const LOOK = { yaw: 0.8, pitch: 0.34 };
const TILT = 0.2; // the view is from a little above
/* Before the cursor has moved: left, right, then back to the reader. */
const GLANCES = [[1150, -0.72], [1900, 0.72], [2750, 0]] as const;

/* Falling apart and coming back, in ms. */
const APART = 240;
const REST = 420;
const RETURN = 620;
const STAGGER = 380; // the hem is back first, the top of the head last
const POKE_MS = REST + RETURN + STAGGER;

const COLORS: Record<"dark" | "light", Record<Part, Rgb>> = {
  dark: { body: rgb("#4cd7e8"), eye: rgb("#06232a"), glint: WHITE, mouth: rgb("#06232a"), digit: rgb("#e6eeee") },
  light: { body: rgb("#35bccd"), eye: rgb("#06232a"), glint: WHITE, mouth: rgb("#06232a"), digit: rgb("#3b5a62") },
};
const LINES = { dark: "rgba(6, 18, 22, .3)", light: "rgba(4, 32, 40, .28)" };
const SUN: Point = [-0.36, -0.55, 0.75];

const easeOut = (t: number) => 1 - (1 - t) ** 3;
const easeInOut = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

type Engine = { poke: () => void; repaint: () => void };

export function Ghost({ pokes, boo, onPoke, label }: {
  /** Counts up by one for every poke. */
  pokes: number;
  /** Mouth open. */
  boo: boolean;
  onPoke: () => void;
  label: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const props = useRef({ boo, onPoke });

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0;
    let height = 0;
    let size = 0; // side of a cube in px
    let yaw = 0;
    let pitch = 0;
    let goal = { yaw: 0, pitch: 0 };
    let watching = false; // the cursor has moved
    let opened = 0; // when the ghost started to come together
    let poked = -Infinity;
    let frame = 0;
    let last = 0;
    let visible = false;

    const middle = () => height / 2;

    const paint = (cells: Cell[], cx: number, cy: number, turn: number, tilt: number, time: number | null) => {
      const theme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
      const [cos, sin, up, down] = [Math.cos(turn), Math.sin(turn), Math.cos(tilt), Math.sin(tilt)];
      // Where one step along each axis of the shape lands: right, down, nearer.
      const axes: Point[] = [[cos, -sin * down, -sin * up], [0, up, -down], [sin, cos * down, cos * up]];
      const onto = ([x, y, z]: Point, k: number) => x * axes[0][k] + y * axes[1][k] + z * axes[2][k];
      const sides = SIDES.map(({ normal, corners }) => {
        const lit = SUN[0] * onto(normal, 0) + SUN[1] * onto(normal, 1) + SUN[2] * onto(normal, 2);
        return {
          seen: onto(normal, 2) > 0.001,
          dark: Math.max(0.02, Math.min(0.55, 0.5 - 0.62 * lit)),
          corners: corners.map((corner) => [onto(corner, 0) * size, onto(corner, 1) * size]),
          colors: {} as Record<string, string>,
        };
      });
      const open = props.current.boo;
      ctx.strokeStyle = LINES[theme];
      ctx.lineWidth = 0.75;
      ctx.lineJoin = "round";

      const placed = cells.map((cell) => {
        let apart = 0;
        if (time !== null) {
          const back = (time - REST - cell.late * STAGGER) / RETURN;
          apart = back > 0 ? 1 - easeInOut(Math.min(1, back)) : easeOut(Math.max(0, Math.min(1, time / APART)));
        }
        const at = cell.at.map((v, i) => v + cell.away[i] * apart) as Point;
        return { cell, apart, x: cx + onto(at, 0) * size, y: cy + onto(at, 1) * size, near: onto(at, 2) };
      });
      placed.sort((a, b) => a.near - b.near);
      for (const { cell, apart, x, y, near } of placed) {
        const part = cell.part === "mouth" && !open ? "body" : cell.part;
        // A cube on its own shows every side; in place, only the open ones.
        // Further back is a little darker, which is what makes it look round.
        const depth = part === "body" ? Math.round(Math.max(0, Math.min(1, (6 - near) / 9)) * 8) : 0;
        const shown = apart > 0.001 ? sides : cell.open.map((i) => sides[i]);
        for (const side of shown) {
          if (!side.seen) continue;
          ctx.fillStyle = side.colors[part + depth] ??= css(mix(COLORS[theme][part], SHADOW, part === "glint" ? 0 : Math.min(0.62, side.dark + depth * 0.035)));
          ctx.beginPath();
          side.corners.forEach(([px, py], i) => (i ? ctx.lineTo(x + px, y + py) : ctx.moveTo(x + px, y + py)));
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      }
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const aside = ((SPAN - 9) / 2) * size;
      // The fours turn a little too, like people making room.
      paint(four, width / 2 - aside, middle(), 0.42 + yaw * 0.16, TILT + pitch * 0.2, null);
      paint(four, width / 2 + aside, middle(), -0.42 + yaw * 0.16, TILT + pitch * 0.2, null);
      const pieces = time - poked < POKE_MS ? time - poked : null;
      ctx.globalAlpha = Math.max(0, Math.min(1, (time - opened) / 300));
      paint(ghost, width / 2, middle() - size * 0.6, yaw, TILT + pitch, pieces);
      ctx.globalAlpha = 1;
    };

    const tick = (time: number) => {
      frame = 0;
      const dt = Math.min(48, time - last || 16);
      last = time;
      let busy = time - poked < POKE_MS || time - opened < 300;
      if (!watching) {
        const since = time - opened;
        for (const [when, where] of GLANCES) if (since > when) goal = { yaw: where, pitch: 0 };
        if (since < GLANCES[GLANCES.length - 1][0] + 60) busy = true;
      }
      const pace = 1 - Math.exp(-dt / 120);
      yaw += (goal.yaw - yaw) * pace;
      pitch += (goal.pitch - pitch) * pace;
      if (Math.abs(goal.yaw - yaw) + Math.abs(goal.pitch - pitch) > 0.002) busy = true;
      draw(time);
      if (busy && visible) frame = requestAnimationFrame(tick);
    };
    const wake = () => {
      if (frame || !visible) return;
      last = performance.now();
      if (reduced.matches) draw(last);
      else frame = requestAnimationFrame(tick);
    };

    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      width = el.clientWidth;
      height = el.clientHeight;
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      size = Math.min(width / (SPAN + 2), height / (HIGH + 3.4));
      if (opened) draw(performance.now());
    };

    const over = (event: PointerEvent | MouseEvent) => {
      const box = el.getBoundingClientRect();
      const [x, y] = [event.clientX - box.left - width / 2, event.clientY - box.top - middle()];
      return Math.abs(x) < size * 6.2 && Math.abs(y) < size * 7.8;
    };
    const look = (event: PointerEvent) => {
      el.toggleAttribute("data-over", event.target === el && over(event));
      if (reduced.matches) return;
      const box = el.getBoundingClientRect();
      watching = true;
      goal = {
        yaw: clamp((event.clientX - box.left - width / 2) / (innerWidth * 0.36)) * LOOK.yaw,
        pitch: clamp((event.clientY - box.top - middle()) / (innerHeight * 0.5)) * LOOK.pitch,
      };
      wake();
    };
    const lookBack = () => {
      goal = { yaw: 0, pitch: 0 };
      wake();
    };
    const click = (event: MouseEvent) => {
      if (over(event)) props.current.onPoke();
    };

    engine.current = {
      poke: () => {
        if (!reduced.matches) poked = performance.now();
        wake();
      },
      repaint: wake,
    };

    const sizes = new ResizeObserver(resize);
    sizes.observe(el);
    const themes = new MutationObserver(wake);
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !opened) {
        // It opens in pieces and comes together.
        opened = reduced.matches ? -Infinity : performance.now();
        if (!reduced.matches) poked = opened - APART;
      }
      wake();
    });
    views.observe(el);
    addEventListener("pointermove", look, { passive: true });
    addEventListener("pointerdown", look, { passive: true });
    document.documentElement.addEventListener("pointerleave", lookBack);
    el.addEventListener("click", click);
    return () => {
      cancelAnimationFrame(frame);
      engine.current = null;
      sizes.disconnect();
      themes.disconnect();
      views.disconnect();
      removeEventListener("pointermove", look);
      removeEventListener("pointerdown", look);
      document.documentElement.removeEventListener("pointerleave", lookBack);
      el.removeEventListener("click", click);
    };
  }, []);

  useEffect(() => {
    props.current = { boo, onPoke };
    engine.current?.repaint();
  }, [boo, onPoke]);
  useEffect(() => {
    if (pokes) engine.current?.poke();
  }, [pokes]);

  return <canvas ref={canvas} role="img" aria-label={label} />;
}
