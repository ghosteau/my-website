"use client";

import { Arrow } from "../components/arrow";
import { SiteFooter } from "../components/footer";
import { useLang } from "../components/lang";
import { SiteNav } from "../components/nav";
import { Newsletter } from "../components/newsletter";
import { youtubeChannel } from "../content";

const copy = {
  en: {
    title: "Watch",
    intro: "Video essays and tutorials. The essays pick up the same questions as my writing, except here I get to show you. The tutorials walk through things I’ve built, code included.",
    formats: [
      { name: "Video essays", body: "Longer pieces on AI, technology, history, and whatever else won’t leave me alone." },
      { name: "Tutorials", body: "Building things step by step: models, data tools, the math behind them, and why I made each choice." },
    ],
    status: "Coming soon",
    statusBody: "Nothing’s up yet. I’ll announce the first video here and on the writing page.",
    channel: "YouTube channel",
  },
  fr: {
    title: "Vidéos",
    intro: "Des essais vidéo et des tutoriels. Les essais reprennent les questions de mes textes, sauf qu’ici, je peux vous montrer. Les tutoriels refont pas à pas ce que j’ai créé, code compris.",
    formats: [
      { name: "Essais vidéo", body: "Des formats plus longs sur l’IA, la technologie, l’histoire et tout ce qui me trotte dans la tête." },
      { name: "Tutoriels", body: "Des projets montés étape par étape : des modèles, des outils de données, les maths derrière, et le pourquoi de chaque choix." },
    ],
    status: "Bientôt",
    statusBody: "Rien en ligne pour l’instant. J’annoncerai la première vidéo ici et sur la page des écrits.",
    channel: "Chaîne YouTube",
  },
};

export default function Watch() {
  const [lang] = useLang();
  const c = copy[lang];

  return (
    <main className="site-canvas">
      <SiteNav />
      <section className="content-rail page page-enter" aria-labelledby="watch-title">
        <header className="page-head">
          <h1 id="watch-title">{c.title}</h1>
          <p>{c.intro}</p>
        </header>

        <div className="section">
          <h2 className="section-title">{c.status}</h2>
          <div className="section-body">
            <p className="resume-line">{c.statusBody}</p>
            {youtubeChannel && (
              <a className="more" href={youtubeChannel} target="_blank" rel="noopener noreferrer">{c.channel} <Arrow /></a>
            )}
          </div>
        </div>
        {c.formats.map((format) => (
          <div className="section" key={format.name}>
            <h2 className="section-title">{format.name}</h2>
            <p className="resume-line">{format.body}</p>
          </div>
        ))}

        <Newsletter lang={lang} />
      </section>
      <SiteFooter lang={lang} />
    </main>
  );
}
