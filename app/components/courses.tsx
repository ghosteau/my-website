"use client";

import { useState, type ReactNode } from "react";
import { courses, courseGroups } from "../content";
import { CourseCanvas } from "./course-canvas";
import type { CourseId } from "./course-drawings";
import { Cube } from "./cube";
import { formulas } from "./formula";
import type { Lang } from "./lang";

/* Classes as a plain list beside one drawing board. Pointing at a class plays
   its idea there, with the equation (or the line of code) that runs it. */

const captions: Record<CourseId, { line: ReactNode; en: string; fr: string }> = {
  "deep-learning": {
    line: formulas.descent,
    en: "Gradient descent from four starting points. Where it ends up depends on where it starts.",
    fr: "Une descente de gradient depuis quatre points de départ. L’arrivée dépend du départ.",
  },
  "computer-vision": {
    line: formulas.convolution,
    en: "A filter moving across an image to find the edges.",
    fr: "Un filtre qui parcourt une image pour en trouver les contours.",
  },
  "big-data": {
    line: formulas.eigenvector,
    en: "Rotating an axis until it captures the most variance. That direction is an eigenvector.",
    fr: "Un axe tourne jusqu’à capter le plus de variance possible. Cette direction est un vecteur propre.",
  },
  "linear-algebra": {
    line: formulas.determinant,
    en: "A matrix transforming a grid. The number in the square is its area, which is the determinant.",
    fr: "Une matrice transforme une grille. Le nombre dans le carré est son aire, donc le déterminant.",
  },
  "differential-equations": {
    line: formulas.lorenz,
    en: "The Lorenz system from two nearly identical starting points. They stay together for a while, then split apart.",
    fr: "Le système de Lorenz avec deux départs presque identiques. Ils se suivent un temps, puis se séparent.",
  },
  optimization: {
    line: formulas.program,
    en: "The simplex method, moving from corner to corner until the objective stops improving.",
    fr: "La méthode du simplexe : on passe de sommet en sommet tant que l’objectif s’améliore.",
  },
  probability: {
    line: formulas.needle,
    en: "Buffon’s needle: the share of needles that cross a line gives an estimate of π.",
    fr: "L’aiguille de Buffon : la part des aiguilles qui croisent une ligne permet d’estimer π.",
  },
  statistics: {
    line: formulas.limit,
    en: "The average of ten dice, rolled 900 times. It comes out close to a normal distribution.",
    fr: "La moyenne de dix dés, lancés 900 fois. On obtient presque une loi normale.",
  },
  signals: {
    line: formulas.fourier,
    en: "A Fourier series: five rotating circles add up to something close to a square wave.",
    fr: "Une série de Fourier : cinq cercles en rotation donnent presque un signal carré.",
  },
  physics: {
    line: formulas.pendulum,
    en: "A damped pendulum, plotted as angle against speed. The fastest ones go over the top before settling.",
    fr: "Un pendule amorti, tracé en angle et en vitesse. Les plus rapides font un tour complet avant de se stabiliser.",
  },
  algorithms: {
    line: formulas.search,
    en: "Breadth-first search finding the shortest path through a maze.",
    fr: "Un parcours en largeur qui trouve le plus court chemin dans un labyrinthe.",
  },
  "formal-methods": {
    line: <code>0110 1110</code>,
    en: "Rule 110: each cell depends only on the three above it. It’s Turing complete.",
    fr: "La règle 110 : chaque case ne dépend que des trois du dessus. Elle est Turing-complète.",
  },
  "systems-software": {
    line: <code>p = malloc(n);</code>,
    en: "A heap allocating and freeing memory, then reusing the gaps.",
    fr: "Un tas qui alloue et libère de la mémoire, puis réutilise les trous.",
  },
  "computer-organization": {
    line: formulas.adder,
    en: "Two bytes added one bit at a time, with the carry moving left.",
    fr: "Deux octets additionnés bit par bit, avec la retenue qui avance vers la gauche.",
  },
  "operating-systems": {
    line: <code>quantum = 3</code>,
    en: "Round-robin scheduling: four processes share one core, three ticks at a time.",
    fr: "Quatre processus se partagent un cœur à tour de rôle, trois ticks à la fois.",
  },
  microprocessors: {
    line: <code>0100 1101</code>,
    en: "The letter M sent over an SPI bus, one bit per rising clock edge.",
    fr: "La lettre M envoyée sur un bus SPI, un bit à chaque front montant de l’horloge.",
  },
  cryptography: {
    line: formulas.counter,
    en: "The same ghost encrypted in ECB and CTR mode. With ECB you can still see the outline.",
    fr: "Le même fantôme chiffré en mode ECB et en mode CTR. Avec ECB, on voit encore la silhouette.",
  },
  "mathematical-statistics": {
    line: formulas.likelihood,
    en: "Estimating a coin’s bias. With more flips, the likelihood gets narrower around the true value.",
    fr: "Estimer le biais d’une pièce. Plus il y a de lancers, plus la vraisemblance se resserre autour de la vraie valeur.",
  },
  "data-science": {
    line: formulas.means,
    en: "k-means with five clusters. It stops when no point changes cluster.",
    fr: "L’algorithme des k-moyennes avec cinq groupes. Il s’arrête quand plus aucun point ne change de groupe.",
  },
  "team-project": {
    line: <code>git merge</code>,
    en: "A commit graph, with branches that split off and get merged back.",
    fr: "Un graphe de commits, avec des branches qui se séparent puis sont fusionnées.",
  },
};

const copy = {
  en: { again: "Play again", at: "at ENSEA" },
  fr: { again: "Rejouer", at: "à l’ENSEA" },
};

export function Courses({ lang }: { lang: Lang }) {
  const c = copy[lang];
  const [view, setView] = useState<{ id: CourseId; run: number }>({ id: "deep-learning", run: 0 });
  const show = (id: CourseId) => setView((v) => (v.id === id ? v : { ...v, id }));
  const current = captions[view.id];
  const accent = courseGroups.find((group) => group.courses.includes(view.id))!.accent;

  return (
    <div className="courses">
      <figure className="course-board" data-accent={accent}>
        <CourseCanvas course={view.id} run={view.run} />
        <figcaption key={view.id}>
          <span className="course-line">{current.line}</span>
          <span className="course-caption">{current[lang]}</span>
          <button type="button" onClick={() => setView((v) => ({ ...v, run: v.run + 1 }))}>{c.again}</button>
        </figcaption>
      </figure>
      <div className="course-list">
        {courseGroups.map((group) => (
          <section key={group.accent} data-accent={group.accent}>
            <h3>{group[lang]}</h3>
            <ul>
              {group.courses.map((id) => {
                const course = courses[id];
                return (
                  <li key={id}>
                    <button
                      type="button"
                      aria-pressed={view.id === id}
                      onPointerEnter={(event) => { if (event.pointerType !== "touch") show(id); }}
                      onFocus={(event) => { if (event.currentTarget.matches(":focus-visible")) show(id); }}
                      onClick={() => show(id)}
                    >
                      <Cube />
                      <span>{course[lang]}</span>
                      {course.ensea && <small>{c.at}</small>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
