"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Arrow } from "../components/arrow";
import { SiteFooter } from "../components/footer";
import { useLang, type Lang } from "../components/lang";
import { SiteNav } from "../components/nav";

const copy = {
  en: {
    title: "Photos",
    intro: "Places I’ve lived, places I keep going back to, and trips that stayed with me.",
    more: "More photos on the way.",
    choose: "Choose a place",
  },
  fr: {
    title: "Photos",
    intro: "Les endroits où j’ai vécu, ceux où je retourne sans cesse et les voyages qui m’ont marqué.",
    more: "D’autres photos arrivent bientôt.",
    choose: "Choisir un lieu",
  },
};

type Moment = {
  images: string[];
  photoAlt: string;
  aspect?: string;
  fit?: "cover" | "contain";
  en: { caption: string; date: string; blurb: string };
  fr: { caption: string; date: string; blurb: string };
  tags: { key: string; en: string; fr: string }[];
};

const moments: Moment[] = [
  {
    images: [
      "/photos/paris/1-concorde.jpg",
      "/photos/paris/2-luxembourg.jpg",
      "/photos/paris/3-pantheon.jpg",
      "/photos/paris/4-invalides.jpg",
      "/photos/paris/5-sacre-coeur.jpg",
      "/photos/paris/6-montaigne.jpg",
      "/photos/paris/7-eiffel.jpg",
    ],
    photoAlt: "Paris and Île-de-France",
    aspect: "1 / 1",
    fit: "contain",
    en: {
      caption: "Paris & Île-de-France",
      date: "January to May 2026",
      blurb:
        "For five months, this was just everyday life. Cergy was home base, with the RER to ENSEA, long walks in Paris after class, bad directions, better conversations, and a growing list of places I wanted to understand, not just photograph.",
    },
    fr: {
      caption: "Paris & Île-de-France",
      date: "De janvier à mai 2026",
      blurb:
        "Pendant cinq mois, c’était tout simplement mon quotidien. Cergy était mon point de chute, avec le RER vers l’ENSEA, les longues marches dans Paris après les cours, quelques mauvais virages, de belles conversations et une liste toujours plus longue d’endroits à comprendre, et pas seulement à photographier.",
    },
    tags: [
      { key: "france", en: "France", fr: "France" },
      { key: "architecture", en: "Architecture", fr: "Architecture" },
      { key: "history", en: "History", fr: "Histoire" },
      { key: "montaigne", en: "Montaigne", fr: "Montaigne" },
    ],
  },
  {
    images: [
      "/photos/south-france/1-saint-raphael-bonaparte.jpg",
      "/photos/south-france/2-saint-raphael-waterfront.jpg",
      "/photos/south-france/3-calanques-vista.jpg",
      "/photos/south-france/4-calanques-cove.jpg",
      "/photos/south-france/5-avignon-palais.jpg",
      "/photos/south-france/6-villefranche-sur-mer.jpg",
      "/photos/south-france/7-nice-overlook.jpg",
    ],
    photoAlt: "Grand Tour du Sud in France",
    aspect: "1 / 1",
    fit: "contain",
    en: {
      caption: "Grand Tour du Sud",
      date: "Spring 2026",
      blurb:
        "From Bonaparte’s landing marker in Saint-Raphaël to the heights of the Calanques, the Palais des Papes in Avignon, and the coast around Villefranche-sur-Mer and Nice. History was everywhere, and so was that light, which is probably why I came home with far too many photos.",
    },
    fr: {
      caption: "Grand Tour du Sud",
      date: "Printemps 2026",
      blurb:
        "Du monument du débarquement de Bonaparte à Saint-Raphaël aux hauteurs des Calanques, en passant par le palais des Papes d’Avignon et la côte autour de Villefranche-sur-Mer et de Nice. L’histoire était partout, et cette lumière aussi. C’est sans doute pour ça que je suis rentré avec beaucoup trop de photos.",
    },
    tags: [
      { key: "france", en: "France", fr: "France" },
      { key: "mediterranean", en: "Mediterranean", fr: "Méditerranée" },
      { key: "history", en: "History", fr: "Histoire" },
      { key: "grand-tour", en: "Grand Tour", fr: "Grand Tour" },
    ],
  },
  {
    images: [
      "/photos/stockholm/1-nordiska.jpg",
      "/photos/stockholm/2-palace.jpg",
      "/photos/stockholm/3-riksdag.jpg",
      "/photos/stockholm/4-karl-xii.jpg",
      "/photos/stockholm/5-night-ice.jpg",
    ],
    photoAlt: "Stockholm, Sweden",
    aspect: "1 / 1",
    fit: "contain",
    en: {
      caption: "Stockholm, Sweden",
      date: "March 2026",
      blurb:
        "A quick trip in March, and maybe that’s why I remember it so clearly: the Nordiska museet, the Royal Palace, the Riksdag, Karl XII above Kungsträdgården, and Riddarholmen glowing across broken ice at night.",
    },
    fr: {
      caption: "Stockholm, Suède",
      date: "Mars 2026",
      blurb:
        "Un petit voyage en mars, et c’est peut-être pour ça que j’en garde un souvenir aussi net : le Nordiska museet, le palais royal, le Riksdag, Charles XII au-dessus de Kungsträdgården et Riddarholmen qui brille la nuit sur la glace brisée.",
    },
    tags: [
      { key: "sweden", en: "Sweden", fr: "Suède" },
      { key: "architecture", en: "Architecture", fr: "Architecture" },
      { key: "history", en: "History", fr: "Histoire" },
      { key: "winter", en: "Winter", fr: "Hiver" },
    ],
  },
  {
    images: [
      "/photos/quebec/parliament-1.jpg",
      "/photos/quebec/parliament-2.jpg",
      "/photos/quebec/parliament-3.jpg",
      "/photos/quebec/parliament-4.jpg",
      "/photos/quebec/quebec-city-overlook.jpg",
    ],
    photoAlt: "Québec City",
    en: {
      caption: "Québec City",
      date: "May 27, 2026",
      blurb: "I went in curious about the Parliament and came out thinking about language, memory, and the way Québec tells its own story. You can feel it all over the city: the political history, French in public life, and a culture that’s entirely its own.",
    },
    fr: {
      caption: "Ville de Québec",
      date: "Le 27 mai 2026",
      blurb: "Je suis entré au Parlement par curiosité et j’en suis ressorti en pensant à la langue, à la mémoire et à la façon dont le Québec raconte sa propre histoire. Ça se sent partout dans la ville : l’histoire politique, le français dans la vie publique et une culture qui n’appartient qu’à elle.",
    },
    tags: [
      { key: "quebec", en: "Québec", fr: "Québec" },
      { key: "canada", en: "Canada", fr: "Canada" },
      { key: "french", en: "French", fr: "Français" },
      { key: "government", en: "Government", fr: "Gouvernement" },
    ],
  },
  {
    images: [
      "/photos/stowe/1-summit-flag.jpg",
      "/photos/stowe/2-ski-selfie.jpg",
      "/photos/stowe/3-fresh-tracks.jpg",
    ],
    photoAlt: "Skiing in Stowe, Vermont",
    aspect: "3 / 4",
    fit: "contain",
    en: {
      caption: "Stowe, Vermont",
      date: "January 2025",
      blurb: "A bluebird day on Mount Mansfield, and a cold one: ice on the rails, fresh tracks, and the American flag holding its ground above the clouds. Skiing is one of the few things that completely clears my head. There’s only the mountain and the next turn.",
    },
    fr: {
      caption: "Stowe, Vermont",
      date: "Janvier 2025",
      blurb: "Grand ciel bleu et froid mordant sur le mont Mansfield : du givre sur les rampes, des traces fraîches et le drapeau américain bien droit au-dessus des nuages. Le ski est une des rares choses qui me vident complètement la tête. Il ne reste que la montagne et le prochain virage.",
    },
    tags: [
      { key: "usa", en: "United States", fr: "États-Unis" },
      { key: "skiing", en: "Skiing", fr: "Ski" },
      { key: "vermont", en: "Vermont", fr: "Vermont" },
      { key: "winter", en: "Winter", fr: "Hiver" },
    ],
  },
  {
    images: ["/photos/dc/rochambeau-1.jpg", "/photos/dc/capitol.jpg"],
    photoAlt: "Washington, D.C.",
    en: {
      caption: "Washington, D.C.",
      date: "November 17, 2025",
      blurb:
        "The memorial to Rochambeau, the French general who helped America win its independence, and the U.S. Capitol. A good stop for someone with ties on both sides of the Atlantic. And yes, I’m repping Pitt.",
    },
    fr: {
      caption: "Washington, D.C.",
      date: "Le 17 novembre 2025",
      blurb:
        "Le monument à Rochambeau, le général français qui a aidé les États-Unis à gagner leur indépendance, et le Capitole. Un bel arrêt quand on a des attaches des deux côtés de l’Atlantique. Et oui, je porte les couleurs de Pitt.",
    },
    tags: [
      { key: "usa", en: "United States", fr: "États-Unis" },
      { key: "franco-american", en: "Franco-American history", fr: "Histoire franco-américaine" },
      { key: "history", en: "History", fr: "Histoire" },
      { key: "pitt", en: "Pitt", fr: "Pitt" },
    ],
  },
];

// Keep the current photo visible until its replacement has fully decoded, then
// drop it once the new one has faded in: they rarely have the same shape.
function PhotoFrame({ src, alt, fitClass }: { src: string; alt: string; fitClass: string }) {
  const [frame, setFrame] = useState({ src, alt, previous: "" });
  const image = useRef<HTMLImageElement>(null);

  // Arriving from another page, decoding a photo this size would stall the
  // page animation. It waits out of sight, then fades in once it is ready.
  useLayoutEffect(() => {
    const el = image.current;
    if (!el || !document.documentElement.classList.contains("vt-page")) return;
    const show = () => { el.style.display = ""; };
    el.style.display = "none";
    el.decode().then(show, show);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const next = new window.Image();
    next.src = src;
    next.decode().then(() => {
      if (!cancelled) setFrame(current => current.src === src ? current : { src, alt, previous: current.src });
    }).catch(() => { /* Retain the last usable image if the next request fails. */ });
    return () => { cancelled = true; };
  }, [src, alt]);

  return <>
    {frame.previous && <img key={frame.previous} src={frame.previous} alt="" aria-hidden draggable={false} className={"photo-under " + fitClass} /> /* eslint-disable-line @next/next/no-img-element */}
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img ref={image} key={frame.src} src={frame.src} alt={frame.alt} draggable={false} decoding="async" className={"photo-enter " + fitClass} onAnimationEnd={() => setFrame(current => ({ ...current, previous: "" }))} />
  </>;
}

function MomentViewer({
  moment,
  lang,
}: {
  moment: Moment;
  lang: Lang;
}) {
  const count = moment.images.length;
  const [index, setIndex] = useState(0);
  const startX = useRef(0);
  const currentX = useRef(0);
  const isDragging = useRef(false);
  const fitClass = moment.fit === "cover" ? "object-cover" : "object-contain";
  const clamp = useCallback((value: number) => Math.max(0, Math.min(count - 1, value)), [count]);
  const go = useCallback((direction: number) => setIndex((value) => clamp(value + direction)), [clamp]);

  useEffect(() => {
    const neighbors = [index - 1, index + 1].filter((candidate) => candidate >= 0 && candidate < count);
    neighbors.forEach((candidate) => {
      const preload = new window.Image();
      preload.src = moment.images[candidate];
    });
  }, [count, index, moment.images]);

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (count < 2) return;
    if ((event.target as HTMLElement).closest("button")) return;
    isDragging.current = true;
    startX.current = event.clientX;
    currentX.current = event.clientX;
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const onPointerUp = () => {
    if (!isDragging.current) return;
    isDragging.current = false;
    const delta = currentX.current - startX.current;
    if (delta < -48) go(1);
    if (delta > 48) go(-1);
  };

  return (
    <div className="moment">
      <div>
        <div
          onPointerDown={onPointerDown}
          onPointerMove={(event) => { currentX.current = event.clientX; }}
          onPointerUp={onPointerUp}
          onPointerCancel={() => { isDragging.current = false; }}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") go(-1);
            if (event.key === "ArrowRight") go(1);
          }}
          tabIndex={0}
          className="photo-stage"
          style={{ touchAction: "pan-y", aspectRatio: moment.aspect ?? "4 / 3" }}
          role="group"
          aria-label={moment[lang].caption}
        >
          <PhotoFrame
            src={moment.images[index]}
            alt={moment.photoAlt + " " + String(index + 1) + "/" + String(count)}
            fitClass={fitClass}
          />
          {count > 1 && (
            <>
              <button type="button" className="photo-step photo-step--back" onClick={() => go(-1)} disabled={index === 0} aria-label={lang === "en" ? "Previous photo" : "Photo précédente"}><Arrow dir="left" /></button>
              <button type="button" className="photo-step photo-step--next" onClick={() => go(1)} disabled={index === count - 1} aria-label={lang === "en" ? "Next photo" : "Photo suivante"}><Arrow dir="right" /></button>
            </>
          )}
        </div>

        {count > 1 && (
          <>
            <div className="photo-strip">
              {moment.images.map((src, imageIndex) => (
                <button type="button" key={src} onClick={() => setIndex(imageIndex)} aria-label={"Photo " + String(imageIndex + 1)} aria-current={imageIndex === index ? "true" : undefined}>
                  <Image src={src} alt="" fill sizes="80px" quality={75} className="object-cover" />
                </button>
              ))}
            </div>
            <p className="photo-count" aria-live="polite">{index + 1} / {count}</p>
          </>
        )}
      </div>

      <aside>
        <p className="moment-date">{moment[lang].date}</p>
        <h2>{moment[lang].caption}</h2>
        <p>{moment[lang].blurb}</p>
        <p className="moment-tags">{moment.tags.map((tag) => tag[lang]).join(", ")}</p>
      </aside>
    </div>
  );
}

export default function Photos() {
  const [lang] = useLang();
  const c = copy[lang];
  const [activeMoment, setActiveMoment] = useState(0);
  const active = moments[activeMoment];

  return (
    <main className="site-canvas">
      <SiteNav />
      <section className="content-rail page page-enter">
        <header className="page-head">
          <h1>{c.title}</h1>
          <p>{c.intro}</p>
        </header>
        <div className="photo-tabs" role="group" aria-label={c.choose}>
          {moments.map((moment, index) => (
            <button type="button" key={moment.images[0]} onClick={() => setActiveMoment(index)} aria-pressed={index === activeMoment} className="photo-place">
              {moment[lang].caption}
            </button>
          ))}
        </div>
        <MomentViewer key={active.images[0]} moment={active} lang={lang} />
        <p className="page-end">{c.more}</p>
      </section>
      <SiteFooter lang={lang} />
    </main>
  );
}
