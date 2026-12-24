"use client";

import { useState } from "react";
import { FlagIcon } from "./flags";
import type { Lang } from "./lang";
import { VoxelStage, type Shape } from "./voxel-stage";

/* Three places, one landmark each, built from the same blocks as the hero.
   "Ties", not "roots": family in Québec, home in Pittsburgh, a semester in
   France are three different things. */

type Text = { name: string; caption: string };
const places: { id: string; flag: "usa" | "quebec" | "france"; shape: Shape; en: Text; fr: Text }[] = [
  {
    id: "pittsburgh", flag: "usa", shape: "bridge",
    en: { name: "Pittsburgh", caption: "The Roberto Clemente Bridge" },
    fr: { name: "Pittsburgh", caption: "Le pont Roberto-Clemente" },
  },
  {
    id: "quebec", flag: "quebec", shape: "chateau",
    en: { name: "Québec", caption: "The Château Frontenac in winter" },
    fr: { name: "Québec", caption: "Le Château Frontenac en hiver" },
  },
  {
    id: "france", flag: "france", shape: "eiffel",
    en: { name: "Cergy & Paris", caption: "The Eiffel Tower" },
    fr: { name: "Cergy et Paris", caption: "La tour Eiffel" },
  },
];

const copy = {
  en: { title: "Ties", drag: "Drag to turn" },
  fr: { title: "Attaches", drag: "Faites glisser pour tourner" },
};

export function Ties({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const [view, setView] = useState({ active: 0, turn: 1 });
  const show = (i: number) => setView((v) => (v.active === i ? v : { active: i, turn: i > v.active ? 1 : -1 }));
  const current = places[view.active];

  return (
    <section className="ties" aria-labelledby="ties-title">
      <figure className="stage">
        <VoxelStage shape={current.shape} seed={0} turn={view.turn} stones={0} label={current[lang].caption} />
        <figcaption>
          <span key={current.id} className="stage-caption">{current[lang].caption}</span>
          <span className="stage-hint">{c.drag}</span>
        </figcaption>
      </figure>
      <div className="ties-places">
        <h3 id="ties-title">{c.title}</h3>
        <ul>
          {places.map((place, i) => (
            <li key={place.id}>
              <button
                type="button"
                aria-pressed={view.active === i}
                onPointerEnter={(event) => { if (event.pointerType !== "touch") show(i); }}
                onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) show(i); }}
                onClick={() => show(i)}
              >
                <FlagIcon kind={place.flag} className="tie-flag" />
                <span>{place[lang].name}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
