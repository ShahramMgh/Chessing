// A drawing layer over the board for teaching visuals: soft glows, the squares
// a piece controls, rings on targets, numbered arrows for a line of play, small
// capture marks and move-quality badges. Pure SVG, ignores the mouse.
//
// annotations = {
//   glows:   [{ square, color, pulse }]
//   control: [{ square, color }]            squares a piece now controls
//   rings:   [{ square, color }]            pieces under attack / targets
//   arrows:  [{ from, to, color, label, dashed, width }]
//   marks:   [{ square, color, text }]       e.g. "✕" where a capture happens
//   badges:  [{ square, color, text }]       move-quality badge on a piece
// }
const FILES = 'abcdefgh';
const S = 100; // one square in viewBox units

function centre(square, orientation) {
  const f = FILES.indexOf(square[0]);
  const r = Number(square[1]) - 1;
  const col = orientation === 'white' ? f : 7 - f;
  const row = orientation === 'white' ? 7 - r : r;
  return { x: col * S + S / 2, y: row * S + S / 2, col, row };
}

function Arrow({ a, orientation, i }) {
  const p = centre(a.from, orientation);
  const q = centre(a.to, orientation);
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const w = a.width || 13;
  const head = w * 2.3;
  // start a little off the centre, stop before it so the head sits in the square
  const x1 = p.x + ux * 18;
  const y1 = p.y + uy * 18;
  const x2 = q.x - ux * (head * 0.55);
  const y2 = q.y - uy * (head * 0.55);
  const id = `ah-${i}`;
  return (
    <g opacity={a.opacity ?? 1}>
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="3" refY="5" markerWidth={head / w} markerHeight={head / w} orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill={a.color} />
        </marker>
      </defs>
      <line
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={a.color}
        strokeWidth={w}
        strokeLinecap="round"
        strokeDasharray={a.dashed ? `${w * 1.4} ${w * 1.1}` : undefined}
        markerEnd={`url(#${id})`}
      />
      {a.label != null && (
        <g>
          <circle cx={p.x + ux * 4} cy={p.y + uy * 4} r="17" fill={a.color} stroke="rgba(0,0,0,0.35)" strokeWidth="2" />
          <text x={p.x + ux * 4} y={p.y + uy * 4 + 7} textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">
            {a.label}
          </text>
        </g>
      )}
    </g>
  );
}

export default function BoardAnnotations({ annotations, orientation = 'white' }) {
  if (!annotations) return null;
  const { glows = [], control = [], rings = [], arrows = [], marks = [], badges = [] } = annotations;
  return (
    <svg className="pointer-events-none absolute inset-0 z-10 h-full w-full" viewBox="0 0 800 800" aria-hidden>
      <defs>
        {glows.map((g, i) => (
          <radialGradient key={i} id={`glow-${i}`}>
            <stop offset="0%" stopColor={g.color} stopOpacity="0.85" />
            <stop offset="60%" stopColor={g.color} stopOpacity="0.45" />
            <stop offset="100%" stopColor={g.color} stopOpacity="0" />
          </radialGradient>
        ))}
      </defs>

      {control.map((c, i) => {
        const p = centre(c.square, orientation);
        return (
          <rect key={`c${i}`} x={p.col * S + 6} y={p.row * S + 6} width={S - 12} height={S - 12} rx="12" fill={c.color} fillOpacity="0.16" stroke={c.color} strokeOpacity="0.75" strokeWidth="3.5" strokeDasharray="10 7" />
        );
      })}

      {glows.map((g, i) => {
        const p = centre(g.square, orientation);
        return <circle key={`g${i}`} className={g.pulse ? 'ann-pulse' : undefined} cx={p.x} cy={p.y} r={S * 0.72} fill={`url(#glow-${i})`} />;
      })}

      {rings.map((r, i) => {
        const p = centre(r.square, orientation);
        return <circle key={`r${i}`} cx={p.x} cy={p.y} r={S * 0.44} fill="none" stroke={r.color} strokeWidth="6" strokeOpacity="0.9" />;
      })}

      {arrows.map((a, i) => (
        <Arrow key={`a${i}`} a={a} i={i} orientation={orientation} />
      ))}

      {marks.map((m, i) => {
        const p = centre(m.square, orientation);
        return (
          <g key={`m${i}`}>
            <circle cx={p.x - 30} cy={p.y + 30} r="15" fill={m.color} stroke="rgba(0,0,0,0.35)" strokeWidth="2" />
            <text x={p.x - 30} y={p.y + 36} textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff" fontFamily="system-ui, sans-serif">
              {m.text}
            </text>
          </g>
        );
      })}

      {badges.map((b, i) => {
        const p = centre(b.square, orientation);
        const x = p.col * S + S - 16;
        const y = p.row * S + 16;
        return (
          <g key={`b${i}`} className="ann-pop">
            <circle cx={x} cy={y} r="19" fill={b.color} stroke="rgba(255,255,255,0.9)" strokeWidth="2.5" />
            <text x={x} y={y + 7} textAnchor="middle" fontSize={b.text.length > 1 ? 17 : 21} fontWeight="900" fill="#14161f" fontFamily="system-ui, sans-serif">
              {b.text}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
