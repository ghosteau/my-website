"use client";

import { useEffect, useRef } from "react";
import { drawings, HEIGHT, WIDTH, type CourseId, type Ink } from "./course-drawings";

const TOKENS: Record<keyof Ink, string> = {
  ink: "--ink", body: "--body", muted: "--muted", subtle: "--subtle", line: "--line", strong: "--line-strong", canvas: "--canvas",
  accent: "--accent", green: "--green", violet: "--violet", ember: "--ember", blue: "--blue", gold: "--gold", rose: "--rose",
};

/** Plays a course's drawing once when it is chosen (or `run` counts up) and
 *  leaves the finished picture. No frames are requested while it rests. */
export function CourseCanvas({ course, run }: { course: CourseId; run: number }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const { ms, draw } = drawings[course];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = still ? 1 : 0;
    let frame = 0;
    let last = 0;
    let visible = false;
    let ink: Ink;

    const paint = () => {
      const scale = el.width / WIDTH;
      g.setTransform(scale, 0, 0, scale, 0, 0);
      g.clearRect(0, 0, WIDTH, HEIGHT);
      g.globalAlpha = 1;
      g.lineCap = "round";
      draw(g, ink, t);
      g.globalAlpha = 1;
    };
    const step = (now: number) => {
      t = Math.min(1, t + Math.min(50, now - last) / ms);
      last = now;
      paint();
      frame = t < 1 && visible ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      if (frame || !visible || t >= 1) return;
      last = performance.now();
      frame = requestAnimationFrame(step);
    };
    const colors = () => {
      const style = getComputedStyle(el);
      ink = Object.fromEntries(Object.entries(TOKENS).map(([key, token]) => [key, style.getPropertyValue(token).trim()])) as Ink;
      paint();
    };
    const resize = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round((el.clientWidth * dpr * HEIGHT) / WIDTH);
      colors();
    };

    resize();
    const sizes = new ResizeObserver(resize);
    sizes.observe(el);
    const themes = new MutationObserver(colors);
    themes.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const views = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      wake();
    }, { threshold: 0.35 });
    views.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      themes.disconnect();
      views.disconnect();
    };
  }, [course, run]);

  return <canvas ref={canvas} aria-hidden="true" />;
}
