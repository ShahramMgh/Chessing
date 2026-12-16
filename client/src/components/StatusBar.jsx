import { useGameStore } from '../store/gameStore.js';
import { useI18n } from '../lib/useI18n.js';

// Compact status strip: whose turn it is, whether the engine is thinking, and
// whether the engine is still loading.
export default function StatusBar() {
  const status = useGameStore((s) => s.status);
  const thinking = useGameStore((s) => s.thinking);
  const engineReady = useGameStore((s) => s.engineReady);
  const engineError = useGameStore((s) => s.engineError);
  const playerColor = useGameStore((s) => s.playerColor);
  const fen = useGameStore((s) => s.fen);
  const opening = useGameStore((s) => s.opening);
  const book = useGameStore((s) => s.book);
  const { t } = useI18n();

  const turn = fen.split(' ')[1];
  const yourTurn = turn === playerColor && status === 'playing';

  let text;
  if (!engineReady && !engineError) text = t.engineLoading;
  else if (engineError) text = t.engineError;
  else if (status === 'over') text = t.gameOver;
  else if (status === 'menu') text = t.setupPrompt;
  else if (thinking) text = t.thinking;
  else text = yourTurn ? t.yourTurn : t.engineTurn;

  const loading = !engineReady && !engineError;
  const dot =
    loading || thinking
      ? 'bg-amber-400 animate-pulse'
      : engineError
        ? 'bg-red-400'
        : yourTurn
          ? 'bg-emerald-400'
          : 'bg-slate-500';

  const bookText = !book
    ? null
    : book.status === 'in'
      ? t.bookProgress.replace('{n}', book.index).replace('{total}', book.total)
      : book.status === 'done'
        ? t.bookDone
        : t.outOfBook;

  return (
    <div className="flex min-w-0 max-w-full flex-nowrap items-center justify-center gap-2">
      <StatusPill dot={dot} glow={yourTurn && !thinking} text={text} />
      {(opening || bookText) && (
        <div className="inline-flex min-w-0 items-center gap-2 rounded-full bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-200 ring-1 ring-amber-400/25">
          <span>📖</span>
          {opening && (
            <span dir="ltr" className="min-w-0 truncate" title={opening.name}>
              {opening.name} <span className="font-mono text-amber-300/70">{opening.eco}</span>
            </span>
          )}
          {bookText && (
            <span
              className={`shrink-0 whitespace-nowrap rounded-md px-1.5 py-0.5 ${
                book.status === 'left' ? 'bg-red-500/20 text-red-200' : 'bg-amber-400/15 text-amber-100'
              }`}
            >
              {bookText}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

function StatusPill({ dot, glow, text }) {
  return (
    <div className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full bg-ink-800/70 px-4 py-2 text-sm font-medium text-slate-200 ring-1 ring-white/10 backdrop-blur">
      <span
        className={`h-2.5 w-2.5 rounded-full ${dot} ${
          glow ? 'shadow-[0_0_10px_2px_rgba(52,211,153,0.6)]' : ''
        }`}
      />
      <span>{text}</span>
    </div>
  );
}
