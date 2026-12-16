// Small building blocks shared by the puzzle screens.
import { useEffect, useRef, useState } from 'react';
import { useStrings, fmt } from '../lib/strings.js';
import { useI18n } from '../lib/useI18n.js';
import { useGameStore } from '../store/gameStore.js';
import { useAuthStore, learnerRating } from '../store/authStore.js';
import { streamCoach } from '../api/coach.js';
import { navigate } from '../lib/router.js';
import { usePuzzleStore } from './puzzleStore.js';
import { PUZZLE_STRINGS, THEME_META, themeText } from './strings.js';
import Sparkline from './Sparkline.jsx';
import { BidiContent, dirOf } from '../components/ui/AiText.jsx';

/** The player's puzzle rating, its last change, and a sparkline of recent ratings. */
export function RatingCard() {
  const t = useStrings(PUZZLE_STRINGS);
  const { rating, peak, count, solved, history, lastDelta, signedIn } = usePuzzleStore();
  const openModal = useAuthStore((s) => s.openModal);
  return (
    <div className="panel p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="panel-label mb-1">{t.yourRating}</div>
          <div className="flex items-baseline gap-2">
            <span className="fa-num bg-gradient-to-b from-white to-indigo-200 bg-clip-text text-4xl font-black text-transparent">{rating}</span>
            {lastDelta && lastDelta.delta !== 0 && (
              <span
                key={lastDelta.key}
                className={`pop-in fa-num rounded-lg px-2 py-0.5 text-sm font-extrabold ${
                  lastDelta.delta > 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
                }`}
              >
                {lastDelta.delta > 0 ? `+${lastDelta.delta}` : lastDelta.delta}
              </span>
            )}
          </div>
        </div>
        <div className="text-end text-xs text-slate-400">
          <div>
            {t.peak} <span className="fa-num font-bold text-slate-200">{peak}</span>
          </div>
          <div className="mt-0.5 fa-num">{fmt(t.solvedOf, { solved, count })}</div>
        </div>
      </div>
      {history.length >= 2 && (
        <div className="mt-3">
          <Sparkline values={history} label={t.recent} />
        </div>
      )}
      {!signedIn && (
        <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-indigo-500/10 px-3 py-2 text-xs text-indigo-100 ring-1 ring-indigo-400/20">
          <span>{t.signInHint}</span>
          <button onClick={() => openModal('login')} className="shrink-0 font-bold text-indigo-200 underline-offset-2 hover:underline">
            {t.signIn}
          </button>
        </div>
      )}
    </div>
  );
}

/** Theme chips (shown once the puzzle is over, so they do not give the answer away). */
export function ThemeChips({ themes = [] }) {
  const { lang } = useI18n();
  const shown = themes.filter((k) => THEME_META[k]);
  if (!shown.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {shown.map((k) => (
        <button
          key={k}
          onClick={() => navigate(`/puzzles/theme/${k}`)}
          className="pop-in inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10"
          title={themeText(k, lang)[1]}
        >
          <span aria-hidden="true">{THEME_META[k].icon}</span>
          {themeText(k, lang)[0]}
        </button>
      ))}
    </div>
  );
}

/** "Explain with the professor": streams Master Kian's explanation of the solution. */
export function ExplainBox({ puzzle, enabled }) {
  const t = useStrings(PUZZLE_STRINGS);
  const lang = useGameStore((s) => s.lang);
  const depth = useGameStore((s) => s.depth);
  const declared = useGameStore((s) => s.declaredRating);
  const [text, setText] = useState('');
  const [state, setState] = useState('idle'); // idle | streaming | done | error
  const abort = useRef(null);

  useEffect(() => {
    abort.current?.abort();
    setText('');
    setState('idle');
  }, [puzzle?.id, lang, depth]);
  useEffect(() => () => abort.current?.abort(), []);

  const ask = async () => {
    if (!puzzle) return;
    abort.current = new AbortController();
    setState('streaming');
    setText('');
    let acc = '';
    try {
      await streamCoach(
        { mode: 'puzzle', puzzle: { id: puzzle.id }, language: lang, depth, rating: learnerRating(declared) },
        (chunk) => {
          for (const ch of chunk) {
            if (ch === '\u0001' || ch === '\u0002') acc = '';
            else acc += ch;
          }
          setText(acc);
        },
        abort.current.signal
      );
      setState('done');
    } catch (e) {
      if (e?.name !== 'AbortError') setState('error');
    }
  };

  if (!enabled) return <p className="text-xs leading-5 text-slate-500">{t.explainAfter}</p>;
  if (state === 'idle')
    return (
      <button onClick={ask} className="btn-ghost flex w-full items-center justify-center gap-2">
        <span aria-hidden="true">🎓</span>
        {t.explain}
      </button>
    );
  return (
    <div className="animate-bubble-pop rounded-xl bg-indigo-500/[0.07] p-3 ring-1 ring-indigo-400/20">
      <div className="mb-1 text-xs font-bold text-indigo-200">♞ Master Kian</div>
      <p dir={dirOf(text)} className="ai-text whitespace-pre-wrap text-sm leading-6 text-slate-100">
        {text ? <BidiContent text={text} /> : <span className="text-slate-400">{t.explaining}</span>}
        {state === 'streaming' && <span className="ms-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-blink bg-indigo-300" />}
      </p>
    </div>
  );
}

/** Whose move it is, as a coloured dot and a sentence. */
export function SideToMove({ fen }) {
  const t = useStrings(PUZZLE_STRINGS);
  // The FEN is before the opponent's move: the solver is the side NOT to move.
  const solverWhite = fen?.split(' ')[1] === 'b';
  return (
    <div className="flex items-center gap-2.5">
      <span className={`h-4 w-4 shrink-0 rounded-full ring-2 ${solverWhite ? 'bg-white ring-slate-300' : 'bg-slate-900 ring-slate-500'}`} />
      <span className="text-sm font-semibold text-slate-100">{fmt(t.findBest, { side: solverWhite ? t.white : t.black })}</span>
    </div>
  );
}

/** Large board column used by every puzzle screen. */
export function BoardColumn({ children }) {
  return <div className="mx-auto w-full" style={{ maxWidth: 'min(100%, calc(100vh - 190px))' }}>{children}</div>;
}

/** Keyboard shortcuts while a puzzle screen is open (ignored while typing). */
export function useKeys(map) {
  const ref = useRef(map);
  ref.current = map;
  useEffect(() => {
    const on = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey || /input|textarea|select/i.test(e.target.tagName)) return;
      const fn = ref.current[e.key.toLowerCase()];
      if (fn) {
        e.preventDefault();
        fn();
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);
}
