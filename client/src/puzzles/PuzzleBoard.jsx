import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import { sfx } from '../lib/sound.js';
import { confetti } from '../lib/confetti.js';

// Plays one puzzle: the opponent's first move is played automatically, then the
// solver must find each move of the solution; the opponent's replies follow.
// Any checkmating move is accepted (several mates can exist in one position).
//
// Props:
//   puzzle   { id, fen, moves: [uci], rating, themes }
//   retry    allow another try after a wrong move (default true); false ends the puzzle
//   onResult ({ solved, ms, hinted }) once per puzzle: at the first miss or at the solve
//   onDone   ({ solved }) when nothing is left to play (solved, revealed, or failed without retry)
//   onStatus (status)  'intro' | 'play' | 'opponent' | 'solved' | 'failed' | 'solution' | 'done'
// Ref: hint(), showSolution(), status()
const uciToMove = (u) => ({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] });

const PuzzleBoard = forwardRef(function PuzzleBoard({ puzzle, retry = true, onResult, onDone, onStatus }, ref) {
  const chess = useRef(new Chess());
  const idx = useRef(0); // index of the next move in puzzle.moves
  const timers = useRef([]);
  const reported = useRef(false);
  const failed = useRef(false);
  const hinted = useRef(false);
  const startedAt = useRef(0);

  const [fen, setFen] = useState(puzzle?.fen || 'start');
  const [lastMove, setLastMove] = useState(null);
  const [status, setStatusState] = useState('intro');
  const [feedback, setFeedback] = useState(null); // { kind: 'good'|'bad'|'solved'|'failed', key }
  const [hintLevel, setHintLevel] = useState(0);
  const [wrongSquare, setWrongSquare] = useState(null);
  const [shaking, setShaking] = useState(false);
  const [orientation, setOrientation] = useState('white');

  const statusRef = useRef(status);
  const setStatus = useCallback(
    (s) => {
      statusRef.current = s;
      setStatusState(s);
      onStatus?.(s);
    },
    [onStatus]
  );

  const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
  const flash = (kind) => setFeedback({ kind, key: Date.now() });

  const report = useCallback(
    (solved) => {
      if (reported.current) return;
      reported.current = true;
      onResult?.({ solved, ms: Date.now() - startedAt.current, hinted: hinted.current });
    },
    [onResult]
  );

  // Apply a UCI move to the board with sound and highlight.
  const play = (uci) => {
    const m = chess.current.move(uciToMove(uci));
    setFen(chess.current.fen());
    setLastMove({ from: m.from, to: m.to });
    if (chess.current.inCheck()) sfx.check();
    else if (m.captured) sfx.capture();
    else sfx.move();
    return m;
  };

  // (Re)start whenever the puzzle changes.
  useEffect(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (!puzzle) return undefined;
    chess.current = new Chess(puzzle.fen);
    idx.current = 0;
    reported.current = false;
    failed.current = false;
    hinted.current = false;
    setFen(puzzle.fen);
    setLastMove(null);
    setFeedback(null);
    setHintLevel(0);
    setWrongSquare(null);
    // The solver plays the side that is NOT to move in the starting FEN.
    setOrientation(chess.current.turn() === 'w' ? 'black' : 'white');
    setStatus('intro');
    later(() => {
      play(puzzle.moves[0]);
      idx.current = 1;
      startedAt.current = Date.now();
      setStatus('play');
    }, 650);
    return () => timers.current.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [puzzle?.id]);

  const finishSolved = () => {
    const clean = !failed.current && !hinted.current;
    report(clean);
    flash(clean ? 'solved' : 'good');
    setStatus('solved');
    if (clean) {
      sfx.correct();
      confetti({ count: 90 });
    }
    onDone?.({ solved: clean });
  };

  const legalTargets = useCallback(
    (square) => {
      if (statusRef.current !== 'play') return [];
      return chess.current.moves({ square, verbose: true }).map((m) => ({ to: m.to, capture: !!m.captured }));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [fen]
  );

  const onMove = (from, to) => {
    if (statusRef.current !== 'play' || !puzzle) return false;
    const expected = puzzle.moves[idx.current];
    const piece = chess.current.get(from);
    const promo = expected && expected.slice(0, 4) === from + to ? expected[4] : piece?.type === 'p' && /[18]$/.test(to) ? 'q' : undefined;
    const test = new Chess(chess.current.fen());
    let mv;
    try {
      mv = test.move({ from, to, promotion: promo });
    } catch {
      return false; // illegal: the board snaps back
    }
    const uci = from + to + (mv.promotion || '');
    const correct = uci === expected || test.isCheckmate();

    if (correct) {
      play(uci);
      setHintLevel(0);
      setWrongSquare(null);
      idx.current += 1;
      if (chess.current.isCheckmate() || idx.current >= puzzle.moves.length) {
        finishSolved();
        return true;
      }
      flash('good');
      setStatus('opponent');
      later(() => {
        play(puzzle.moves[idx.current]);
        idx.current += 1;
        setStatus('play');
      }, 480);
      return true;
    }

    // Wrong: show the move briefly, then take it back (or end the puzzle).
    failed.current = true;
    report(false);
    play(uci);
    sfx.wrong();
    setWrongSquare(to);
    flash('bad');
    setShaking(true);
    later(() => setShaking(false), 460);
    setStatus('opponent');
    later(() => {
      chess.current.undo();
      setFen(chess.current.fen());
      const h = chess.current.history({ verbose: true });
      const prev = h[h.length - 1];
      setLastMove(prev ? { from: prev.from, to: prev.to } : null);
      setWrongSquare(null);
      if (retry) setStatus('play');
      else {
        setStatus('failed');
        onDone?.({ solved: false });
      }
    }, 650);
    return true;
  };

  const showSolution = () => {
    const s = statusRef.current;
    if (!puzzle || !['play', 'failed'].includes(s)) return;
    failed.current = true;
    report(false);
    setStatus('solution');
    setHintLevel(0);
    const step = () => {
      if (idx.current >= puzzle.moves.length) {
        setStatus('done');
        flash('failed');
        onDone?.({ solved: false });
        return;
      }
      play(puzzle.moves[idx.current]);
      idx.current += 1;
      later(step, 750);
    };
    later(step, 250);
  };

  const hint = () => {
    if (statusRef.current !== 'play') return;
    hinted.current = true;
    setHintLevel((h) => Math.min(2, h + 1));
    sfx.hint();
  };

  useImperativeHandle(ref, () => ({ hint, showSolution, status: () => statusRef.current }));

  const expected = puzzle?.moves[idx.current];
  const markSquares = {};
  if (hintLevel >= 1 && expected && status === 'play') {
    markSquares[expected.slice(0, 2)] = { boxShadow: 'inset 0 0 0 4px rgba(56, 189, 248, 0.9)', backgroundImage: 'linear-gradient(rgba(56,189,248,0.35), rgba(56,189,248,0.35))' };
  }
  if (wrongSquare) markSquares[wrongSquare] = { backgroundImage: 'linear-gradient(rgba(239, 68, 68, 0.55), rgba(239, 68, 68, 0.55))' };
  const arrows = hintLevel >= 2 && expected && status === 'play' ? [[expected.slice(0, 2), expected.slice(2, 4), 'rgba(56,189,248,0.85)']] : [];

  return (
    <div className="relative">
      <div className={shaking ? 'shake' : ''}>
        <ChessBoardView
          fen={fen}
          orientation={orientation}
          arrows={arrows}
          lastMove={lastMove}
          interactive={status === 'play'}
          legalTargets={legalTargets}
          onMove={onMove}
          markSquares={markSquares}
        />
      </div>
      {feedback && <FeedbackBadge key={feedback.key} kind={feedback.kind} />}
    </div>
  );
});

// A round badge popping over the board's top-end corner.
function FeedbackBadge({ kind }) {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    if (kind === 'solved' || kind === 'failed') return undefined;
    const t = setTimeout(() => setVisible(false), 900);
    return () => clearTimeout(t);
  }, [kind]);
  if (!visible) return null;
  const look = {
    good: ['✓', 'from-emerald-400 to-emerald-600'],
    solved: ['★', 'from-amber-300 to-amber-500'],
    bad: ['✗', 'from-rose-400 to-rose-600'],
    failed: ['✗', 'from-slate-400 to-slate-600'],
  }[kind];
  return (
    <div className="pointer-events-none absolute end-4 top-4 z-10">
      <div className={`pop-in flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br text-2xl font-black text-white shadow-lg ring-4 ring-black/20 ${look[1]}`}>
        {look[0]}
      </div>
    </div>
  );
}

export default PuzzleBoard;
