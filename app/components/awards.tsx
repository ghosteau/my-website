import { awards } from "../content";
import { formulas } from "./formula";
import type { Lang } from "./lang";

/* Award rosettes, drawn as rose curves: r = cos(kθ) has k petals when k is
   odd and 2k when it is even. */

function rose(petals: number) {
  const k = petals % 2 ? petals : petals / 2;
  const steps = 60 * petals;
  const turn = petals % 2 ? Math.PI : 2 * Math.PI;
  const points = Array.from({ length: steps + 1 }, (_, i) => {
    const a = (i / steps) * turn;
    const r = 92 * Math.cos(k * a);
    return `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
  });
  return `M${points.join("L")}`;
}

/* Smaller copies inside, like the engraving on a banknote. */
const RINGS = [1, 0.8, 0.61, 0.43, 0.27];
const drawn = awards.map((award) => ({ ...award, d: rose(award.petals) }));

export function Awards({ lang }: { lang: Lang }) {
  return (
    <>
      <ul className="awards">
        {drawn.map((award) => (
          <li key={award.en} data-accent={award.accent}>
            <svg viewBox="-100 -100 200 200" aria-hidden="true" focusable="false" style={{ "--petal": `${360 / award.petals}deg` } as React.CSSProperties}>
              <g>
                {RINGS.map((size, i) => (
                  <path key={size} d={award.d} pathLength={1} transform={`scale(${size})`} strokeWidth={(1.5 / size).toFixed(2)} opacity={1 - i * 0.13} />
                ))}
              </g>
            </svg>
            <h3>{award[lang]}</h3>
            {award.note?.[lang] && <p>{award.note[lang]}</p>}
          </li>
        ))}
      </ul>
      <p className="awards-note">{lang === "fr" ? "Les rosaces sont de vraies courbes" : "The rosettes are real curves"}{lang === "fr" ? "\u00a0: " : ": "}{formulas.rose}</p>
    </>
  );
}
