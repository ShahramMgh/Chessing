// Puzzles: rated (adaptive), themes, streak, rush and the daily puzzle.
//   #/puzzles                 rated
//   #/puzzles/themes          theme grid
//   #/puzzles/theme/<key>     practise one theme
//   #/puzzles/streak | rush | daily
import { useEffect } from 'react';
import { useStrings } from '../lib/strings.js';
import { navigate } from '../lib/router.js';
import { useAuthStore } from '../store/authStore.js';
import { usePuzzleStore } from '../puzzles/puzzleStore.js';
import { PUZZLE_STRINGS } from '../puzzles/strings.js';
import PuzzleSession from '../puzzles/PuzzleSession.jsx';
import ThemeGrid from '../puzzles/ThemeGrid.jsx';
import RunMode from '../puzzles/RunModes.jsx';

const MODES = [
  ['rated', '🎯', '/puzzles'],
  ['themes', '🧩', '/puzzles/themes'],
  ['streak', '🔥', '/puzzles/streak'],
  ['rush', '⚡', '/puzzles/rush'],
  ['daily', '📅', '/puzzles/daily'],
];

export default function Puzzles({ mode, arg }) {
  const t = useStrings(PUZZLE_STRINGS);
  const userId = useAuthStore((s) => s.user?.id);
  const authLoaded = useAuthStore((s) => s.loaded);
  const load = usePuzzleStore((s) => s.load);

  // (Re)load the rating when the account changes (sign in / out).
  useEffect(() => {
    if (authLoaded) load();
  }, [authLoaded, userId, load]);

  const active = mode === 'theme' ? 'themes' : MODES.some(([k]) => k === mode) ? mode : 'rated';

  // Wait for the session check so the first puzzle uses the right rating.
  let body;
  if (!authLoaded) body = <div className="panel animate-pulse p-10 text-center text-slate-400">{t.loading}</div>;
  else if (mode === 'themes') body = <ThemeGrid />;
  else if (mode === 'theme' && arg) body = <PuzzleSession key={`theme-${arg}`} kind="theme" theme={arg} />;
  else if (mode === 'streak' || mode === 'rush') body = <RunMode key={mode} kind={mode} />;
  else if (mode === 'daily') body = <PuzzleSession key="daily" kind="daily" />;
  else body = <PuzzleSession key="rated" kind="rated" />;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">🧩 {t.title}</h1>
          <p className="mt-1 text-sm text-slate-400">{t.modeHints[active] || t.subtitle}</p>
        </div>
        <nav className="thin-scroll flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-ink-800/70 p-1 ring-1 ring-white/10" aria-label={t.title}>
          {MODES.map(([key, icon, path]) => (
            <button
              key={key}
              onClick={() => navigate(path)}
              aria-current={active === key ? 'page' : undefined}
              className={`flex items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                active === key ? 'bg-gradient-to-b from-indigo-400 to-indigo-500 text-snow shadow-glow' : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              <span aria-hidden="true">{icon}</span>
              {t.modes[key]}
            </button>
          ))}
        </nav>
      </div>
      {body}
    </div>
  );
}
