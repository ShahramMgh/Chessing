// Rated, theme and daily puzzles: one puzzle at a time with rating feedback.
import { useCallback, useEffect, useRef, useState } from 'react';
import { useStrings, fmt } from '../lib/strings.js';
import { useI18n } from '../lib/useI18n.js';
import { navigate } from '../lib/router.js';
import { usePuzzleStore } from './puzzleStore.js';
import { PUZZLE_STRINGS, THEME_META, themeText } from './strings.js';
import PuzzleBoard from './PuzzleBoard.jsx';
import { RatingCard, ThemeChips, ExplainBox, SideToMove, BoardColumn, useKeys } from './parts.jsx';

// kind: 'rated' | 'theme' | 'daily'; theme: a theme key for 'theme'.
export default function PuzzleSession({ kind = 'rated', theme }) {
  const t = useStrings(PUZZLE_STRINGS);
  const { lang } = useI18n();
  const store = usePuzzleStore();
  const board = useRef(null);
  const [puzzle, setPuzzle] = useState(null);
  const [status, setStatus] = useState('intro');
  const [missed, setMissed] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [error, setError] = useState(null);
  const [daily, setDaily] = useState(null); // { day, attempted }
  const done = ['solved', 'done', 'failed'].includes(status);

  const load = useCallback(async () => {
    setError(null);
    setPuzzle(null);
    setMissed(false);
    setHintUsed(false);
    try {
      if (kind === 'daily') {
        const d = await store.daily();
        setDaily({ day: d.day, attempted: d.attempted });
        setPuzzle(d.puzzle);
      } else {
        const p = await store.next({ theme });
        if (!p) setError(t.noPuzzle);
        setPuzzle(p);
      }
    } catch (e) {
      setError(e?.code === 'unknown_theme' ? t.noPuzzle : t.loadError);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, theme]);

  useEffect(() => {
    load();
  }, [load]);

  const onResult = ({ solved, ms, hinted }) => {
    if (!solved) setMissed(true);
    const rated = !(kind === 'daily' && daily?.attempted);
    store.report(puzzle, { solved: solved && !hinted, ms, rated });
  };

  const hint = () => {
    if (status !== 'play') return;
    setHintUsed(true);
    board.current?.hint();
  };
  const next = () => {
    if (kind !== 'daily' && (done || status === 'solution')) load();
  };
  useKeys({ n: next, h: hint });

  // Status line under the board.
  let message;
  let tone = 'text-slate-200';
  if (status === 'intro' || status === 'opponent') message = missed && status === 'opponent' ? t.wrong : t.opponentMoving;
  if (status === 'play') message = missed ? t.wrong : null;
  if (status === 'solved') {
    message = missed || hintUsed ? t.solved : t.solvedClean;
    tone = missed || hintUsed ? 'text-slate-100' : 'text-emerald-300';
  }
  if (status === 'solution' || status === 'done') message = t.solutionShown;
  if (status === 'failed') {
    message = t.failed;
    tone = 'text-rose-300';
  }
  if (missed && status === 'opponent') tone = 'text-rose-300';

  const meta = theme && THEME_META[theme];
  const [themeName, themeDesc] = theme ? themeText(theme, lang) : [];

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
      <BoardColumn>
        {puzzle ? (
          <PuzzleBoard ref={board} puzzle={puzzle} onResult={onResult} onStatus={setStatus} />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-white/[0.03] ring-1 ring-white/10">
            <span className={error ? 'text-rose-300' : 'animate-pulse text-slate-400'}>{error || t.loading}</span>
          </div>
        )}
      </BoardColumn>

      <aside className="flex flex-col gap-4">
        {kind === 'theme' && (
          <div className="panel flex items-start gap-3 p-4">
            <span className="text-3xl" aria-hidden="true">
              {meta?.icon || '🧩'}
            </span>
            <div className="min-w-0 flex-1">
              <div className="text-lg font-extrabold text-white">{themeName}</div>
              <p className="text-xs leading-5 text-slate-400">{themeDesc}</p>
              <button onClick={() => navigate('/puzzles/themes')} className="mt-1 text-xs font-bold text-indigo-300 hover:underline">
                ← {t.backToThemes}
              </button>
            </div>
          </div>
        )}
        {kind === 'daily' && (
          <div className="panel p-4">
            <div className="panel-label mb-1">{t.dailyTitle}</div>
            <div className="text-lg font-extrabold text-white">
              {daily?.day ? new Date(`${daily.day}T12:00:00Z`).toLocaleDateString(lang, { dateStyle: 'long' }) : '…'}
            </div>
            {daily?.attempted && <p className="mt-1 text-xs text-amber-200/80">{t.dailyDone}</p>}
          </div>
        )}

        <RatingCard />

        <div className="panel flex flex-col gap-3 p-4">
          {puzzle && !done && status !== 'solution' && <SideToMove fen={puzzle.fen} />}
          {message && (
            <div key={message + status} className={`animate-fade-up text-sm font-bold ${tone}`}>
              {status === 'solved' && !missed && !hintUsed ? '★ ' : ''}
              {message}
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span className="fa-num">{puzzle && (done || status === 'solution') ? fmt(t.puzzleRating, { r: puzzle.rating }) : t.ratingHidden}</span>
            {hintUsed && !done && <span className="text-amber-300/80">{t.hintCost}</span>}
          </div>

          {!done && status !== 'solution' ? (
            <div className="grid grid-cols-2 gap-2">
              <button onClick={hint} disabled={status !== 'play'} className="btn-ghost">
                💡 {t.hint}
              </button>
              <button onClick={() => board.current?.showSolution()} disabled={status !== 'play'} className="btn-ghost">
                👁 {t.showSolution}
              </button>
            </div>
          ) : (
            kind !== 'daily' && (
              <button onClick={next} disabled={status === 'solution'} className="btn-brand w-full py-3 text-base">
                {t.next} →
              </button>
            )
          )}

          {(done || status === 'solution') && puzzle && (
            <div className="border-t border-white/5 pt-3">
              <div className="panel-label">{t.themesLabel}</div>
              <ThemeChips themes={puzzle.themes} />
            </div>
          )}
          <div className="border-t border-white/5 pt-3">
            <ExplainBox puzzle={puzzle} enabled={done} />
          </div>
        </div>
        <p className="hidden text-center text-[11px] text-slate-500 lg:block">{t.shortcuts}</p>
      </aside>
    </div>
  );
}
