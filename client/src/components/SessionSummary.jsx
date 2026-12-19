import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useGameStore } from '../store/gameStore.js';
import { useI18n } from '../lib/useI18n.js';
import { QUALITY, takeawayKey } from '../lib/i18n.js';
import { navigate } from '../lib/router.js';
import { confetti } from '../lib/confetti.js';
import { botById } from '../bots/roster.js';
import { MAX_STARS } from '../bots/botRecord.js';
import { useStrings } from '../lib/strings.js';
import { STAR_STRINGS } from '../bots/starStrings.js';
import { BidiContent, dirOf } from './ui/AiText.jsx';
import { useIsMobile } from '../lib/useMedia.js';

// End-of-game overlay: result, an accuracy ring, a breakdown of move quality,
// the professor's review (Stockfish analysis of every move, explained by the
// LLM), and the adaptive difficulty suggestion.
export default function SessionSummary() {
  const status = useGameStore((s) => s.status);
  const result = useGameStore((s) => s.result);
  const stats = useGameStore((s) => s.stats);
  const suggestion = useGameStore((s) => s.suggestion);
  const applySuggestion = useGameStore((s) => s.applySuggestion);
  const dismissSuggestion = useGameStore((s) => s.dismissSuggestion);
  const newGame = useGameStore((s) => s.newGame);
  const playerColor = useGameStore((s) => s.playerColor);
  const skill = useGameStore((s) => s.skill);
  const review = useGameStore((s) => s.review);
  const history = useGameStore((s) => s.history);
  const { t } = useI18n();
  const [closed, setClosed] = useState(false);
  const mobile = useIsMobile();

  // Re-open for every finished game, however the next one was started.
  useEffect(() => {
    if (status === 'playing') setClosed(false);
  }, [status]);

  if (status !== 'over' || closed) return null;

  const moves = stats.playerMoves || 0;
  const accuracy = moves ? Math.max(0, Math.round(100 - stats.winLossSum / moves)) : 0;
  const avgLoss = moves ? Math.round(stats.cpLossSum / moves) : 0;

  const win = result?.outcome === 'win';
  const loss = result?.outcome === 'loss';
  const title = win ? t.youWin : loss ? t.youLose : t.drawResult;
  const reason =
    result?.reason === 'checkmate'
      ? t.checkmate
      : result?.reason === 'stalemate'
        ? t.stalemate
        : result?.reason === 'resign'
          ? t.resign
          : t.draw;

  const icon = win ? '🏆' : loss ? '🏳️' : '🤝';
  const iconTone = win ? 'bg-emerald-500/20' : loss ? 'bg-red-500/15' : 'bg-slate-500/20';
  const close = () => setClosed(true);
  const again = () => {
    setClosed(false);
    newGame({ playerColor, skill });
  };
  const analyse = () => {
    setClosed(true);
    navigate('/analysis/local');
  };

  const suggestionBox = suggestion && (
    <div className="flex items-center justify-between gap-3 rounded-xl bg-indigo-500/15 p-3 text-sm text-indigo-100 ring-1 ring-indigo-400/20">
      <span>{suggestion === 'up' ? t.difficultyUp : t.difficultyDown}</span>
      <div className="flex shrink-0 gap-2">
        <button onClick={applySuggestion} className="btn-brand px-3 py-1.5 text-xs">
          {suggestion === 'up' ? t.raise : t.lower}
        </button>
        <button onClick={dismissSuggestion} className="btn-ghost px-3 py-1.5 text-xs">
          {t.dismiss}
        </button>
      </div>
    </div>
  );
  const takeaway = (
    <p className="rounded-xl bg-black/30 p-3 text-center text-sm text-slate-300 ring-1 ring-white/5">
      {t.takeaways[takeawayKey(stats, accuracy)]}
    </p>
  );
  const noReview = review.status === 'idle' || review.status === 'skipped';

  // Phones: a bottom sheet. Result in one row, compact numbers, the review
  // folded, and the actions always visible at the bottom.
  if (mobile) {
    return createPortal(
      <div className="fixed inset-0 z-[60] flex flex-col justify-end bg-black/60 backdrop-blur-[2px]" onClick={close}>
        <div
          className="sheet-up flex max-h-[88svh] flex-col rounded-t-3xl bg-ink-800 shadow-card ring-1 ring-white/10"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mx-auto mt-2 h-1 w-10 shrink-0 rounded-full bg-white/20" />
          <div className="flex shrink-0 items-center gap-3 px-4 pb-2 pt-3">
            <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl ${iconTone}`}>{icon}</div>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-xl font-extrabold text-slate-100">{title}</h2>
              <p className="text-xs text-slate-400">{reason}</p>
            </div>
            <button onClick={close} aria-label={t.close} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 active:bg-white/10">
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
                <path d="M2 2l10 10M12 2L2 12" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="thin-scroll flex min-h-0 flex-col gap-3 overflow-y-auto overscroll-contain px-4 pb-3">
            <BotStars compact />
            <div className="flex items-center gap-3 rounded-2xl bg-black/25 p-3 ring-1 ring-white/5">
              <AccuracyRing value={accuracy} label={t.stats.accuracy} size={64} />
              <div className="grid flex-1 grid-cols-5 gap-1">
                {['brilliant', 'good', 'inaccuracy', 'mistake', 'blunder'].map((k) => (
                  <div key={k} className="text-center" title={t.stats[k]}>
                    <div className="text-base leading-6">{QUALITY[k].emoji}</div>
                    <div className="fa-num text-sm font-bold text-slate-100">{stats[k] || 0}</div>
                  </div>
                ))}
              </div>
            </div>
            <p className="fa-num -mt-1 text-center text-[11px] text-slate-500">
              {t.stats.avgLoss}: <b className="text-slate-300">{avgLoss}</b>
            </p>
            {noReview ? takeaway : <Review review={review} t={t} foldable />}
            {suggestionBox}
          </div>

          <div className="shrink-0 border-t border-white/5 p-3 pb-[calc(12px+env(safe-area-inset-bottom))]">
            <div className="flex gap-2">
              <button onClick={again} className="btn-primary flex-1 py-3">
                {t.playAgain}
              </button>
              {history.length >= 4 && (
                <button onClick={analyse} className="btn-brand flex-1 py-3">
                  🔬 {t.analyzeMoveByMove}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>,
      document.body
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="animate-scale-in thin-scroll max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-ink-800 p-6 shadow-card ring-1 ring-white/10">
        <div className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${iconTone}`}>{icon}</div>
        <h2 className="text-center text-2xl font-extrabold text-slate-100">{title}</h2>
        <p className="mb-5 mt-1 text-center text-sm text-slate-400">{reason}</p>

        <div className="mb-5">
          <BotStars />
        </div>

        {/* accuracy ring + avg loss */}
        <div className="mb-5 flex items-center justify-center gap-8">
          <AccuracyRing value={accuracy} label={t.stats.accuracy} />
          <div className="text-center">
            <div className="fa-num text-3xl font-extrabold text-slate-100">{avgLoss}</div>
            <div className="mt-1 max-w-[130px] text-xs text-slate-400">{t.stats.avgLoss}</div>
          </div>
        </div>

        {/* quality breakdown */}
        <div className="mb-5 grid grid-cols-5 gap-2">
          {['brilliant', 'good', 'inaccuracy', 'mistake', 'blunder'].map((k) => (
            <div key={k} className="rounded-xl bg-black/30 p-2 text-center ring-1 ring-white/5">
              <div className="text-lg">{QUALITY[k].emoji}</div>
              <div className="fa-num text-lg font-bold text-slate-100">{stats[k] || 0}</div>
              <div className="text-[10px] text-slate-500">{t.stats[k]}</div>
            </div>
          ))}
        </div>

        <div className="mb-5">{noReview ? takeaway : <Review review={review} t={t} />}</div>
        {suggestionBox && <div className="mb-4">{suggestionBox}</div>}

        {history.length >= 4 && (
          <button onClick={analyse} className="btn-brand mb-2 w-full py-3">
            🔬 {t.analyzeMoveByMove}
          </button>
        )}

        <div className="flex gap-2">
          <button onClick={again} className="btn-primary flex-1 py-3">
            {t.playAgain}
          </button>
          <button onClick={close} className="btn-ghost py-3">
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

function AccuracyRing({ value, label, size = 92 }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const dash = (value / 100) * c;
  const tone = value >= 80 ? '#34d399' : value >= 55 ? '#818cf8' : '#fbbf24';
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={tone}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c}`}
          style={{ transition: 'stroke-dasharray 0.8s ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`fa-num font-extrabold text-slate-100 ${size < 80 ? 'text-base' : 'text-2xl'}`}>{value}%</span>
        <span className={`text-slate-400 ${size < 80 ? 'text-[9px]' : 'text-[10px]'}`}>{label}</span>
      </div>
    </div>
  );
}

function Review({ review, t, foldable = false }) {
  const pct = review.total ? Math.round((review.done / review.total) * 100) : 0;
  const [open, setOpen] = useState(!foldable);
  const busy = review.status === 'analyzing' || review.status === 'writing';
  if (foldable && !open) {
    return (
      <button onClick={() => setOpen(true)} className="flex w-full items-center gap-2 rounded-2xl bg-black/30 p-3 text-start ring-1 ring-white/5 active:bg-black/40">
        <span>🎓</span>
        <span className="flex-1 text-sm font-extrabold text-slate-100">{t.reviewTitle}</span>
        {busy && <span className="fa-num text-xs text-indigo-300">{review.status === 'analyzing' ? `${pct}%` : '…'}</span>}
        <svg width="12" height="12" viewBox="0 0 12 12" className="text-slate-400" aria-hidden="true">
          <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </button>
    );
  }
  return (
    <div className="rounded-2xl bg-black/30 p-4 ring-1 ring-white/5">
      <button
        onClick={() => foldable && setOpen(false)}
        className={`mb-2 flex w-full items-center gap-2 text-start text-sm font-extrabold text-slate-100 ${foldable ? '' : 'cursor-default'}`}
      >
        <span>🎓</span> <span className="flex-1">{t.reviewTitle}</span>
        {foldable && (
          <svg width="12" height="12" viewBox="0 0 12 12" className="rotate-180 text-slate-400" aria-hidden="true">
            <path d="M3 4.5l3 3 3-3" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {review.status === 'analyzing' && (
        <div>
          <p className="fa-num mb-2 text-xs text-slate-400">
            {t.reviewAnalyzing.replace('{n}', review.done).replace('{total}', review.total)}
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-indigo-400 transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>
      )}

      {review.keyMoments?.length > 0 && (
        <div className="mb-3">
          <div className="panel-label">{t.keyMoments}</div>
          <ul className="flex flex-col gap-1" dir="ltr">
            {review.keyMoments.map((m) => (
              <li key={m.ply} className="flex items-center gap-2 text-xs text-slate-300">
                <span>{QUALITY[m.quality].emoji}</span>
                <span className={`font-mono font-bold ${m.byLearner ? 'text-slate-100' : 'text-slate-500'}`}>
                  {m.moveNumber}
                  {m.color === 'w' ? '.' : '...'} {m.san}
                </span>
                {m.bestSan && m.bestSan !== m.san && (
                  <span className="text-slate-500">→ {t.bestWas.replace('{best}', m.bestSan)}</span>
                )}
                <span className="ms-auto font-mono text-slate-500">
                  {m.evalBefore} → {m.evalAfter}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {review.status === 'writing' && !review.text && <p className="text-xs text-slate-400">{t.reviewWriting}</p>}
      {review.text && (
        <p dir={dirOf(review.text)} className="ai-text whitespace-pre-wrap text-[14px] leading-7 text-slate-100">
          <BidiContent text={review.text} />
          {review.status === 'writing' && (
            <span className="ml-0.5 inline-block h-4 w-1.5 translate-y-0.5 animate-blink rounded-sm bg-indigo-300" />
          )}
        </p>
      )}
      {review.status === 'error' && <p className="text-sm text-red-300">{review.error}</p>}
    </div>
  );
}

// Stars earned against a bot (★ win, ★★ no hints/takebacks, ★★★ no help at all).
function BotStars({ compact = false }) {
  const botId = useGameStore((s) => s.botId);
  const stars = useGameStore((s) => s.botStars);
  const bs = useStrings(STAR_STRINGS);
  const bot = botById(botId);
  useEffect(() => {
    if (stars?.improved) confetti({ count: 60 + stars.earned * 40, colors: ['#fbbf24', '#f59e0b', '#fde68a', '#ffffff'] });
  }, [stars]);
  if (!bot || !stars) return null;
  const { earned, improved, record, assist } = stars;
  let tip = null;
  if (earned === 0) tip = bs.starTipWin;
  else if (earned === 1) tip = assist?.hints ? bs.starTipNoHints : bs.starTipNoTakebacks;
  else if (earned === 2) tip = bs.starTipSilent;
  return (
    <div className={`rounded-2xl bg-amber-400/[0.07] text-center ring-1 ring-amber-400/20 ${compact ? 'p-3' : 'p-4'}`}>
      <div className="flex justify-center gap-2" dir="ltr">
        {Array.from({ length: MAX_STARS }, (_, i) => (
          <Star key={i} on={i < earned} delay={i * 220} size={compact ? 28 : 38} />
        ))}
      </div>
      <p className={`mt-1.5 font-bold text-slate-100 ${compact ? 'text-[13px]' : 'text-sm'}`}>
        {earned ? (improved ? bs.starsNewBest : bs.starsEarned).replace('{n}', earned).replace('{name}', bot.name) : bs.starsNone.replace('{name}', bot.name)}
      </p>
      <p className="mt-0.5 text-xs text-slate-400">
        {bs.starsBest.replace('{n}', record.stars).replace('{max}', MAX_STARS)}
        {tip && <> · {tip}</>}
      </p>
    </div>
  );
}

export function Star({ on, size = 16, delay = 0 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={on ? 'pop-in' : ''}
      style={{ animationDelay: `${delay}ms`, filter: on ? 'drop-shadow(0 2px 6px rgba(245,158,11,.55))' : undefined }}
      aria-hidden="true"
    >
      <path
        d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z"
        fill={on ? '#fbbf24' : 'none'}
        stroke={on ? '#d97706' : 'rgb(var(--slate-500))'}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}
