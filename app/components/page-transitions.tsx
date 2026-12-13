"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

/* Animated page changes with the View Transitions API.
   One capture-phase click listener catches internal links (next/link or
   plain <a>), cancels the default navigation, and runs router.push inside
   document.startViewTransition. The transition's new snapshot is taken once
   the new route has rendered, which the pathname effect below signals.
   The animations themselves live in globals.css ("Page transitions").

   Skipped, so the browser or next/link handles them as usual: browsers
   without the API, reduced-motion users, modified clicks, new-tab and
   download links, other origins, files, and links within the same page. */

const MAX_WAIT_MS = 1500; // never hold a frozen snapshot longer than this
let running = 0; // transitions in flight

export function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const finish = useRef<(() => void) | null>(null);

  // The new route has committed: let the transition take its new snapshot.
  useLayoutEffect(() => {
    finish.current?.();
    finish.current = null;
  }, [pathname]);

  useEffect(() => {
    if (typeof document.startViewTransition !== "function") return;

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link || link.hasAttribute("download")) return;
      if (link.target && link.target !== "_self") return;

      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return;
      if (/\.[a-z0-9]+$/i.test(url.pathname)) return; // resume.pdf, feed.xml, images
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      event.preventDefault(); // next/link sees this and stands down

      // Title glide: only the clicked essay's title takes part. Clearing
      // the rest (the essay heading too, when leaving an essay) keeps an
      // unrelated title from flying across the screen.
      document.querySelectorAll<HTMLElement>("[data-post-title]").forEach((el) => {
        el.style.viewTransitionName = "";
      });
      const title = link.querySelector<HTMLElement>("[data-post-title]");
      if (title) title.style.viewTransitionName = `post-${title.dataset.postTitle}`;

      const root = document.documentElement;
      running += 1;
      root.classList.add("vt-active");
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            const timer = window.setTimeout(resolve, MAX_WAIT_MS);
            finish.current = () => {
              window.clearTimeout(timer);
              resolve();
            };
            router.push(url.pathname + url.search + url.hash);
          }),
      );
      // A click mid-transition starts a new one and skips the old, which
      // rejects `ready` (expected, not an error); only the last one to
      // settle drops the class.
      transition.ready.catch(() => {});
      transition.finished
        .catch(() => {})
        .finally(() => {
          running -= 1;
          if (running > 0) return;
          // The new page arrived through the transition, so its own
          // .page-enter fade must not play now. Mark it as entered first:
          // dropping .vt-active alone would restart that fade and make
          // the page flicker and shift once the transition is over.
          document.querySelectorAll(".page-enter").forEach((el) => el.classList.add("page-entered"));
          root.classList.remove("vt-active");
        });
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
