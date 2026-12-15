import { useState } from 'react';

// Recent puzzle ratings as a small area line in the theme accent, with a
// hover/focus readout (one series: no legend). Values are also stated in text
// next to it, so the chart is never the only place the number lives.
export default function Sparkline({ values = [], label, height = 56 }) {
  const [hover, setHover] = useState(null);
  if (values.length < 2) return null;
  const W = 240;
  const H = height;
  const pad = 4;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = Math.max(1, max - min);
  const x = (i) => pad + (i * (W - pad * 2)) / (values.length - 1);
  const y = (v) => pad + (1 - (v - min) / span) * (H - pad * 2);
  const pts = values.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  const area = `M${x(0)},${H} L${pts.join(' L')} L${x(values.length - 1)},${H} Z`;
  const last = values.length - 1;
  const shown = hover ?? last;

  const onPointer = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const rel = ((e.clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(last, Math.round(((rel - pad) / (W - pad * 2)) * last))));
  };

  return (
    <div className="relative">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-14 w-full touch-none overflow-visible"
        role="img"
        aria-label={`${label}: ${values.join(', ')}`}
        onPointerMove={onPointer}
        onPointerLeave={() => setHover(null)}
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="spark-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="rgb(var(--accent-400))" stopOpacity="0.35" />
            <stop offset="1" stopColor="rgb(var(--accent-400))" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#spark-fill)" />
        <polyline points={pts.join(' ')} fill="none" stroke="rgb(var(--accent-400))" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        {hover != null && <line x1={x(hover)} x2={x(hover)} y1="0" y2={H} stroke="rgba(255,255,255,0.25)" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
      </svg>
      {/* Marker drawn in HTML so it stays round despite the stretched SVG. */}
      <span
        className="pointer-events-none absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-300 ring-2 ring-ink-900"
        style={{ left: `${(x(shown) / W) * 100}%`, top: `${(y(values[shown]) / H) * 100}%` }}
      />
      {hover != null && (
        <span
          className="fa-num pointer-events-none absolute -top-6 -translate-x-1/2 rounded-md bg-ink-950/90 px-1.5 py-0.5 text-[11px] font-bold text-white ring-1 ring-white/10"
          style={{ left: `${(x(hover) / W) * 100}%` }}
        >
          {values[hover]}
        </span>
      )}
    </div>
  );
}
