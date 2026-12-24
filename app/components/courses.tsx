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
    en: "Gradient descent, from four starting points. Where you start decides where you end up.",
    fr: "Une descente de gradient, lancée de quatre endroits. Le départ décide de l’arrivée.",
  },
  "computer-vision": {
    line: formulas.convolution,
    en: "A filter slides over a picture, one patch at a time, and finds the edges.",
    fr: "Un filtre parcourt une image, un carré à la fois, et en fait ressortir les contours.",
  },
  "big-data": {
    line: formulas.eigenvector,
    en: "Turning an axis until it catches as much of the data as it can. It lands on an eigenvector.",
    fr: "Un axe tourne jusqu’à capter le plus de données possible. Il tombe sur un vecteur propre.",
  },
  "linear-algebra": {
    line: formulas.determinant,
    en: "A matrix moves the whole grid at once. The number in the square is its area, and that’s the determinant.",
    fr: "Une matrice déplace toute la grille d’un coup. Le nombre dans le carré, c’est son aire : le déterminant.",
  },
  "differential-equations": {
    line: formulas.lorenz,
    en: "The Lorenz system, from two starting points a hair apart. They agree for a while, then go their own ways.",
    fr: "Le système de Lorenz, avec deux départs à un cheveu l’un de l’autre. Ils se suivent un temps, puis se séparent.",
  },
  optimization: {
    line: formulas.program,
    en: "Linear programming: walk from corner to corner for as long as the score goes up. The last corner wins.",
    fr: "La programmation linéaire : on va de coin en coin tant que le score monte. Le dernier coin est le bon.",
  },
  probability: {
    line: formulas.needle,
    en: "Needles dropped on floorboards. Count the ones that cross a line, and you land close to π.",
    fr: "Des aiguilles lâchées sur un plancher. On compte celles qui croisent une ligne, et on tombe tout près de π.",
  },
  statistics: {
    line: formulas.limit,
    en: "The average of ten dice, rolled 900 times. The bell shows up on its own.",
    fr: "La moyenne de dix dés, lancés 900 fois. La cloche apparaît toute seule.",
  },
  signals: {
    line: formulas.fourier,
    en: "Five circles, each turning faster than the last, almost add up to a square wave.",
    fr: "Cinq cercles, chacun plus rapide que le précédent, donnent presque un signal carré.",
  },
  physics: {
    line: formulas.pendulum,
    en: "A pendulum losing energy, drawn as angle against speed. The fast ones go over the top before they settle.",
    fr: "Un pendule qui s’essouffle, tracé en angle et en vitesse. Les plus rapides font un tour complet avant de se calmer.",
  },
  algorithms: {
    line: formulas.search,
    en: "Breadth-first search floods a maze, then walks the shortest way through.",
    fr: "Un parcours en largeur inonde un labyrinthe, puis suit le plus court chemin.",
  },
  "formal-methods": {
    line: <code>0110 1110</code>,
    en: "Rule 110: each cell depends only on the three above it. That’s enough to compute anything a computer can.",
    fr: "La règle 110 : chaque case ne dépend que des trois du dessus. Ça suffit pour calculer tout ce qu’un ordinateur peut calculer.",
  },
  "systems-software": {
    line: <code>p = malloc(n);</code>,
    en: "A heap handing out memory, taking it back, and filling the gaps.",
    fr: "Un tas distribue de la mémoire, la récupère et comble les trous.",
  },
  "computer-organization": {
    line: formulas.adder,
    en: "Two bytes added the way a chip does it: the carry moves left, one bit at a time.",
    fr: "Deux octets additionnés comme dans une puce : la retenue avance vers la gauche, bit par bit.",
  },
  "operating-systems": {
    line: <code>quantum = 3</code>,
    en: "Four processes share one core, taking turns of three ticks.",
    fr: "Quatre processus se partagent un cœur, à tour de rôle, trois ticks à la fois.",
  },
  microprocessors: {
    line: <code>0100 1101</code>,
    en: "The letter M crossing an SPI bus, read on every rising edge of the clock.",
    fr: "La lettre M traverse un bus SPI, lue à chaque front montant de l’horloge.",
  },
  cryptography: {
    line: formulas.counter,
    en: "One ghost, encrypted twice. Lock each block the same way and you still see it. Mix in a counter, and it’s gone.",
    fr: "Un fantôme, chiffré deux fois. Bloc par bloc, on le voit encore. On y mêle un compteur, et il disparaît.",
  },
  "mathematical-statistics": {
    line: formulas.likelihood,
    en: "Guessing how unfair a coin is. Every flip narrows it down, and the peak closes in on the true value.",
    fr: "À quel point cette pièce est-elle truquée ? Chaque lancer resserre la réponse autour de la vraie valeur.",
  },
  "data-science": {
    line: formulas.means,
    en: "Five centers, each looking for the middle of its own crowd. It stops when nobody switches sides.",
    fr: "Cinq centres, chacun à la recherche du milieu de sa foule. Ça s’arrête quand plus personne ne change de camp.",
  },
  "team-project": {
    line: <code>git merge</code>,
    en: "One codebase, several people. Branch off, build something, and make it all fit back together.",
    fr: "Un seul code, plusieurs personnes. On crée sa branche, on avance, puis on fait tout tenir ensemble.",
  },
};

const copy = {
  en: { again: "Play again", at: "at ENSEA", next: "spring 2027" },
  fr: { again: "Rejouer", at: "à l’ENSEA", next: "printemps 2027" },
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
                      {course.note && <small>{c[course.note]}</small>}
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
