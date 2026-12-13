/* The four-node road network from the Braess example in
   content/essays/embouteillages-une-lecture-dinformaticien.mdx, drawn in SVG
   so it stays sharp and matches the site instead of shipping a screenshot. */

type Point = { x: number; y: number };

const R = 21; // node radius
const nodes = {
  A: { x: 46, y: 130 },
  C: { x: 280, y: 44 },
  D: { x: 280, y: 216 },
  B: { x: 514, y: 130 },
} satisfies Record<string, Point>;

/** A segment between two node centers, trimmed so it starts at the first
 *  node's edge and its arrowhead lands on the second node's edge. */
function edge(from: Point, to: Point) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  return {
    x1: from.x + ux * R,
    y1: from.y + uy * R,
    x2: to.x - ux * (R + 2),
    y2: to.y - uy * (R + 2),
  };
}

const roads = [
  { from: nodes.A, to: nodes.C, congested: true, label: "N/100 min", lx: 150, ly: 70 },
  { from: nodes.C, to: nodes.B, congested: false, label: "45 min", lx: 410, ly: 70 },
  { from: nodes.A, to: nodes.D, congested: false, label: "45 min", lx: 150, ly: 202 },
  { from: nodes.D, to: nodes.B, congested: true, label: "N/100 min", lx: 410, ly: 202 },
];

export function BraessDiagram({ caption }: { caption: string }) {
  return (
    <figure className="essay-figure">
      <svg viewBox="0 0 560 260" role="img" aria-labelledby="braess-title">
        <title id="braess-title">
          Réseau à quatre nœuds : A vers C (N/100 min) puis C vers B (45 min) ; A vers D (45 min) puis D vers B
          (N/100 min) ; raccourci C vers D à 0 min.
        </title>
        <defs>
          {/* Two markers rather than `context-stroke`, which older Safari lacks. */}
          {(["ink", "signal"] as const).map((tone) => (
            <marker key={tone} id={`braess-arrow-${tone}`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto">
              <path d="M1 1 9 5 1 9" className={`braess-arrowhead braess-arrowhead--${tone}`} />
            </marker>
          ))}
        </defs>

        {roads.map((road) => (
          <g key={road.label + road.lx + road.ly}>
            <line
              {...edge(road.from, road.to)}
              className={road.congested ? "braess-road braess-road--congested" : "braess-road"}
              markerEnd="url(#braess-arrow-ink)"
            />
            <text x={road.lx} y={road.ly} textAnchor="middle" className="braess-label">{road.label}</text>
          </g>
        ))}

        <line {...edge(nodes.C, nodes.D)} className="braess-shortcut" markerEnd="url(#braess-arrow-signal)" />
        <text x={291} y={136} className="braess-label braess-label--shortcut">Raccourci : 0 min</text>

        {Object.entries(nodes).map(([name, p]) => (
          <g key={name}>
            <circle cx={p.x} cy={p.y} r={R} className="braess-node" />
            <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="central" className="braess-node-label">{name}</text>
          </g>
        ))}
      </svg>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
