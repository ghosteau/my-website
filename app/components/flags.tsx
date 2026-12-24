import type { ReactNode } from "react";

/* Clean vector flags, all drawn on the same 30 × 20 field so they line up in
   a column. The pixel ones in sprites.tsx are for large display; at this
   size they read as noise. */

const W = 30;
const H = 20;

/* The Fleurdelisé: a white cross with one upright fleur-de-lis in each blue
   quarter. The flower is drawn around its own center, right half first. */
const CROSS = 3.75;
const LILY_SIDE =
  "M1.9 2.2C2 -1.4 3.5 -5.6 6.4 -5.6C8.7 -5.6 9.7 -3.5 9.2 -1.5C8.8 .1 7.5 1.1 5.9 1.1C6.7 .3 6.9 -.8 6.3 -1.6C5.6 -2.4 4.5 -2 4.1 -.8C3.8 .1 3.7 1.1 3.7 2.2Z" +
  "M1.7 4.6H3.5C3.7 5.9 4.7 6.7 6.1 6.5C5.5 8.2 3.1 8.6 2.2 7C1.8 6.3 1.7 5.5 1.7 4.6Z";
const LILY_MIDDLE =
  "M0 -10C1 -8 3.1 -6.4 3.1 -3.7C3.1 -1.5 1.5 .3 1.3 2.2H-1.3C-1.5 .3 -3.1 -1.5 -3.1 -3.7C-3.1 -6.4 -1 -8 0 -10Z" +
  "M-4.7 2.7H4.7V4.1H-4.7Z" +
  "M-1.2 4.6H1.2C1.2 6.6 .8 8.3 0 10C-.8 8.3 -1.2 6.6 -1.2 4.6Z";
const LILIES = [1, -1].flatMap((sx) => [1, -1].map((sy) => [W / 2 + (sx * (W + CROSS)) / 4, H / 2 + (sy * (H + CROSS)) / 4]));

const STRIPE = H / 13;
const CANTON = { width: 12, height: 7 * STRIPE };
const STARS = Array.from({ length: 9 }, (_, row) =>
  Array.from({ length: row % 2 ? 5 : 6 }, (_, i) => [(CANTON.width * (2 * i + 1 + (row % 2))) / 12, (CANTON.height * (row + 1)) / 10]),
).flat();

const drawings: Record<"usa" | "france" | "quebec" | "sweden", ReactNode> = {
  usa: (
    <>
      <rect width={W} height={H} fill="#fff" />
      {Array.from({ length: 7 }, (_, i) => <rect key={i} y={i * 2 * STRIPE} width={W} height={STRIPE} fill="#B22234" />)}
      <rect {...CANTON} fill="#3C3B6E" />
      {STARS.map(([cx, cy]) => <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="0.4" fill="#fff" />)}
    </>
  ),
  france: (
    <>
      <rect width={W} height={H} fill="#fff" />
      <rect width={W / 3} height={H} fill="#0055A4" />
      <rect x={(2 * W) / 3} width={W / 3} height={H} fill="#EF4135" />
    </>
  ),
  quebec: (
    <>
      <rect width={W} height={H} fill="#003DA5" />
      <rect x={(W - CROSS) / 2} width={CROSS} height={H} fill="#fff" />
      <rect y={(H - CROSS) / 2} width={W} height={CROSS} fill="#fff" />
      {LILIES.map(([x, y]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(.335)`} fill="#fff">
          <path d={LILY_MIDDLE} />
          <path d={LILY_SIDE} />
          <path d={LILY_SIDE} transform="scale(-1 1)" />
        </g>
      ))}
    </>
  ),
  // Nordic cross, offset toward the hoist
  sweden: (
    <>
      <rect width={W} height={H} fill="#005293" />
      <rect y={H * 0.4} width={W} height={H * 0.2} fill="#FECB00" />
      <rect x={(W * 5) / 16} width={W / 8} height={H} fill="#FECB00" />
    </>
  ),
};

export function FlagIcon({ kind, className = "", title }: { kind: keyof typeof drawings; className?: string; title?: string }) {
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      {drawings[kind]}
    </svg>
  );
}
