// Shared pieces of the review boards (game review and famous games): which
// visual layers to draw, short engine-grounded notes, and the move-grade chip.
import { useState } from 'react';
import { fmt } from '../lib/strings.js';
import { GRADE_STYLE, useGrades } from '../analysis/grades.js';
import { BidiContent, dirOf } from './ui/AiText.jsx';

// Review board layers, remembered between visits.
const LAYER_KEY = 'cm_review_layers';
const LAYER_DEFAULT = { best: true, threat: true, control: false, line: false };
export function useReviewLayers() {
  const [layers, setLayersState] = useState(() => {
    try {
      return { ...LAYER_DEFAULT, ...JSON.parse(localStorage.getItem(LAYER_KEY) || '{}') };
    } catch {
      return LAYER_DEFAULT;
    }
  });
  const setLayers = (next) => {
    setLayersState(next);
    try {
      localStorage.setItem(LAYER_KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };
  return [layers, setLayers];
}

export function LayerChips({ layers, setLayers, rs }) {
  const items = [
    ['best', '🟢', rs.layerBest],
    ['threat', '🔴', rs.layerThreat],
    ['control', '🟦', rs.layerControl],
    ['line', '🔢', rs.layerLine],
  ];
  return (
    <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
      {items.map(([k, icon, label]) => (
        <button
          key={k}
          onClick={() => setLayers({ ...layers, [k]: !layers[k] })}
          aria-pressed={layers[k]}
          className={`rounded-full px-3 py-1 text-[11px] font-bold ring-1 transition ${
            layers[k] ? 'bg-indigo-500/20 text-indigo-100 ring-indigo-400/40' : 'text-slate-500 ring-white/10 hover:bg-white/5'
          }`}
        >
          {icon} {label}
        </button>
      ))}
    </div>
  );
}

// Short, engine-grounded observations about the selected move.
export function InsightNotes({ notes, t, rs }) {
  const piece = (p) => t.pieces?.[p] || p;
  const text = (n) => {
    switch (n.key) {
      case 'attacksLoose':
        return { icon: '🎯', s: fmt(rs.insAttacksLoose, { piece: piece(n.piece), square: n.square }) };
      case 'attacksBig':
        return { icon: '🎯', s: fmt(rs.insAttacksBig, { piece: piece(n.piece), square: n.square }) };
      case 'moreSquares':
        return { icon: '🟦', s: fmt(rs.insMoreSquares, { n: n.n, was: n.was }) };
      case 'lineWins':
        return { icon: '⚔️', s: fmt(rs.insLineWins, { san: n.san, n: n.n }) };
      case 'lineLoses':
        return { icon: '⚠️', s: fmt(rs.insLineLoses, { san: n.san, n: n.n }) };
      case 'replyCheck':
        return { icon: '♚', s: fmt(rs.insReplyCheck, { san: n.san }) };
      default:
        return null;
    }
  };
  return (
    <ul className="mt-3 flex flex-col gap-1.5">
      {notes.map((n, i) => {
        const x = text(n);
        if (!x) return null;
        return (
          <li key={i} className="flex items-start gap-2 rounded-lg bg-white/[0.04] px-2.5 py-1.5 text-xs leading-5 text-slate-200 ring-1 ring-white/5">
            <span>{x.icon}</span>
            <span dir={dirOf(x.s)} className="ai-text"><BidiContent text={x.s} /></span>
          </li>
        );
      })}
    </ul>
  );
}

export function GradeChip({ grade }) {
  const g = useGrades();
  const st = GRADE_STYLE[grade] || GRADE_STYLE.good;
  return (
    <span title={g.hint(grade)} className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold" style={{ background: `${st.color}26`, color: st.color }}>
      <span className="font-black">{st.symbol}</span> {g.name(grade)}
    </span>
  );
}
