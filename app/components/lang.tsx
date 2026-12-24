"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";
import { LANG_KEY as KEY } from "./theme-script";
import { crossfade } from "./transitions";

export type Lang = "en" | "fr";

const EVT = "manny-lang-change";

function stored(): Lang {
  try {
    return localStorage.getItem(KEY) === "fr" ? "fr" : "en";
  } catch {
    return "en";
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVT, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(EVT, onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Language state shared across pages via localStorage + a window event.
 *  Hydration starts from "en", which is what the server sent; every page
 *  opened after that renders in the reader's language the first time. */
export function useLang(): [Lang, (l: Lang) => void, () => void] {
  const lang = useSyncExternalStore(subscribe, stored, () => "en" as const);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    // The page is in the right language now, so show it (theme-script.ts).
    if (lang === stored()) delete root.dataset.hold;
  }, [lang]);

  const setLang = useCallback((l: Lang) => {
    try { localStorage.setItem(KEY, l); } catch {}
    window.dispatchEvent(new Event(EVT));
  }, []);

  const toggle = useCallback(() => crossfade(() => setLang(stored() === "fr" ? "en" : "fr")), [setLang]);

  return [lang, setLang, toggle];
}

/** Small EN / FR control. Language is adopted after hydration to keep SSR stable. */
export function LangToggle({ lang, toggle }: { lang: Lang; toggle: () => void }) {
  const label = lang === "en" ? "Passer au français" : "Switch to English";
  return (
    <button type="button" className="lang-toggle" onClick={toggle} aria-label={label} title={label}>
      <span data-on={lang === "en"}>EN</span>
      <span data-on={lang === "fr"}>FR</span>
    </button>
  );
}
