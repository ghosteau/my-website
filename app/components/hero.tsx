"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Cube } from "./cube";
import type { Lang } from "./lang";
import { VoxelStage, type Shape } from "./voxel-stage";

/* The opening screen: who, what, and one object. Pointing at a project name
   along the bottom turns the object into that project; following the name
   goes to its row. */

/* `id` is the project's row in project-index.tsx, `accent` its color. */
type Item = { id: string; name: string; shape: Shape; accent: string; en: [what: string, caption: string]; fr: [what: string, caption: string] };
const items: Item[] = [
  {
    id: "steve", name: "STEVE", shape: "terrain", accent: "green",
    en: ["Generated Minecraft terrain", "Procedural terrain, drawn live"],
    fr: ["Terrain Minecraft généré", "Un terrain procédural, dessiné en direct"],
  },
  {
    id: "embeddings-visualizer", name: "Embeddings Visualizer", shape: "clusters", accent: "violet",
    en: ["Model vocabulary in 3D", "How an embedding groups similar words"],
    fr: ["Un vocabulaire en 3D", "Comment un embedding regroupe les mots proches"],
  },
  {
    id: "probforge", name: "probforge", shape: "bell", accent: "ember",
    en: ["Probability on the GPU", "A normal distribution in two dimensions"],
    fr: ["Les probabilités sur GPU", "Une loi normale en deux dimensions"],
  },
  {
    id: "physicsforge", name: "physicsforge", shape: "wave", accent: "blue",
    en: ["Physics in C++ and Python", "The wave equation, solved live"],
    fr: ["La physique en C++ et Python", "L’équation des ondes, résolue en direct"],
  },
  {
    id: "pittapi", name: "PittAPI", shape: "tower", accent: "gold",
    en: ["Open data for Pitt", "The Cathedral of Learning"],
    fr: ["Les données de Pitt, ouvertes", "La Cathedral of Learning"],
  },
];

const copy = {
  en: {
    lead: "builds machine learning tools and studies what models actually understand.",
    intro: "Call me Manny. I study computer science and data science at the University of Pittsburgh, class of 2027. I’ve spent two summers engineering at BNY, and a friend and I started OpenForge to build open-source tools.",
    resume: "Résumé",
    projects: "Projects",
    again: "New world",
    stone: "Drop a stone",
    drag: "Drag to turn",
  },
  fr: {
    lead: "crée des outils d’IA et étudie ce que les modèles comprennent vraiment.",
    intro: "Appelez-moi Manny. J’étudie l’informatique et la science des données à l’Université de Pittsburgh, promotion 2027. J’ai passé deux étés en ingénierie chez BNY et cofondé OpenForge, où l’on crée à deux des outils open source.",
    resume: "CV",
    projects: "Projets",
    again: "Nouveau monde",
    stone: "Jeter un caillou",
    drag: "Faites glisser pour tourner",
  },
};

const INTRO_MS = 2400;

export function Hero({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const [view, setView] = useState({ active: 0, turn: 1, seed: 14, stones: 0 });
  const tapped = useRef(false);
  const current = items[view.active];

  // The opening plays on a full page load only (see theme-script.ts). Taking
  // the attribute off afterwards means nothing can replay it.
  useEffect(() => {
    const end = () => document.documentElement.removeAttribute("data-intro");
    const timer = window.setTimeout(end, INTRO_MS);
    return () => {
      window.clearTimeout(timer);
      end();
    };
  }, []);

  const show = (i: number) => setView((v) => (v.active === i ? v : { ...v, active: i, turn: i > v.active ? 1 : -1 }));

  // On a touch screen the first tap shows the shape, the second follows the link.
  const onClick = (event: MouseEvent, i: number) => {
    if (!tapped.current || view.active === i) return;
    event.preventDefault();
    show(i);
  };

  return (
    <section className="hero">
      <div className="hero-copy">
        <h1>Emmanuel McGrail <span>{c.lead}</span></h1>
        <p>{c.intro}</p>
        <div className="hero-actions">
          <Link href="/resume" className="button button--solid">{c.resume}</Link>
          <span className="links">
            <a href="https://github.com/ghosteau" target="_blank" rel="noopener noreferrer">GitHub</a>
            <a href="https://www.linkedin.com/in/manny-mcgrail/" target="_blank" rel="noopener noreferrer">LinkedIn</a>
          </span>
        </div>
      </div>

      <figure className="stage">
        <VoxelStage shape={current.shape} seed={view.seed} turn={view.turn} stones={view.stones} label={current[lang][1]} />
        <figcaption>
          <span key={current.id} className="stage-caption">{current[lang][1]}</span>
          {current.shape === "terrain" && <button type="button" onClick={() => setView((v) => ({ ...v, seed: v.seed + 1 }))}>{c.again}</button>}
          {current.shape === "wave" && <button type="button" onClick={() => setView((v) => ({ ...v, stones: v.stones + 1 }))}>{c.stone}</button>}
          {current.shape !== "terrain" && current.shape !== "wave" && <span className="stage-hint">{c.drag}</span>}
        </figcaption>
      </figure>

      <nav className="stage-names" data-accent={current.accent} aria-label={c.projects}>
        <span className="stage-line" style={{ transform: `translateX(${view.active * 100}%)` }} aria-hidden="true" />
        {items.map((item, i) => (
          <a
            key={item.id}
            href={`#${item.id}`}
            data-accent={item.accent}
            data-active={view.active === i}
            onPointerDown={(event) => { tapped.current = event.pointerType === "touch"; }}
            onPointerEnter={(event) => { if (event.pointerType !== "touch") show(i); }}
            onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) show(i); }}
            onClick={(event) => onClick(event, i)}
          >
            <span><Cube />{item.name}</span>
            <small>{item[lang][0]}</small>
          </a>
        ))}
      </nav>
    </section>
  );
}
