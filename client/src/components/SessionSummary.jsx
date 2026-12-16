import { useEffect, useState } from 'react';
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

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="animate-scale-in thin-scroll max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-ink-800 p-6 shadow-card ring-1 ring-white/10">
        <div
          className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-2xl ${
            win ? 'bg-emerald-500/20' : loss ? 'bg-red-500/15' : 'bg-slate-500/20'
          }`}
        >
          {win ? '🏆' : '🤝'}
        </div>
        <h2 className="text-center text-2xl font-extrabold text-slate-100">{title}</h2>
        <p className="mb-5 mt-1 text-center text-sm text-slate-400">{reason}</p>

        <BotStars />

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

        {review.status === 'idle' || review.status === 'skipped' ? (
          <p className="mb-5 rounded-xl bg-black/30 p-3 text-center text-sm text-slate-300 ring-1 ring-white/5">
            {t.takeaways[takeawayKey(stats, accuracy)]}
          </p>
        ) : (
          <Review review={review} t={t} />
        )}

        {suggestion && (
          <div className="mb-4 flex items-center justify-between gap-3 rounded-xl bg-indigo-500/15 p-3 text-sm text-indigo-100 ring-1 ring-indigo-400/20">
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
        )}

        {history.length >= 4 && (
          <button
            onClick={() => {
              setClosed(true);
              navigate('/analysis/local');
            }}
            className="btn-brand mb-2 w-full py-3"
          >
            🔬 {t.analyzeMoveByMove}
          </button>
        )}

        <div className="flex gap-2">
          <button
            onClick={() => {
              setClosed(false);
              newGame({ playerColor, skill });
            }}
            className="btn-primary flex-1 py-3"
          >
            {t.playAgain}
          </button>
          <button onClick={() => setClosed(true)} className="btn-ghost py-3">
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
}

function AccuracyRing({ value, label }) {
  const r = 34;
  const c = 2 * Math.PI * r;
  const dash = (value / 100) * c;
  const tone = value >= 80 ? '#34d399' : value >= 55 ? '#818cf8' : '#fbbf24';
  return (
    <div className="relative h-[92px] w-[92px]">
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
        <span className="fa-num text-2xl font-extrabold text-slate-100">{value}%</span>
        <span className="text-[10px] text-slate-400">{label}</span>
      </div>
    </div>
  );
}

function Review({ review, t }) {
  const pct = review.total ? Math.round((review.done / review.total) * 100) : 0;
  return (
    <div className="mb-5 rounded-2xl bg-black/30 p-4 ring-1 ring-white/5">
      <div className="mb-2 flex items-center gap-2 text-sm font-extrabold text-slate-100">
        <span>🎓</span> {t.reviewTitle}
      </div>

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
function BotStars() {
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
    <div className="mb-5 rounded-2xl bg-amber-400/[0.07] p-4 text-center ring-1 ring-amber-400/20">
      <div className="flex justify-center gap-2" dir="ltr">
        {Array.from({ length: MAX_STARS }, (_, i) => (
          <Star key={i} on={i < earned} delay={i * 220} size={38} />
        ))}
      </div>
      <p className="mt-2 text-sm font-bold text-slate-100">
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
