import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import ChessBoardView from './ui/ChessBoardView.jsx';

// A small board that plays a suggested line (from a professor's note) move by
// move: autoplays once, then the learner can step, replay or pause.
// line = { fen, moves: [uci, ...] }
export default function LinePreview({ line, orientation = 'white', labels }) {
  const steps = useMemo(() => {
    const g = new Chess(line.fen);
    const out = [{ fen: line.fen, san: null, move: null }];
    for (const uci of line.moves || []) {
      try {
        const r = g.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] || 'q' });
        out.push({ fen: g.fen(), san: r.san, move: { from: r.from, to: r.to }, color: r.color });
      } catch {
        break;
      }
    }
    return out;
  }, [line]);
  const last = steps.length - 1;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return undefined;
    if (i >= last) {
      setPlaying(false);
      return undefined;
    }
    const tm = setTimeout(() => setI((x) => x + 1), i === 0 ? 700 : 1100);
    return () => clearTimeout(tm);
  }, [i, playing, last]);

  const next = steps[i + 1];
  const arrows = useMemo(
    () => (next?.move ? [[next.move.from, next.move.to, 'rgba(109, 40, 217, 0.75)']] : []),
    [next]
  );
  const startNo = Number(line.fen.split(' ')[5]) || 1;
  const whiteFirst = line.fen.split(' ')[1] === 'w';
  const label = (k) => {
    // SAN with its move number, for the k-th step (k >= 1)
    const ply = k - 1 + (whiteFirst ? 0 : 1);
    const no = startNo + Math.floor(ply / 2);
    return ply % 2 === 0 ? `${no}. ${steps[k].san}` : k === 1 ? `${no}… ${steps[k].san}` : steps[k].san;
  };

  return (
    <div className="mt-2 rounded-xl bg-ink-800/80 p-2 ring-1 ring-white/10">
      <div className="mx-auto w-full max-w-[260px]">
        <ChessBoardView drawable={false} fen={steps[i].fen} orientation={orientation} lastMove={steps[i].move} arrows={arrows} />
      </div>
      <div dir="ltr" className="mt-2 flex flex-wrap items-center gap-1 text-xs">
        {steps.slice(1).map((st, k) => (
          <button
            key={k}
            onClick={() => {
              setPlaying(false);
              setI(k + 1);
            }}
            className={`rounded px-1.5 py-0.5 font-mono ${i === k + 1 ? 'bg-indigo-500/30 text-indigo-100' : 'text-slate-300 hover:bg-white/5'}`}
          >
            {label(k + 1)}
          </button>
        ))}
      </div>
      <div dir="ltr" className="mt-1.5 flex items-center justify-center gap-1">
        {[
          ['⏮', () => { setPlaying(false); setI(0); }, labels.start],
          ['◀', () => { setPlaying(false); setI((x) => Math.max(0, x - 1)); }, labels.back],
          [playing ? '⏸' : '▶', () => { if (i >= last) setI(0); setPlaying(!playing); }, playing ? labels.pause : labels.play],
          ['▶|', () => { setPlaying(false); setI((x) => Math.min(last, x + 1)); }, labels.forward],
        ].map(([icon, fn, title]) => (
          <button key={title} onClick={fn} title={title} className="rounded-lg px-2.5 py-1 text-xs text-slate-300 ring-1 ring-white/10 hover:bg-white/5">
            {icon}
          </button>
        ))}
      </div>
    </div>
  );
}
