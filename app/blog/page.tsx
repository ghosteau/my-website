"use client";

import Link from "next/link";
import { useLang } from "../components/lang";
import { SiteNav } from "../components/nav";
import { Arrow } from "../components/arrow";
import { Newsletter } from "../components/newsletter";
import { SiteFooter } from "../components/footer";
import { posts, titleTransition } from "./posts";

export default function Blog() {
  const [lang] = useLang();
  const fr = lang === "fr";
  return (
    <main className="site-canvas">
      <SiteNav />
      <section className="content-rail page page-enter">
        <header className="page-head">
          <h1>{fr ? "Écrits" : "Writing"}</h1>
          <p>{fr ? "L’IA, l’ingénierie et les idées auxquelles je reviens toujours. Parfois en français, parfois en anglais." : "AI, engineering, and ideas I keep coming back to. Some in English, some in French."}</p>
        </header>
        <div className="index">
          {posts.map((post) => (
            <Link key={post.href} href={post.href} className="post-row post-row--full">
              <span>
                <h2 {...titleTransition(post.slug)}>{post[lang].title}</h2>
                <p>{post[lang].sub}</p>
                <p className="post-blurb">{post[lang].blurb}</p>
              </span>
              <span className="index-year"><span>{post.date[lang]}</span><span>{post.postLang === "fr" ? "Français" : "English"}</span></span>
              <Arrow dir="right" />
            </Link>
          ))}
        </div>
        <p className="page-end">{fr ? "À venir : des maths, de l’histoire et de la poésie." : "More on the way: math, history, and poetry."}</p>
        <Newsletter lang={lang} />
      </section>
      <SiteFooter lang={lang} />
    </main>
  );
}
