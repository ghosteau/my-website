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
    intro: "This is where my video essays and tutorials will go. The essays will cover the same topics as my writing, and the tutorials will go through projects I’ve built, with the code.",
    formats: [
      { name: "Video essays", body: "Longer videos on AI, technology, and history." },
      { name: "Tutorials", body: "How to build models and data tools step by step, with the math behind them." },
    ],
    status: "Coming soon",
    statusBody: "Nothing’s up yet. I’ll announce the first video here and on the writing page.",
    channel: "YouTube channel",
  },
  fr: {
    title: "Vidéos",
    intro: "C’est ici que je mettrai mes essais vidéo et mes tutoriels. Les essais aborderont les mêmes sujets que mes textes, et les tutoriels présenteront des projets que j’ai créés, avec le code.",
    formats: [
      { name: "Essais vidéo", body: "Des vidéos plus longues sur l’IA, la technologie et l’histoire." },
      { name: "Tutoriels", body: "Comment créer des modèles et des outils de données étape par étape, avec les maths derrière." },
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
