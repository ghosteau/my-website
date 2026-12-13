/* Shared by the server layout and the client toggle. Lives outside theme.tsx
   because exports of a "use client" module reach server code as client
   references, not as plain values. */

export const THEME_KEY = "manny-theme";

/* Runs in <head> before the first paint, so a dark-mode visitor never sees a
   white flash. A stored choice wins; otherwise the device setting decides. */
export const themeScript = `(function(){try{var s=localStorage.getItem("${THEME_KEY}");var t=s==="dark"||s==="light"?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;
