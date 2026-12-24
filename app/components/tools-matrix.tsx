"use client";

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { otherTools, toolMatrix, toolPlaces } from "../content";
import { Cube } from "./cube";
import type { Lang } from "./lang";

/* Tools against the places they were used, as a real matrix: a cube is a one,
   a dot is a zero. "Transpose" swaps rows and columns, and every entry
   travels from (i, j) to (j, i). Phones only have room for it standing up. */

const copy = {
  en: { hint: "Each cube is a tool I used in a project, a job, or a class. Pick one.", transpose: "Transpose", also: "Also", and: " and ", lastAnd: ", and " },
  fr: { hint: "Chaque cube est un outil utilisé dans un projet, un emploi ou un cours. Choisissez-en un.", transpose: "Transposer", also: "Aussi", and: " et ", lastAnd: " et " },
};

type Hot = { tool?: number; place?: number };
const vars = (values: Record<string, number>) => values as CSSProperties;

export function ToolsMatrix({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const box = useRef<HTMLDivElement>(null);
  const [flipped, setFlipped] = useState(false);
  const [hot, setHot] = useState<Hot>({});

  // The cubes land the first time the matrix comes into view.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const views = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      el.dataset.seen = "true";
      views.disconnect();
    });
    views.observe(el);
    return () => views.disconnect();
  }, []);

  const named = (tool: (typeof toolMatrix)[number]) => (lang === "fr" && tool.fr) || tool.name;
  const list = (items: string[]) => (items.length < 2 ? items.join("") : items.slice(0, -1).join(", ") + (items.length > 2 ? c.lastAnd : c.and) + items[items.length - 1]);
  const usedIn = (tool: number) => list(toolPlaces.filter((place) => toolMatrix[tool].places.includes(place.id)).map((place) => place[lang]));
  const usedAt = (place: number) => list(toolMatrix.filter((tool) => tool.places.includes(toolPlaces[place].id)).map(named));
  const colon = lang === "fr" ? "\u00a0: " : ": ";
  const reading =
    hot.tool !== undefined ? named(toolMatrix[hot.tool]) + colon + usedIn(hot.tool)
    : hot.place !== undefined ? toolPlaces[hot.place][lang] + colon + usedAt(hot.place)
    : c.hint;

  const onPointer = (event: PointerEvent) => {
    const at = (event.target as Element).closest<HTMLElement>("[data-tool], [data-place]")?.dataset;
    const next: Hot = at ? { tool: at.tool ? Number(at.tool) : undefined, place: at.place ? Number(at.place) : undefined } : {};
    if (next.tool !== hot.tool || next.place !== hot.place) setHot(next);
  };
  const idle = hot.tool === undefined && hot.place === undefined;
  const lit = (tool?: number, place?: number) => idle || (tool !== undefined && tool === hot.tool) || (place !== undefined && place === hot.place);

  return (
    <div className="matrix" ref={box} data-flipped={flipped} style={vars({ "--tools": toolMatrix.length, "--places": toolPlaces.length })}>
      <div className="matrix-head">
        <p aria-hidden="true" data-idle={idle}>{reading}</p>
        <button type="button" aria-pressed={flipped} onClick={() => { setHot({}); setFlipped((v) => !v); }}>
          <span>{c.transpose}</span><span className="matrix-sign" aria-hidden="true">A<sup>T</sup></span>
        </button>
      </div>

      <div className="matrix-room" aria-hidden="true" onPointerOver={onPointer} onPointerLeave={(event) => { if (event.pointerType !== "touch") setHot({}); }}>
        <div className="matrix-body">
          {toolMatrix.map((tool, i) => (
            <span key={tool.name} className="matrix-label" data-tool={i} data-lit={lit(i)} style={vars({ "--i": i })}>{named(tool)}</span>
          ))}
          {toolPlaces.map((place, j) => (
            <span key={place.id} className="matrix-label matrix-label--place" data-place={j} data-lit={lit(undefined, j)} style={vars({ "--i": j })}>{place[lang]}</span>
          ))}
          {toolMatrix.map((tool, i) =>
            toolPlaces.map((place, j) => {
              const used = tool.places.includes(place.id);
              return (
                <span key={tool.name + place.id} className="matrix-cell" data-tool={i} data-place={j} data-accent={place.accent} data-used={used} data-lit={lit(i, j)} style={vars({ "--i": i, "--j": j })}>
                  {used ? <Cube /> : null}
                </span>
              );
            }),
          )}
        </div>
      </div>

      <ul className="sr-only">
        {toolMatrix.map((tool, i) => <li key={tool.name}>{named(tool) + colon + usedIn(i)}</li>)}
      </ul>
      <p className="matrix-also">{c.also}{colon}{list(otherTools)}.</p>
    </div>
  );
}
