"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Arrow } from "../components/arrow";
import { useLang } from "../components/lang";
import { SiteFooter } from "../components/footer";
import { SiteNav } from "../components/nav";
import { Newsletter } from "../components/newsletter";
import { titleTransition, type Post } from "./posts";

const chrome = {
  en: { back: "All writing", writtenIn: { en: "Written in English", fr: "Written in French" } },
  fr: { back: "Tous mes textes", writtenIn: { en: "Écrit en anglais", fr: "Écrit en français" } },
};

/** Page chrome around an MDX essay body. The interface follows the reader's
 *  chosen language; the essay text keeps the language it was written in. */
export function EssayLayout({ post, children }: { post: Post; children: ReactNode }) {
  const [lang] = useLang();
  const c = chrome[lang];
  const own = post[post.postLang];

  return (
    <main className="site-canvas">
      <SiteNav />

      <article lang={post.postLang} className="essay page-enter">
        <Link href="/blog" className="text-link" lang={lang}><Arrow dir="left" /> {c.back}</Link>
        <header className="essay-header">
          <p className="essay-meta" lang={lang}>
            <span>{post.date[lang]}</span>
            <span>{c.writtenIn[post.postLang]}</span>
          </p>
          <h1 {...titleTransition(post.slug, true)}>{own.title}</h1>
          <p className="essay-sub">{own.sub}</p>
        </header>

        <div className="essay-prose">{children}</div>
      </article>

      <div className="essay-footer" lang={lang}>
        <Newsletter lang={lang} />
      </div>
      <SiteFooter lang={lang} />
    </main>
  );
}
