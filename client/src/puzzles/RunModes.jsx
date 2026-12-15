// Puzzle Streak and Puzzle Rush: timed / sudden-death runs of rising difficulty.
// Attempts are recorded (for statistics) but never change the puzzle rating.
import { useEffect, useRef, useState } from 'react';
import { useStrings, fmt } from '../lib/strings.js';
import { sfx } from '../lib/sound.js';
import { confetti } from '../lib/confetti.js';
import { usePuzzleStore } from './puzzleStore.js';
import { PUZZLE_STRINGS } from './strings.js';
import PuzzleBoard from './PuzzleBoard.jsx';
import { SideToMove, BoardColumn, ThemeChips } from './parts.jsx';

const RUSH_SECONDS = 180;
const MAX_STRIKES = 3;
const target = (kind, n) => (kind === 'streak' ? 650 + n * 60 : 550 + n * 45) + Math.round((Math.random() - 0.5) * 60);

export default function RunMode({ kind }) {
  const t = useStrings(PUZZLE_STRINGS);
  const store = usePuzzleStore();
  const board = useRef(null);
  const [phase, setPhase] = useState('intro'); // intro | playing | over
  const [puzzle, setPuzzle] = useState(null);
  const [status, setStatus] = useState('intro');
  const [score, setScore] = useState(0);
  const [strikes, setStrikes] = useState(0);
  const [left, setLeft] = useState(RUSH_SECONDS);
  const [newBest, setNewBest] = useState(false);
  const [error, setError] = useState(null);
  const run = useRef(0); // invalidates async work from a previous run
  const best = kind === 'streak' ? store.streakBest : store.rushBest;

  const load = async (n, id = run.current) => {
    try {
      const p = await store.next({ rating: target(kind, n) });
      if (id === run.current) setPuzzle(p);
    } catch {
      setError(t.loadError);
    }
  };

  const start = () => {
    run.current += 1;
    setScore(0);
    setStrikes(0);
    setLeft(RUSH_SECONDS);
    setNewBest(false);
    setError(null);
    setPuzzle(null);
    setPhase('playing');
    load(0);
  };

  const finish = async (finalScore) => {
    setPhase('over');
    const isBest = kind === 'streak' ? await store.saveStreak(finalScore) : store.saveRush(finalScore);
    setNewBest(isBest && finalScore > 0);
    if (isBest && finalScore > 0) {
      sfx.victory();
      confetti();
    } else sfx.gameEnd();
  };

  // Rush clock.
  useEffect(() => {
    if (kind !== 'rush' || phase !== 'playing') return undefined;
    const iv = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(iv);
  }, [kind, phase]);
  useEffect(() => {
    if (kind === 'rush' && phase === 'playing' && left === 0) finish(score);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  // Leaving the screen ends the run.
  useEffect(() => () => {
    run.current += 1;
  }, []);

  const onResult = ({ solved, ms }) => {
    if (phase !== 'playing') return;
    store.report(puzzle, { solved, ms, rated: false });
    const id = run.current;
    if (solved) {
      const n = score + 1;
      setScore(n);
      setTimeout(() => id === run.current && load(n, id), kind === 'rush' ? 350 : 700);
      return;
    }
    if (kind === 'streak') {
      finish(score);
      return;
    }
    const s = strikes + 1;
    setStrikes(s);
    if (s >= MAX_STRIKES) finish(score);
    else setTimeout(() => id === run.current && load(score, id), 700);
  };

  const mm = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <BoardColumn>
        {phase === 'playing' || (phase === 'over' && kind === 'streak' && puzzle) ? (
          puzzle ? (
            <PuzzleBoard ref={board} puzzle={puzzle} retry={false} onResult={onResult} onStatus={setStatus} />
          ) : (
            <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-white/[0.03] ring-1 ring-white/10">
              <span className={error ? 'text-rose-300' : 'animate-pulse text-slate-400'}>{error || t.loading}</span>
            </div>
          )
        ) : (
          <div className="relative flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-500/20 via-ink-800 to-ink-900 p-8 text-center ring-1 ring-white/10">
            <div className="absolute -top-20 h-64 w-64 animate-glow-pulse rounded-full bg-indigo-500/30 blur-3xl" />
            <div className="relative text-7xl animate-float">{kind === 'streak' ? '🔥' : '⚡'}</div>
            <h2 className="relative mt-4 text-3xl font-black text-white">{t.modes[kind]}</h2>
            <p className="relative mt-2 max-w-sm text-sm leading-6 text-slate-300">{kind === 'streak' ? t.streakRules : t.rushRules}</p>
            <button onClick={start} className="btn-brand relative mt-6 px-10 py-3 text-base">
              {t.start}
            </button>
          </div>
        )}
      </BoardColumn>

      <aside className="flex flex-col gap-4">
        <div className="panel p-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="panel-label mb-1">{kind === 'streak' ? t.streak : t.score}</div>
              <div key={score} className="pop-in fa-num text-5xl font-black text-white">
                {score}
              </div>
            </div>
            <div className="text-end">
              <div className="panel-label mb-1">{kind === 'streak' ? t.bestStreak : t.best}</div>
              <div className="fa-num text-3xl font-black text-amber-300">{best}</div>
            </div>
          </div>
          {kind === 'rush' && (
            <div className="mt-4 flex items-center justify-between">
              <div className={`fa-num text-3xl font-black tabular-nums ${left <= 20 && phase === 'playing' ? 'text-rose-300 animate-pulse' : 'text-slate-100'}`}>
                {mm}
              </div>
              <div className="flex items-center gap-1.5" aria-label={`${t.strikes}: ${strikes}/${MAX_STRIKES}`}>
                {Array.from({ length: MAX_STRIKES }, (_, i) => (
                  <span
                    key={i}
                    className={`flex h-7 w-7 items-center justify-center rounded-full text-sm font-black ${
                      i < strikes ? 'pop-in bg-rose-500 text-snow' : 'bg-white/[0.06] text-slate-600 ring-1 ring-white/10'
                    }`}
                  >
                    ✗
                  </span>
                ))}
              </div>
            </div>
          )}
          {kind === 'rush' && phase === 'playing' && (
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full bg-gradient-to-r from-indigo-400 to-indigo-500 transition-all duration-1000 ease-linear" style={{ width: `${(left / RUSH_SECONDS) * 100}%` }} />
            </div>
          )}
        </div>

        {phase === 'playing' && puzzle && status !== 'failed' && (
          <div className="panel p-4">
            <SideToMove fen={puzzle.fen} />
          </div>
        )}

        {phase === 'over' && (
          <div className="panel animate-scale-in p-5 text-center">
            <div className="text-4xl">{newBest ? '🏆' : kind === 'streak' ? '🔥' : '⏱️'}</div>
            <div className="mt-2 text-xl font-black text-white">{kind === 'streak' ? t.streakOver : t.rushOver}</div>
            <p className="fa-num mt-1 text-sm text-slate-300">{fmt(kind === 'streak' ? t.streakScore : t.rushScore, { n: score })}</p>
            {newBest && <p className="mt-2 text-sm font-bold text-amber-300">{t.newBest}</p>}
            <div className="mt-4 flex flex-col gap-2">
              <button onClick={start} className="btn-brand w-full py-3">
                {t.playAgain}
              </button>
              {kind === 'streak' && status === 'failed' && (
                <button onClick={() => board.current?.showSolution()} className="btn-ghost w-full">
                  👁 {t.showSolution}
                </button>
              )}
            </div>
            {puzzle && ['failed', 'done'].includes(status) && (
              <div className="mt-4 border-t border-white/5 pt-3 text-start">
                <div className="panel-label">{t.themesLabel}</div>
                <ThemeChips themes={puzzle.themes} />
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
