"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SiteFooter } from "./footer";
import { useLang } from "./lang";
import { SiteNav } from "./nav";

/* The 404 page: a 4, a ghost, a 4. The ghost is ghosteau, Manny's handle and
   the little sprite in sprites.tsx. */

/* An empty canvas holds its place until it arrives. */
const Ghost = dynamic(() => import("./ghost").then((m) => m.Ghost), { ssr: false, loading: () => <canvas aria-hidden="true" /> });

const copy = {
  en: {
    title: "This page ghosted you.",
    body: "It moved out, or it never existed. Either way, it’s not writing back.",
    home: "Back home",
    projects: "Projects",
    writing: "Writing",
    drawing: "The number 404, with a ghost for the zero",
    caption: "ghosteau, the house ghost",
    poke: "Poke it",
    boo: "Boo!",
  },
  fr: {
    title: "Cette page vous a ghosté.",
    body: "Elle a déménagé, ou elle n’a jamais existé. Dans les deux cas, elle ne vous rappellera pas.",
    home: "Retour à l’accueil",
    projects: "Projets",
    writing: "Écrits",
    drawing: "Le nombre 404, avec un fantôme à la place du zéro",
    caption: "ghosteau, le fantôme de la maison",
    poke: "Lui faire peur",
    boo: "Bouh !",
  },
};

const BOO_MS = 2600;

export function Lost() {
  const [lang] = useLang();
  const c = copy[lang];
  const [pokes, setPokes] = useState(0);
  const [boo, setBoo] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const poke = () => {
    setPokes((n) => n + 1);
    setBoo(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setBoo(false), BOO_MS);
  };

  return (
    <main className="site-canvas">
      <SiteNav />
      <section className="content-rail lost page-enter" aria-labelledby="lost-title">
        <figure className="stage">
          <Ghost pokes={pokes} boo={boo} onPoke={poke} label={c.drawing} />
          <figcaption>
            <span key={boo ? "boo" : "name"} className="stage-caption" role="status">{boo ? c.boo : c.caption}</span>
            <button type="button" onClick={poke}>{c.poke}</button>
          </figcaption>
        </figure>
        <div className="lost-copy">
          <h1 id="lost-title">{c.title}</h1>
          <div>
            <p>{c.body}</p>
            <div className="hero-actions">
              <Link href="/" className="button button--solid">{c.home}</Link>
              <span className="links">
                <Link href="/#work">{c.projects}</Link>
                <Link href="/blog">{c.writing}</Link>
              </span>
            </div>
          </div>
        </div>
      </section>
      <SiteFooter lang={lang} />
    </main>
  );
}
