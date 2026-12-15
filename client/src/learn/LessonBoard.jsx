import { useCallback, useEffect, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import { sfx } from '../lib/sound.js';
import { fmt } from '../lib/strings.js';

// Interactive "find the move" board for a Lichess-format puzzle:
//   fen   = position BEFORE the opponent's move
//   moves = UCI line: opponent's move first, then solver / reply / solver ...
// The opponent's first move is auto-played; the solver must find each of their
// moves (any mating move is accepted when the line ends in mate).
const uciOf = (m) => m.from + m.to + (m.promotion || '');

export default function LessonBoard({ example, s, onSolved, onNext }) {
  const line = example.moves.split(' ');
  const chessRef = useRef(null);
  const timers = useRef([]);
  const [fen, setFen] = useState(example.fen);
  const [step, setStep] = useState(0); // index in `line` of the next move to play
  const [status, setStatus] = useState('watch'); // watch | play | wrong | correct | solved | shown
  const [lastMove, setLastMove] = useState(null);
  const [hint, setHint] = useState(null);
  const [orientation, setOrientation] = useState('white');
  const [shakeKey, setShakeKey] = useState(0);

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const playUci = useCallback((uci) => {
    const c = chessRef.current;
    const m = c.move({ from: uci.slice(0, 2), to: uci.slice(2, 4), promotion: uci[4] });
    setFen(c.fen());
    setLastMove({ from: m.from, to: m.to });
    if (c.inCheck()) sfx.check();
    else if (m.captured) sfx.capture();
    else sfx.move();
    return m;
  }, []);

  const reset = useCallback(() => {
    clearTimers();
    const c = new Chess(example.fen);
    chessRef.current = c;
    setFen(example.fen);
    setStep(0);
    setStatus('watch');
    setLastMove(null);
    setHint(null);
    // The solver plays the side that moves after the opponent's first move.
    setOrientation(c.turn() === 'w' ? 'black' : 'white');
    later(() => {
      playUci(line[0]);
      setStep(1);
      setStatus('play');
    }, 650);
  }, [example.id]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    reset();
    return clearTimers;
  }, [reset]);

  const solverTurn = status === 'play' || status === 'wrong' || status === 'correct';

  const legalTargets = (square) => {
    if (!solverTurn) return [];
    return chessRef.current.moves({ square, verbose: true }).map((m) => ({ to: m.to, capture: !!m.captured }));
  };

  const finish = () => {
    setStatus('solved');
    sfx.correct();
    onSolved?.(example.id);
  };

  const onMove = (from, to) => {
    if (!solverTurn) return false;
    const c = chessRef.current;
    const expected = line[step];
    const candidates = c.moves({ square: from, verbose: true }).filter((m) => m.to === to);
    if (!candidates.length) return false;
    // Promotion: prefer the expected piece, else a queen.
    const mv = candidates.find((m) => uciOf(m) === expected) || candidates.find((m) => m.promotion === 'q') || candidates[0];
    const isLast = step === line.length - 1;
    let ok = uciOf(mv) === expected;
    if (!ok && isLast) {
      // Any checkmate also solves the final move.
      const probe = new Chess(c.fen());
      probe.move({ from: mv.from, to: mv.to, promotion: mv.promotion });
      ok = probe.isCheckmate();
    }
    if (!ok) {
      setStatus('wrong');
      setShakeKey((k) => k + 1);
      sfx.wrong();
      return false;
    }
    playUci(uciOf(mv));
    setHint(null);
    const nextStep = step + 1;
    if (nextStep >= line.length || c.isCheckmate()) {
      setStep(line.length);
      later(finish, 250);
      return true;
    }
    setStatus('correct');
    setStep(nextStep);
    later(() => {
      playUci(line[nextStep]);
      setStep(nextStep + 1);
      setStatus('play');
    }, 550);
    return true;
  };

  const showHint = () => {
    if (!solverTurn) return;
    setHint(line[step].slice(0, 2));
    sfx.hint();
  };

  const showSolution = () => {
    clearTimers();
    setStatus('shown');
    setHint(null);
    let i = step;
    const tick = () => {
      if (i >= line.length) return;
      playUci(line[i]);
      i += 1;
      setStep(i);
      later(tick, 700);
    };
    tick();
  };

  const side = orientation === 'white' ? s.white : s.black;
  const message = {
    watch: s.watch,
    play: fmt(s.toMove, { side }),
    wrong: s.wrong,
    correct: s.correct,
    solved: s.solved,
    shown: s.shown,
  }[status];
  const tone = {
    wrong: 'bg-rose-500/10 text-rose-200 ring-rose-500/30',
    correct: 'bg-emerald-500/10 text-emerald-200 ring-emerald-500/30',
    solved: 'bg-emerald-500/15 text-emerald-100 ring-emerald-400/40',
    shown: 'bg-amber-500/10 text-amber-100 ring-amber-500/30',
  }[status] || 'bg-white/[0.04] text-slate-200 ring-white/10';

  return (
    <div>
      <div key={shakeKey} className={shakeKey ? 'shake' : ''}>
        <ChessBoardView
          fen={fen}
          orientation={orientation}
          lastMove={lastMove}
          interactive={solverTurn}
          legalTargets={legalTargets}
          onMove={onMove}
          markSquares={hint ? { [hint]: { backgroundImage: 'linear-gradient(rgba(52, 211, 153, 0.45), rgba(52, 211, 153, 0.45))', boxShadow: 'inset 0 0 0 3px rgba(52,211,153,0.9)' } } : null}
        />
      </div>

      <div className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold ring-1 ${tone}`} role="status" aria-live="polite">
        <span
          className={`h-3 w-3 shrink-0 rounded-full ring-2 ring-black/30 ${orientation === 'white' ? 'bg-white' : 'bg-slate-900'}`}
          aria-hidden="true"
        />
        <span key={status} className={status === 'solved' || status === 'correct' ? 'pop-in' : ''}>
          {status === 'solved' ? '✅ ' : status === 'wrong' ? '✖ ' : ''}
          {message}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        {status === 'solved' || status === 'shown' ? (
          <>
            <button onClick={reset} className="btn-ghost px-3 py-2 text-xs">
              ↺ {s.retry}
            </button>
            {onNext && (
              <button onClick={onNext} className="btn-brand px-3 py-2 text-xs">
                {s.next} →
              </button>
            )}
          </>
        ) : (
          <>
            <button onClick={showHint} disabled={!solverTurn} className="btn-ghost px-3 py-2 text-xs">
              💡 {s.hint}
            </button>
            <button onClick={showSolution} disabled={status === 'watch'} className="btn-ghost px-3 py-2 text-xs">
              👁 {s.solution}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
