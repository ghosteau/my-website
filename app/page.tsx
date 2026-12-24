"use client";

import Image from "next/image";
import Link from "next/link";
import { useLang } from "./components/lang";
import { SiteNav } from "./components/nav";
import { experience, OPENFORGE, ranges, SPOTIFY_ALBUM_ID, vr } from "./content";
import { posts, titleTransition } from "./blog/posts";
import { Arrow } from "./components/arrow";
import { Courses } from "./components/courses";
import { Disclosure } from "./components/disclosure";
import { EmailLink } from "./components/email-link";
import { ProjectIndex } from "./components/project-index";
import { SiteFooter } from "./components/footer";
import { Hero } from "./components/hero";
import { Ties } from "./components/ties";

const EMAIL = "mcgrailmanny@gmail.com";

const copy = {
  en: {
    work: "Projects",
    openSource: "The code for all of these is public, and most of them are still growing. I love open source because people who’ve never met can make the same thing better. Got an idea, or found a bug? Jump in.",
    allWork: "More on GitHub",
    experience: "Experience",
    onGitHub: "OpenForge on GitHub",
    fullResume: "Full résumé",
    writing: "Writing",
    allWriting: "Everything I’ve written",
    videos: "Videos",
    next: "More essays are on the way, and maybe a few videos too.",
    about: "About",
    personal: "Also a drummer, an Anglophone and Francophone writer and speaker, and an incurable reader of history.",
    aboutBody: "I came to Pitt for math, and an intro programming class in R is what pulled me into computing. What I like most is still the theory: what a model has really learned, why it works, and the math underneath. I have a soft spot for linear algebra, and differential equations aren’t far behind.",
    interests: "Outside of work I read philosophy and research papers, do physics and LeetCode for fun, write poetry, and make music. I’m as happy at a ballgame as I am stuck on a hard problem.",
    photos: "More photos",
    music: "I wrote much of the album Vigilance, and that’s me on drums.",
    listen: "Listen on Spotify",
    player: "Play the album here",
    coursework: "Coursework",
    contact: "Contact",
    contactBody: "Research, engineering, or just something interesting: I’d love to hear from you.",
    alts: ["Manny at a window in Château de Fontainebleau", "The Eiffel Tower from the Seine", "PNC Park and Pittsburgh’s skyline"],
    places: ["Fontainebleau", "Paris", "Pittsburgh"],
  },
  fr: {
    work: "Projets",
    openSource: "Le code de tous ces projets est public, et la plupart évoluent encore. Ce que j’aime dans l’open source, c’est que des gens qui ne se sont jamais rencontrés améliorent la même chose. Une idée, un bogue ? Venez y mettre votre grain de sel.",
    allWork: "Voir aussi GitHub",
    experience: "Expérience",
    onGitHub: "OpenForge sur GitHub",
    fullResume: "CV complet",
    writing: "Écrits",
    allWriting: "Tous mes textes",
    videos: "Vidéos",
    next: "D’autres textes arrivent, et peut-être quelques vidéos.",
    about: "À propos",
    personal: "Aussi batteur, anglophone et francophone à l’écrit comme à l’oral, et incorrigible lecteur d’histoire.",
    aboutBody: "Je suis arrivé à Pitt pour les maths, et c’est un cours d’introduction à la programmation en R qui m’a attiré vers l’informatique. Ce que je préfère, c’est encore la théorie : ce qu’un modèle a vraiment appris, pourquoi ça marche et les maths qui se cachent dessous. J’ai un faible pour l’algèbre linéaire, et les équations différentielles ne sont pas loin derrière.",
    interests: "En dehors du travail, je lis de la philosophie et des articles de recherche, je fais de la physique et du LeetCode pour le plaisir, j’écris de la poésie et je compose de la musique. Je suis aussi heureux devant un match de baseball que coincé sur un problème difficile.",
    photos: "Plus de photos",
    music: "J’ai composé une bonne partie de l’album Vigilance, et c’est moi à la batterie.",
    listen: "Écouter sur Spotify",
    player: "Écouter l’album ici",
    coursework: "Cours",
    contact: "Contact",
    contactBody: "Recherche, ingénierie ou simple curiosité : écrivez-moi, ça me fera plaisir.",
    alts: ["Emmanuel à une fenêtre du château de Fontainebleau", "La tour Eiffel depuis la Seine", "Le PNC Park et Pittsburgh"],
    places: ["Fontainebleau", "Paris", "Pittsburgh"],
  },
};

const PHOTOS = ["/photos/me/fontainebleau-window.jpg", "/photos/paris/7-eiffel.jpg", "/photos/pittsburgh/pnc-park.jpg"];

export default function Home() {
  const [lang] = useLang();
  const c = copy[lang];

  return (
    <main id="top" className="site-canvas">
      <SiteNav />
      <div className="content-rail">
        <Hero lang={lang} />

        <section id="work" className="section" aria-labelledby="work-title">
          <h2 id="work-title" className="section-title">{c.work}</h2>
          <div className="section-body">
            <ProjectIndex lang={lang} />
            <p className="page-end">{c.openSource}</p>
            <p className="more-links more-links--tight">
              <a className="more" href="https://github.com/ghosteau" target="_blank" rel="noopener noreferrer">{c.allWork} <Arrow /></a>
              <a className="more" href={OPENFORGE} target="_blank" rel="noopener noreferrer">OpenForge <Arrow /></a>
            </p>
          </div>
        </section>

        <section id="experience" className="section" aria-labelledby="experience-title">
          <h2 id="experience-title" className="section-title">{c.experience}</h2>
          <div className="section-body">
            <div className="index">
              {experience.map((item) => (
                <div key={item.org + item.period} className="reveal">
                  <Disclosure
                    heading
                    className="index-entry"
                    triggerClassName="index-row index-row--job"
                    summary={
                      <>
                        <span className="index-name">{item.org}<span className="sr-only">, </span><small>{item[lang].role}</small></span>
                        <span className="index-summary"><span className="sr-only">: </span>{item[lang].highlight}</span>
                        <span className="index-year">{ranges(item.period, lang).map((range) => <span key={range}><span className="sr-only">, </span>{range}</span>)}</span>
                      </>
                    }
                  >
                    <ul className="bullets">{item[lang].bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
                    {item.href && <p className="bullets-link links"><a href={item.href} target="_blank" rel="noopener noreferrer">{c.onGitHub} <Arrow /></a></p>}
                  </Disclosure>
                </div>
              ))}
              <div className="reveal">
                <Disclosure
                  heading
                  className="index-entry"
                  triggerClassName="index-row index-row--job"
                  summary={
                    <>
                      <span className="index-name">Pitt School of Computing<span className="sr-only">, </span><small>{vr[lang].role}</small></span>
                      <span className="index-summary"><span className="sr-only">: </span>{vr[lang].highlight}</span>
                      <span className="index-year"><span className="sr-only">, </span>{vr[lang].period}</span>
                    </>
                  }
                >
                  <p className="index-note">{vr[lang].body}</p>
                </Disclosure>
              </div>
            </div>
            <Link className="more" href="/resume">{c.fullResume} <Arrow dir="right" /></Link>
          </div>
        </section>

        <section className="section" aria-labelledby="coursework-title">
          <h2 id="coursework-title" className="section-title">{c.coursework}</h2>
          <div className="section-body"><Courses lang={lang} /></div>
        </section>

        <section className="section" aria-labelledby="writing-title">
          <h2 id="writing-title" className="section-title">{c.writing}</h2>
          <div className="section-body">
            <div className="index">
              {posts.map((post) => (
                <div key={post.href} className="reveal">
                  <Link href={post.href} className="post-row">
                    <span><h3 {...titleTransition(post.slug)}>{post[lang].title}</h3><p>{post[lang].sub}</p></span>
                    <span className="index-year"><span>{post.date[lang]}</span><span>{post.postLang === "fr" ? "Français" : "English"}</span></span>
                    <Arrow dir="right" />
                  </Link>
                </div>
              ))}
            </div>
            <p className="page-end">{c.next}</p>
            <p className="more-links more-links--tight">
              <Link className="more" href="/blog">{c.allWriting} <Arrow dir="right" /></Link>
              <Link className="more" href="/watch">{c.videos} <Arrow dir="right" /></Link>
            </p>
          </div>
        </section>

        <section id="about" className="section" aria-labelledby="about-title">
          <h2 id="about-title" className="section-title">{c.about}</h2>
          <div className="section-body about">
            <p className="about-lead reveal">{c.personal}</p>
            <div className="about-text reveal"><p>{c.aboutBody}</p><p>{c.interests}</p></div>
            <Ties lang={lang} />
            <Link href="/photos" className="photo-row reveal" aria-label={c.photos}>
              {PHOTOS.map((src, i) => (
                <figure key={src}>
                  <div><Image src={src} alt={c.alts[i]} fill quality={90} sizes="(max-width: 760px) 90vw, 420px" /></div>
                  <figcaption>{c.places[i]}</figcaption>
                </figure>
              ))}
            </Link>
            <Link className="more" href="/photos">{c.photos} <Arrow dir="right" /></Link>
            <div className="about-extras">
              <div className="music">
                <p>{c.music}</p>
                <a className="more" href={`https://open.spotify.com/album/${SPOTIFY_ALBUM_ID}`} target="_blank" rel="noopener noreferrer">{c.listen} <Arrow /></a>
              </div>
              <Disclosure triggerClassName="disclosure-inline" summary={c.player} lazy>
                <iframe className="album" title="Vigilance, Spotify" src={`https://open.spotify.com/embed/album/${SPOTIFY_ALBUM_ID}?theme=0`} width="100%" height="352" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" />
              </Disclosure>
            </div>
          </div>
        </section>

        <section className="section contact" aria-labelledby="contact-title">
          <h2 id="contact-title" className="section-title">{c.contact}</h2>
          <div className="section-body">
            <p>{c.contactBody}</p>
            <EmailLink address={EMAIL} lang={lang} />
          </div>
        </section>
      </div>
      <SiteFooter lang={lang} />
    </main>
  );
}
