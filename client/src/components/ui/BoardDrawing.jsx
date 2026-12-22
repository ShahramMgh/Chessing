// The player's own drawings over the board: arrows (knight moves bend like an
// L), circles, and the outline of a filled square (the fill itself is painted
// under the pieces by ChessBoardView). Pure SVG, ignores the mouse.
const FILES = 'abcdefgh';
const S = 100;

function centre(square, orientation) {
  const f = FILES.indexOf(square[0]);
  const r = Number(square[1]) - 1;
  const col = orientation === 'white' ? f : 7 - f;
  const row = orientation === 'white' ? 7 - r : r;
  return { x: col * S + S / 2, y: row * S + S / 2 };
}

const W = 15; // arrow shaft width
const HEAD = 34; // arrow head length

function ArrowShape({ shape, orientation, id }) {
  const p = centre(shape.from, orientation);
  const q = centre(shape.to, orientation);
  const df = Math.abs(FILES.indexOf(shape.from[0]) - FILES.indexOf(shape.to[0]));
  const dr = Math.abs(Number(shape.from[1]) - Number(shape.to[1]));
  const knight = (df === 1 && dr === 2) || (df === 2 && dr === 1);
  // A knight arrow goes along the long leg first, then turns.
  const pts = [p];
  if (knight) {
    const longX = Math.abs(q.x - p.x) > Math.abs(q.y - p.y);
    pts.push(longX ? { x: q.x, y: p.y } : { x: p.x, y: q.y });
  }
  pts.push(q);
  const a = pts[pts.length - 2];
  const len = Math.hypot(q.x - a.x, q.y - a.y) || 1;
  const ux = (q.x - a.x) / len;
  const uy = (q.y - a.y) / len;
  // Start a little off the first centre, stop where the head begins.
  const s0 = pts[0];
  const s1 = pts[1];
  const l0 = Math.hypot(s1.x - s0.x, s1.y - s0.y) || 1;
  const start = { x: s0.x + ((s1.x - s0.x) / l0) * 22, y: s0.y + ((s1.y - s0.y) / l0) * 22 };
  const end = { x: q.x - ux * (HEAD - 6), y: q.y - uy * (HEAD - 6) };
  const line = [start, ...pts.slice(1, -1), end];
  const d = line.map((pt, i) => `${i ? 'L' : 'M'}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`).join(' ');
  const tip = { x: q.x - ux * 4, y: q.y - uy * 4 };
  const base = { x: tip.x - ux * HEAD, y: tip.y - uy * HEAD };
  const nx = -uy * (HEAD * 0.62);
  const ny = ux * (HEAD * 0.62);
  return (
    <g key={id}>
      <path d={d} fill="none" stroke={shape.color} strokeWidth={W} strokeLinecap="round" strokeLinejoin="round" />
      <path
        d={`M${tip.x},${tip.y} L${base.x + nx},${base.y + ny} L${base.x - nx},${base.y - ny} Z`}
        fill={shape.color}
        stroke={shape.color}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </g>
  );
}

export default function BoardDrawing({ shapes = [], preview = null, orientation = 'white' }) {
  if (!shapes.length && !preview) return null;
  const all = preview ? [...shapes, { ...preview, preview: true }] : shapes;
  return (
    <svg className="pointer-events-none absolute inset-0 z-20 h-full w-full" viewBox="0 0 800 800" aria-hidden>
      {all.map((sh, i) => {
        const op = sh.preview ? 0.55 : 1;
        if (sh.kind === 'arrow')
          return (
            <g key={i} opacity={op}>
              <ArrowShape shape={sh} orientation={orientation} id={i} />
            </g>
          );
        const c = centre(sh.square, orientation);
        if (sh.kind === 'circle')
          return <circle key={i} cx={c.x} cy={c.y} r="44" fill="none" stroke={sh.color} strokeWidth="7" opacity={op} />;
        return (
          <rect
            key={i}
            x={c.x - 48}
            y={c.y - 48}
            width="96"
            height="96"
            rx="6"
            fill="none"
            stroke={sh.color}
            strokeWidth="4"
            opacity={sh.preview ? 0.5 : 0.75}
          />
        );
      })}
    </svg>
  );
}
