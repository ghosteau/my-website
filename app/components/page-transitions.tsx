"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { canTransition, skipTransition, startTransition } from "./transitions";

/* Animated page changes with the View Transitions API.
   One capture-phase click listener catches internal links (next/link or
   plain <a>), cancels the default navigation, and runs router.push inside a
   view transition. The transition's new snapshot is taken once the new route
   has rendered, which the pathname effect below signals. The animations
   themselves live in globals.css ("Page transitions").

   Skipped, so the browser or next/link handles them as usual: browsers
   without the API, reduced-motion users, modified clicks, new-tab and
   download links, other origins, files, and links within the same page. */

const MAX_WAIT_MS = 1500; // never hold a frozen snapshot longer than this

export function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const finish = useRef<(() => void) | null>(null);

  // The new route has committed: let the transition take its new snapshot.
  // The page arrives through the transition, so its own .page-enter fade is
  // switched off for good; it would otherwise play a second time.
  useLayoutEffect(() => {
    if (!finish.current) return;
    document.querySelectorAll(".page-enter").forEach((el) => el.classList.add("page-entered"));
    finish.current();
  }, [pathname]);

  useEffect(() => {
    // While a transition plays, the browser sends every press to <html>
    // instead of what is under it. End the animation on the press, then pass
    // the click on, so a quick second click is never lost.
    let caught = false;
    const onDown = (event: PointerEvent) => {
      caught = event.button === 0 && event.target === document.documentElement && skipTransition();
    };

    const onClick = (event: MouseEvent) => {
      if (caught) {
        caught = false;
        if (event.target === document.documentElement) {
          document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("a, button")?.click();
          return;
        }
      }
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a");
      if (!link || link.hasAttribute("download")) return;
      if (link.target && link.target !== "_self") return;

      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return;
      if (/\.[a-z0-9]+$/i.test(url.pathname)) return; // resume.pdf, feed.xml, images
      if (!canTransition()) return;

      event.preventDefault(); // next/link sees this and stands down

      // Title glide: only the clicked essay's title takes part. Clearing
      // the rest (the essay heading too, when leaving an essay) keeps an
      // unrelated title from flying across the screen.
      document.querySelectorAll<HTMLElement>("[data-post-title]").forEach((el) => {
        el.style.viewTransitionName = "";
      });
      const title = link.querySelector<HTMLElement>("[data-post-title]");
      if (title) title.style.viewTransitionName = `post-${title.dataset.postTitle}`;

      startTransition(
        "page",
        () =>
          new Promise<void>((resolve) => {
            const done = () => {
              window.clearTimeout(timer);
              if (finish.current === done) finish.current = null;
              resolve();
            };
            const timer = window.setTimeout(done, MAX_WAIT_MS);
            finish.current = done;
            router.push(url.pathname + url.search + url.hash);
          }),
      );
    };

    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("click", onClick, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("click", onClick, true);
    };
  }, [router]);

  return null;
}
