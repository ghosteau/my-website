/* Shared by the server layout and the client toggle. Lives outside theme.tsx
   because exports of a "use client" module reach server code as client
   references, not as plain values. */

export const THEME_KEY = "manny-theme";
export const LANG_KEY = "manny-lang";

/* Runs in <head> before the first paint, so nobody sees the wrong theme flash.
   The site is dark unless the visitor has picked light with the toggle.
   On the homepage it also marks the first load, which plays the opening
   (globals.css, "Opening"); hero.tsx takes the mark off when it is over.
   The server sends English, so for someone reading in French the page stays
   hidden until lang.tsx has switched it, or for 1.2 s at the very most. */
export const themeScript = `(function(){var t="dark";try{if(localStorage.getItem("${THEME_KEY}")==="light")t="light";}catch(e){}var d=document.documentElement;d.dataset.theme=t;if(location.pathname==="/"&&!location.hash)d.dataset.intro="";try{if(localStorage.getItem("${LANG_KEY}")==="fr"){d.dataset.hold="";setTimeout(function(){delete d.dataset.hold;},1200);}}catch(e){}})();`;
