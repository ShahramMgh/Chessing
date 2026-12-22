import { useGameStore } from '../store/gameStore.js';
import { useI18n } from '../lib/useI18n.js';
import { useDrawStore } from '../store/drawStore.js';
import DrawTools from './DrawTools.jsx';

// A compact action bar under the board: take back a move, ask for a hint or
// for the opponent's threats (both on demand only), and toggle move sounds.
export default function BoardToolbar({ compact = false, iconOnly = false }) {
  const status = useGameStore((s) => s.status);
  const thinking = useGameStore((s) => s.thinking);
  const engineReady = useGameStore((s) => s.engineReady);
  const playerColor = useGameStore((s) => s.playerColor);
  const fen = useGameStore((s) => s.fen);
  const historyLen = useGameStore((s) => s.history.length);
  const soundOn = useGameStore((s) => s.soundOn);
  const takeback = useGameStore((s) => s.takeback);
  const hint = useGameStore((s) => s.hint);
  const showThreats = useGameStore((s) => s.showThreats);
  const threatOn = useGameStore((s) => !!s.threat && !s.threat.none);
  const hintOn = useGameStore((s) => !!s.hintArrow);
  const setSoundOn = useGameStore((s) => s.setSoundOn);
  const pen = useDrawStore((s) => s.pen);
  const { t } = useI18n();

  const yourTurn = status === 'playing' && !thinking && fen.split(' ')[1] === playerColor;
  const canUndo = status === 'playing' && !thinking && historyLen >= 2;

  return (
    <div
      className={`flex w-fit items-center rounded-2xl ring-1 ring-white/10 ${iconOnly ? 'gap-0.5 bg-ink-800/60 p-0.5' : 'mx-auto gap-1 bg-ink-800/70 p-1 backdrop-blur'}`}
      dir="ltr"
    >
      {pen ? (
        <DrawTools fen={fen} size={iconOnly ? 'sm' : 'md'} />
      ) : (
      <>
      <Btn onClick={takeback} disabled={!canUndo} icon="↩︎" label={iconOnly ? '' : t.undo} title={t.undo} compact={compact} iconOnly={iconOnly} />
      <Btn onClick={hint} disabled={!yourTurn || !engineReady} icon="💡" label={iconOnly ? '' : t.hint} title={t.hint} tone="accent" on={hintOn} compact={compact} iconOnly={iconOnly} />
      <Btn onClick={showThreats} disabled={!yourTurn || !engineReady} icon="⚠️" label={iconOnly ? '' : t.threats} title={t.threatsHint} tone="danger" on={threatOn} compact={compact} iconOnly={iconOnly} />
      <span className="mx-0.5 h-5 w-px bg-white/10" />
      <Btn on={soundOn} onClick={() => setSoundOn(!soundOn)} icon={soundOn ? '🔊' : '🔇'} label={compact || iconOnly ? '' : t.sound} title={t.sound} tone="toggle" compact={compact} iconOnly={iconOnly} />
      <DrawTools fen={fen} size={iconOnly ? 'sm' : 'md'} />
      </>
      )}
    </div>
  );
}

function Btn({ onClick, disabled, icon, label, tone, on, title, compact, iconOnly }) {
  let cls = 'text-slate-200 hover:bg-white/[0.07]';
  if (tone === 'accent') cls = on ? 'bg-emerald-500/20 text-emerald-100' : 'text-emerald-200 hover:bg-emerald-500/15';
  else if (tone === 'danger') cls = on ? 'bg-red-500/20 text-red-100' : 'text-red-200 hover:bg-red-500/15';
  else if (tone === 'toggle')
    cls = on ? 'bg-indigo-500/20 text-indigo-200' : 'text-slate-400 hover:bg-white/[0.07]';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title || label}
      aria-label={title || label}
      aria-pressed={on === undefined ? undefined : !!on}
      className={`inline-flex items-center gap-1.5 rounded-xl font-semibold transition active:translate-y-px disabled:opacity-35 ${iconOnly ? 'h-9 w-9 justify-center text-base' : compact ? 'px-3 py-2 text-[13px]' : 'px-3 py-1.5 text-xs'} ${cls}`}
    >
      <span aria-hidden>{icon}</span>
      {label}
    </button>
  );
}
