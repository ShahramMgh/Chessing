import { useRef } from 'react';
import { QUALITY } from '../lib/i18n.js';

// Evaluation over the game (White's view, clamped to ±10 pawns). Click or drag
// to jump to a move; coloured dots mark the learner's inaccuracies and worse.
export default function EvalGraph({ curve = [], moves = [], ply, onSelect }) {
  const ref = useRef(null);
  const W = 600;
  const H = 96;
  const n = Math.max(1, curve.length - 1);
  const x = (i) => (i / n) * W;
  const y = (v) => H / 2 - (v / 10) * (H / 2 - 4);

  const line = curve.map((v, i) => `${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  const area = curve.length ? `0,${H} ${line} ${W},${H}` : '';

  const pick = (e) => {
    const rect = ref.current.getBoundingClientRect();
    const rel = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    onSelect(Math.round(rel * n));
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      className="h-24 w-full cursor-pointer rounded-xl bg-slate-900 ring-1 ring-white/10"
      onMouseDown={pick}
      onMouseMove={(e) => e.buttons === 1 && pick(e)}
      dir="ltr"
    >
      {/* white's share of the graph, black's is the dark background */}
      <polygon points={area} fill="rgba(241,245,249,0.85)" />
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} stroke="rgb(var(--accent-400) / 0.5)" strokeWidth="1" />
      <polyline points={line} fill="none" stroke="rgb(var(--accent-400) / 0.9)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      {moves.map((m) =>
        m.byLearner && ['inaccuracy', 'mistake', 'blunder'].includes(m.quality) ? (
          <circle
            key={m.ply}
            cx={x(m.ply)}
            cy={y(curve[m.ply])}
            r="4"
            fill={QUALITY[m.quality].color}
            stroke="#0b1020"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        ) : null
      )}
      <line x1={x(ply)} x2={x(ply)} y1="0" y2={H} stroke="rgba(250,204,21,0.9)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
