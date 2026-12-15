// Drill an opening line from memory: the learner plays their side's book moves,
// the opponent's book replies come automatically. A wrong move shakes the board
// and shows the right one; the result feeds the spaced-repetition schedule.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import { sfx } from '../lib/sound.js';
import { fmt } from '../lib/strings.js';
import { recordDrill } from './progress.js';

const ARROW = 'rgba(16,185,129,0.85)';

export default function Drill({ course, lines, s, onExit }) {
  const [lineIdx, setLineIdx] = useState(0);
  const line = useMemo(() => lines[lineIdx].moves.split(' '), [lines, lineIdx]);
  const side = course.side; // 'w' | 'b'
  const sideName = side === 'w' ? s.white : s.black;

  const gameRef = useRef(new Chess());
  const [fen, setFen] = useState(gameRef.current.fen());
  const [ply, setPly] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [status, setStatus] = useState('play'); // play | opp | wrong | done
  const [lastMove, setLastMove] = useState(null);
  const [arrow, setArrow] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [result, setResult] = useState(null);
  const [run, setRun] = useState(0); // restart counter

  // Reset when the line changes or the drill restarts.
  useEffect(() => {
    gameRef.current = new Chess();
    setFen(gameRef.current.fen());
    setPly(0);
    setMistakes(0);
    setStatus('play');
    setLastMove(null);
    setArrow(null);
    setResult(null);
  }, [line, run]);

  const isMyTurn = (p) => (p % 2 === 0 ? 'w' : 'b') === side;

  const play = useCallback((san) => {
    const g = gameRef.current;
    const m = g.move(san);
    if (g.inCheck()) sfx.check();
    else if (m.captured) sfx.capture();
    else sfx.move();
    setFen(g.fen());
    setLastMove({ from: m.from, to: m.to });
    setArrow(null);
    return m;
  }, []);

  // Opponent's book replies and the end of the line.
  useEffect(() => {
    if (status === 'done') return;
    if (ply >= line.length) {
      const { record } = recordDrill(course.id, mistakes);
      setResult(record);
      setStatus('done');
      sfx.correct();
      return;
    }
    if (!isMyTurn(ply)) {
      setStatus('opp');
      const t = setTimeout(() => {
        play(line[ply]);
        setPly((p) => p + 1);
        setStatus('play');
      }, 450);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ply, line, status === 'done']);

  const expected = line[ply];
  const expectedMove = useMemo(() => {
    if (!expected) return null;
    try {
      return new Chess(fen).move(expected);
    } catch {
      return null;
    }
  }, [fen, expected]);

  const legalTargets = (square) => {
    if (status === 'done' || status === 'opp' || !isMyTurn(ply)) return [];
    return gameRef.current.moves({ square, verbose: true }).map((m) => ({ to: m.to, capture: !!m.captured }));
  };

  const onMove = (from, to) => {
    if (status === 'done' || status === 'opp' || !isMyTurn(ply)) return false;
    let san = null;
    try {
      san = new Chess(fen).move({ from, to, promotion: 'q' })?.san;
    } catch {
      return false;
    }
    if (san === expected) {
      play(san);
      setPly((p) => p + 1);
      setStatus('play');
      return true;
    }
    // Wrong: count it once per position, shake and show the book move.
    if (status !== 'wrong') setMistakes((n) => n + 1);
    setStatus('wrong');
    setShakeKey((k) => k + 1);
    sfx.wrong();
    if (expectedMove) setArrow([expectedMove.from, expectedMove.to, ARROW]);
    return false;
  };

  const showMove = () => {
    if (!expectedMove || status === 'done') return;
    if (status !== 'wrong') setMistakes((n) => n + 1);
    setStatus('wrong');
    setArrow([expectedMove.from, expectedMove.to, ARROW]);
    sfx.hint();
  };

  const progress = Math.min(1, ply / line.length);

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="mx-auto w-full" style={{ maxWidth: 'min(100%, calc(100vh - 200px))' }}>
        <div key={shakeKey} className={shakeKey ? 'shake' : ''}>
          <ChessBoardView
            fen={fen}
            orientation={side === 'w' ? 'white' : 'black'}
            interactive={status !== 'done'}
            legalTargets={legalTargets}
            onMove={onMove}
            lastMove={lastMove}
            arrows={arrow ? [arrow] : []}
          />
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-indigo-500 transition-all duration-500" style={{ width: `${progress * 100}%` }} />
        </div>
      </div>

      <aside className="panel flex flex-col gap-4 p-5">
        <div>
          <div className="panel-label">{s.drillLine}</div>
          <div className="flex flex-wrap gap-1.5">
            {lines.map((l, i) => (
              <button
                key={l.name}
                onClick={() => setLineIdx(i)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  i === lineIdx ? 'bg-indigo-500 text-snow' : 'bg-white/[0.05] text-slate-300 ring-1 ring-white/10 hover:bg-white/10'
                }`}
              >
                {l.name}
              </button>
            ))}
          </div>
        </div>

        {status !== 'done' ? (
          <>
            <div
              className={`rounded-xl p-3 text-sm leading-6 ring-1 ${
                status === 'wrong' ? 'bg-rose-500/10 text-rose-200 ring-rose-400/30' : 'bg-white/[0.04] text-slate-200 ring-white/10'
              }`}
            >
              {status === 'opp'
                ? s.drillOpponent
                : status === 'wrong'
                  ? fmt(s.drillWrong, { san: expected })
                  : fmt(s.drillYourMove, { side: sideName })}
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="fa-num">
                {Math.ceil(ply / 2)} / {Math.ceil(line.length / 2)}
              </span>
              <span className="fa-num">{fmt(s.drillMistakes, { n: mistakes })}</span>
            </div>
            <button onClick={showMove} disabled={status === 'opp'} className="btn-ghost">
              💡 {s.showMove}
            </button>
          </>
        ) : (
          <div className="pop-in flex flex-col gap-3">
            <div className="text-center text-3xl">{mistakes === 0 ? '🏆' : '✅'}</div>
            <div className="text-center text-lg font-extrabold text-slate-100">{s.drillDone}</div>
            <p className="text-center text-sm text-slate-300">{mistakes === 0 ? s.drillPerfect : fmt(s.drillMistakes, { n: mistakes })}</p>
            {result && (
              <p className="text-center text-xs font-semibold text-indigo-300">
                {result.box > 0 ? fmt(s.drillNext, { n: [0, 1, 3, 7, 14, 30][result.box] }) : s.drillNow}
              </p>
            )}
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => setRun((r) => r + 1)} className="btn-brand">
                {s.drillAgain}
              </button>
              <button onClick={() => setLineIdx((i) => (i + 1) % lines.length)} className="btn-ghost">
                {s.drillOther}
              </button>
            </div>
          </div>
        )}

        <button onClick={onExit} className="text-start text-xs font-semibold text-slate-500 hover:text-slate-300">
          ← {course.name}
        </button>
      </aside>
    </div>
  );
}
