"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { projects } from "../content";
import { Arrow } from "./arrow";
import { ChunkDiagram } from "./chunk-diagram";
import { Cube } from "./cube";
import { Disclosure } from "./disclosure";
import type { Lang } from "./lang";
import { DensityPlot, PointCloud, RoomSchedule, Trajectories } from "./project-visuals";

/* Projects as plain rows. On a mouse, a drawing of the project follows the
   cursor just below the row being read; opening a row docks the same drawing
   next to the full description. Structure adapted from "Project Index" by
   ssychui (https://21st.dev/@ssychui/components/project-index), rebuilt on
   this site's disclosure and without an animation library. */

type Visual = (lang: Lang) => ReactNode;
/* `id` is the row's address; the names in hero.tsx link to it. */
const entries: { id: string; name: string; year: string; accent: string; visual: Visual }[] = [
  { id: "steve", name: "STEVE", year: "2025", accent: "green", visual: (lang) => <ChunkDiagram lang={lang} /> },
  { id: "embeddings-visualizer", name: "Embeddings Visualizer", year: "2025", accent: "violet", visual: () => <PointCloud /> },
  { id: "probforge", name: "probforge", year: "2025", accent: "ember", visual: () => <DensityPlot /> },
  { id: "physicsforge", name: "physicsforge", year: "2026", accent: "blue", visual: () => <Trajectories /> },
  { id: "pittapi", name: "PittAPI", year: "2024", accent: "gold", visual: () => <RoomSchedule /> },
];

const copy = {
  en: { source: "Source" },
  fr: { source: "Code source" },
};

const CARD = 264; // preview width in px; matches .index-preview

export function ProjectIndex({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const list = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const at = useRef({ x: 0, y: 0 });
  const goal = useRef({ x: 0, y: 0 });
  const frame = useRef(0);
  const last = useRef(0);
  const [active, setActive] = useState<number | null>(null);
  // The last row shown, kept so the card can fade out with its drawing.
  const [shown, setShown] = useState<number | null>(null);

  const follow = useCallback(function step(time: number) {
    const dt = Math.min(48, time - last.current); // same pace at 60 and 144 Hz
    last.current = time;
    const dx = goal.current.x - at.current.x;
    const dy = goal.current.y - at.current.y;
    const ease = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 1 - Math.exp(-dt / 95);
    at.current.x += dx * ease;
    at.current.y += dy * ease;
    if (card.current) card.current.style.transform = `translate3d(${at.current.x}px, ${at.current.y}px, 0)`;
    frame.current = Math.abs(dx) + Math.abs(dy) > 0.3 ? requestAnimationFrame(step) : 0;
  }, []);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  // Arriving at a row's address opens it.
  useEffect(() => {
    const open = () => document.getElementById(location.hash.slice(1))?.querySelector<HTMLElement>('.index-row[aria-expanded="false"]')?.click();
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  const onMove = (event: ReactPointerEvent) => {
    if (event.pointerType !== "mouse" || !list.current) return;
    // Only over a closed row's own line: an open one already shows its drawing.
    const trigger = (event.target as Element).closest(".index-row");
    const row = trigger?.closest<HTMLElement>("[data-row]");
    const open = trigger?.getAttribute("aria-expanded") === "true";
    const next = row && !open ? Number(row.dataset.row) : null;

    const box = list.current.getBoundingClientRect();
    goal.current = {
      x: Math.max(0, Math.min(event.clientX - box.left + 20, box.width - CARD)),
      y: event.clientY - box.top + 30,
    };
    // Arriving from outside: appear at the cursor instead of flying in.
    if (active === null && next !== null) at.current = { ...goal.current };
    if (!frame.current) {
      last.current = performance.now();
      frame.current = requestAnimationFrame(follow);
    }
    if (next !== active) setActive(next);
    if (next !== null) setShown(next);
  };

  return (
    <div ref={list} className="index" data-hovering={active !== null} onPointerMove={onMove} onPointerLeave={() => setActive(null)} onClick={() => setActive(null)}>
      {entries.map((entry, i) => {
        const project = projects.find((p) => p.name === entry.name)!;
        return (
          <div key={entry.name} id={entry.id} data-row={i} data-accent={entry.accent} data-active={active === i} className="reveal">
            <Disclosure
              heading
              className="index-entry"
              triggerClassName="index-row"
              defaultOpen={i === 0}
              summary={
                <>
                  <span className="index-name"><Cube />{project.name}</span>
                  <span className="index-summary"><span className="sr-only">: </span>{project.summary[lang]}</span>
                  <span className="index-year"><span className="sr-only">, </span>{entry.year}</span>
                </>
              }
            >
              <div className="index-detail">
                <div>
                  <p>{project[lang]}</p>
                  <p className="tech">{project.tech}</p>
                  <div className="links">
                    <a href={project.href} target="_blank" rel="noopener noreferrer">{c.source} <Arrow /></a>
                    {project.links?.map((link) => (
                      <a key={link.href} href={link.href} target="_blank" rel="noopener noreferrer">{link.label[lang]} <Arrow /></a>
                    ))}
                  </div>
                </div>
                <div className="index-visual">{entry.visual(lang)}</div>
              </div>
            </Disclosure>
          </div>
        );
      })}

      <div ref={card} className="index-preview" data-on={active !== null} aria-hidden="true">
        <div className="index-preview-card" data-accent={shown !== null ? entries[shown].accent : undefined}>
          {/* Mounted per row, so each drawing plays its short entrance. */}
          {shown !== null && <div key={shown} className="index-preview-visual">{entries[shown].visual(lang)}</div>}
        </div>
      </div>
    </div>
  );
}
