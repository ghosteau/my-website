"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Lang } from "./lang";
import { THEME_KEY as KEY } from "./theme-script";

export type Theme = "light" | "dark";

function current(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/** Sun / moon button. The icon is picked by CSS from <html data-theme>, so
 *  the server HTML and the first client render match whatever the theme is. */
export function ThemeToggle({ lang }: { lang: Lang }) {
  // The theme lives on <html data-theme>; read it from there so every
  // toggle on the page (and the head script) stays the single source.
  const theme = useSyncExternalStore(subscribe, current, () => null);

  useEffect(() => {
    // With no stored choice, keep following the device setting live.
    const media = matchMedia("(prefers-color-scheme: dark)");
    const follow = (event: MediaQueryListEvent) => {
      let stored: string | null = null;
      try { stored = localStorage.getItem(KEY); } catch {}
      if (!stored) apply(event.matches ? "dark" : "light");
    };
    media.addEventListener("change", follow);
    return () => media.removeEventListener("change", follow);
  }, []);

  const toggle = () => {
    const next: Theme = current() === "dark" ? "light" : "dark";
    apply(next);
    try { localStorage.setItem(KEY, next); } catch {}
  };

  const label =
    theme === "dark"
      ? lang === "en" ? "Switch to light mode" : "Passer en mode clair"
      : lang === "en" ? "Switch to dark mode" : "Passer en mode sombre";

  return (
    <button type="button" className="theme-toggle" onClick={toggle} aria-label={label} title={label}>
      <svg viewBox="0 0 16 16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round">
        {/* moon: shown in light mode */}
        <path className="theme-icon-moon" d="M13.2 10.1A5.6 5.6 0 0 1 5.9 2.8a5.6 5.6 0 1 0 7.3 7.3Z" strokeLinejoin="round" />
        {/* sun: shown in dark mode */}
        <g className="theme-icon-sun">
          <circle cx="8" cy="8" r="2.8" />
          <path d="M8 1.2v1.6M8 13.2v1.6M1.2 8h1.6M13.2 8h1.6M3.2 3.2l1.1 1.1M11.7 11.7l1.1 1.1M3.2 12.8l1.1-1.1M11.7 4.3l1.1-1.1" />
        </g>
      </svg>
    </button>
  );
}
