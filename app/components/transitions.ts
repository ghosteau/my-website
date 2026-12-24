import { flushSync } from "react-dom";

/* Every full-page animation starts here, so there is only ever one running.
   "page" is a route change (page-transitions.tsx); "fade" is a change that
   redraws the page where it stands, such as the theme or the language. The
   class on <html> tells globals.css ("Page transitions") which one to play. */

type Kind = "page" | "fade";

let current: ViewTransition | null = null;

export function canTransition() {
  return typeof document.startViewTransition === "function" && !matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function startTransition(kind: Kind, update: () => void | Promise<void>) {
  const root = document.documentElement;
  root.classList.remove("vt-page", "vt-fade");
  root.classList.add(`vt-${kind}`);

  const transition = document.startViewTransition(update);
  current = transition;
  // Starting another transition skips this one, which rejects `ready`.
  // That is expected, not an error.
  transition.ready.catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (current !== transition) return; // a newer one has taken over
      current = null;
      root.classList.remove(`vt-${kind}`);
    });
}

/** Jump to the end of whatever is playing. Returns whether anything was. */
export function skipTransition() {
  if (!current) return false;
  current.skipTransition();
  return true;
}

/** Dissolve between the page as it is and the page after `update`. */
export function crossfade(update: () => void) {
  if (canTransition()) startTransition("fade", () => flushSync(update));
  else update();
}
