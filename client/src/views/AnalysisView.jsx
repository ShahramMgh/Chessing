import { useEffect, useMemo, useState } from 'react';
import { useI18n } from '../lib/useI18n.js';
import { navigate } from '../lib/router.js';
import { api } from '../lib/api.js';
import { QUALITY } from '../lib/i18n.js';
import { useAnalysisStore } from '../store/analysisStore.js';
import { useGameStore, loadLastGame } from '../store/gameStore.js';
import { useAuthStore } from '../store/authStore.js';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import EvalBarView from '../components/ui/EvalBarView.jsx';
import EvalGraph from '../components/EvalGraph.jsx';
import { useStrings } from '../lib/strings.js';
import { PROFILE_STRINGS } from './profile/strings.js';
import { DepthSwitch } from '../components/SettingsMenu.jsx';
import { resultLabel } from './OnlineGame.jsx';

// Move-by-move analysis board for a finished game (training or online).
export default function AnalysisView({ kind, id }) {
  const { t } = useI18n();
  const a = useAnalysisStore();
  const depth = useGameStore((s) => s.depth);
  const me = useAuthStore((s) => s.user);
  const [tab, setTab] = useState('moves');
  const [flip, setFlip] = useState(false);
  const [loadError, setLoadError] = useState(null);

  // Load the game (re-run the Stockfish pass if the coaching depth changes).
  useEffect(() => {
    let cancelled = false;
    setLoadError(null);
    (async () => {
      if (kind === 'online') {
        try {
          const g = await api(`/api/games/${id}`);
          if (cancelled) return;
          if (g.status === 'active') return setLoadError(t.online.engineOff);
          const learnerColor = me?.id === g.black.id ? 'b' : me?.id === g.white.id ? 'w' : null;
          const outcome = !g.result
            ? '?'
            : g.result === '1/2-1/2'
              ? 'draw'
              : (g.result === '1-0') === (learnerColor !== 'b')
                ? 'win'
                : 'loss';
          a.open({
            source: { kind, id },
            moves: g.moves,
            meta: {
              white: `${g.white.username} (${g.white.rating})`,
              black: `${g.black.username} (${g.black.rating})`,
              resultText: resultLabel(t, g.result, g.reason),
              learnerColor,
              learnerResult: { outcome, reason: g.reason },
              opponentName: learnerColor === 'b' ? g.white.username : g.black.username,
              review: '',
            },
          });
        } catch {
          if (!cancelled) setLoadError(t.online.notFound);
        }
        return;
      }
      // A saved training game (from a profile).
      if (kind === 'training') {
        try {
          const g = await api(`/api/training-games/${id}`);
          if (cancelled) return;
          const own = me?.username?.toLowerCase() === g.username.toLowerCase();
          const learnerColor = g.color;
          const name = own ? t.player : g.username;
          a.open({
            source: { kind, id },
            moves: g.moves,
            meta: {
              white: learnerColor === 'w' ? name : `Stockfish ${g.level ?? ''}`,
              black: learnerColor === 'b' ? name : `Stockfish ${g.level ?? ''}`,
              resultText: { win: t.youWin, loss: t.youLose, draw: t.drawResult }[g.result] || '',
              learnerColor,
              learnerResult: { outcome: g.result, reason: g.reason },
              opponentName: `Stockfish level ${g.level}`,
              review: '',
            },
          });
        } catch {
          if (!cancelled) setLoadError(t.online.notFound);
        }
        return;
      }
      // Local: the current finished training game (reuse its analysis) or the last saved one.
      const gs = useGameStore.getState();
      const fresh = gs.status === 'over' && gs.review.analysis && gs.review.analysis.moves.length === gs.history.length;
      const last = fresh ? null : loadLastGame();
      const moves = fresh ? gs.history.map((h) => h.san) : last?.moves;
      if (!moves?.length) return setLoadError(t.home.noGames);
      const color = fresh ? gs.playerColor : last.playerColor;
      const result = fresh ? gs.result : last.result;
      const skill = fresh ? gs.skill : last.skill;
      a.open({
        source: { kind: 'local' },
        moves,
        precomputed: fresh && gs.depth === depth ? gs.review.analysis : null,
        meta: {
          white: color === 'w' ? t.player : `Stockfish ${skill ?? ''}`,
          black: color === 'b' ? t.player : `Stockfish ${skill ?? ''}`,
          resultText: result ? { win: t.youWin, loss: t.youLose, draw: t.drawResult }[result.outcome] : '',
          learnerColor: color,
          learnerResult: result,
          opponentName: `Stockfish level ${skill}`,
          review: fresh ? gs.review.text : last?.review || '',
        },
      });
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, id, depth]);

  // Keyboard navigation.
  useEffect(() => {
    const on = (e) => {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === 'ArrowRight') useAnalysisStore.getState().next();
      else if (e.key === 'ArrowLeft') useAnalysisStore.getState().prev();
      else if (e.key === 'Home') useAnalysisStore.getState().goto(0);
      else if (e.key === 'End') useAnalysisStore.getState().goto(Infinity);
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  const m = a.analysis && a.ply > 0 ? a.analysis.moves[a.ply - 1] : null;
  const fen = a.boardFen();
  const learner = a.meta?.learnerColor;
  const orientation = (learner === 'b') !== flip ? 'black' : 'white';

  const arrows = useMemo(() => {
    if (!m || a.variation) return [];
    const out = [];
    if (!m.isBest && m.bestUci) out.push([m.bestUci.slice(0, 2), m.bestUci.slice(2, 4), 'rgba(34,197,94,0.9)']);
    return out;
  }, [m, a.variation]);

  // Eval shown on the bar: the selected position (or the start).
  const barCp = a.analysis ? (a.analysis.whiteCurve[a.ply] ?? 0) * 100 : 0;

  if (loadError) {
    return (
      <div className="panel mx-auto max-w-md p-8 text-center text-slate-300">
        <p>{loadError}</p>
        <button onClick={() => navigate('/')} className="btn-ghost mt-4">
          {t.nav.home}
        </button>
      </div>
    );
  }

  return (
    <div className="grid animate-fade-up items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      {/* board column */}
      <div className="mx-auto w-full" style={{ maxWidth: 'min(100%, calc(100vh - 190px))' }}>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 px-1">
          <div>
            <h1 className="text-lg font-extrabold text-slate-100">🔬 {t.analysis.title}</h1>
            <p className="text-xs text-slate-400" dir="auto">
              {a.meta?.white} – {a.meta?.black}
              {a.meta?.resultText ? ` · ${a.meta.resultText}` : ''}
              {a.meta?.opening ? ` · ${a.meta.opening.name} (${a.meta.opening.eco})` : ''}
            </p>
          </div>
          <DepthSwitch compact />
        </div>

        <div className="flex items-stretch gap-3" dir="ltr">
          <EvalBarView cp={barCp} mate={null} flip={orientation === 'black'} t={t} />
          <div className="relative min-w-0 flex-1">
            {a.variation && (
              <div className="absolute inset-x-2 top-2 z-10 flex items-center justify-between rounded-xl bg-indigo-600/90 px-3 py-1.5 text-xs font-semibold text-white shadow-toast">
                <span>{t.analysis.lines}</span>
                <button onClick={a.exitVariation} className="rounded-md bg-white/20 px-2 py-0.5">
                  {t.analysis.backToGame}
                </button>
              </div>
            )}
            <ChessBoardView
              fen={fen}
              orientation={orientation}
              arrows={arrows}
              lastMove={m && !a.variation ? { from: m.from, to: m.to } : null}
            />
          </div>
        </div>

        {/* navigation */}
        <div className="mt-3 flex items-center justify-center gap-1" dir="ltr">
          {[
            ['⏮', () => a.goto(0)],
            ['◀', a.prev],
            ['▶', a.next],
            ['⏭', () => a.goto(Infinity)],
          ].map(([icon, fn]) => (
            <button key={icon} onClick={fn} className="btn-ghost w-14 py-2">
              {icon}
            </button>
          ))}
          <button onClick={() => setFlip(!flip)} title={t.analysis.flip} className="btn-ghost ms-2 py-2">
            ⇅
          </button>
          <button onClick={a.nextMistake} className="btn-ghost ms-2 py-2 text-xs">
            ❗ {t.analysis.nextMistake}
          </button>
        </div>
        <p className="mt-1 text-center text-[11px] text-slate-500">{t.analysis.keys}</p>

        <div className="mt-3">
          {a.status === 'analyzing' && (
            <div className="rounded-xl bg-slate-900 p-4 ring-1 ring-white/10">
              <p className="fa-num mb-2 text-xs text-slate-400">
                {t.reviewAnalyzing.replace('{n}', a.progress.done).replace('{total}', a.progress.total || '…')}
              </p>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-indigo-400 transition-all"
                  style={{ width: `${a.progress.total ? (a.progress.done / a.progress.total) * 100 : 0}%` }}
                />
              </div>
            </div>
          )}
          {a.analysis && (
            <EvalGraph curve={a.analysis.whiteCurve} moves={a.analysis.moves} ply={a.ply} onSelect={a.goto} />
          )}
        </div>
      </div>

      {/* side panel */}
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-ink-800/70 p-1 ring-1 ring-white/10">
          {['moves', 'summary'].map((k) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`rounded-lg py-2 text-sm font-bold ${tab === k ? 'bg-white/10 text-white' : 'text-slate-400'}`}
            >
              {t.analysis[k]}
            </button>
          ))}
        </div>

        {tab === 'moves' ? (
          <>
            <MoveCard a={a} m={m} t={t} depth={depth} />
            <MoveGrid a={a} t={t} />
          </>
        ) : (
          <Summary a={a} t={t} />
        )}
      </div>
    </div>
  );
}

function MoveCard({ a, m, t, depth }) {
  if (!a.analysis) return null;
  if (!m) return <div className="panel p-4 text-sm text-slate-400">{t.analysis.pickMove}</div>;
  const q = QUALITY[m.quality];
  const exp = a.explanations[a.ply];
  const deep = a.deepLines[a.ply];
  return (
    <div className="panel p-4">
      <div className="flex items-center gap-2" dir="ltr">
        <span className="font-mono text-lg font-extrabold text-slate-100">
          {m.moveNumber}
          {m.color === 'w' ? '.' : '...'} {m.san}
        </span>
        <span className="rounded-md px-2 py-0.5 text-xs font-bold" style={{ background: `${q.color}26`, color: q.color }}>
          {q.emoji} {t.moveQuality[m.quality]}
        </span>
        <span className="fa-num ms-auto font-mono text-xs text-slate-400">
          {m.evalBefore} → {m.evalAfter}
        </span>
      </div>

      {!m.isBest && m.bestSan && (
        <div className="mt-3 rounded-xl bg-emerald-500/10 p-3 ring-1 ring-emerald-400/20">
          <div className="text-xs font-bold text-emerald-300">
            {t.analysis.best}: <span className="font-mono">{m.bestSan}</span>
          </div>
          <LineChips line={m.bestLineSan} onShow={(k) => a.showVariation(a.ply, m.bestLineSan, k)} />
        </div>
      )}

      {depth === 'deep' && (
        <div className="mt-3">
          <div className="panel-label">{t.analysis.lines}</div>
          {!deep ? (
            <p className="text-xs text-slate-500">{t.analysis.deepLooking}</p>
          ) : (
            <ul className="flex flex-col gap-2">
              {deep.map((l, i) => (
                <li key={i} className="rounded-lg bg-black/25 p-2">
                  <div className="flex items-center gap-2 text-xs" dir="ltr">
                    <span className="fa-num w-12 font-mono font-bold text-slate-200">{l.evalText}</span>
                    <LineChips line={l.lineSan} onShow={(k) => a.showVariation(a.ply, l.lineSan, k)} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-3">
        {exp?.text ? (
          <p className="whitespace-pre-wrap rounded-xl bg-indigo-500/10 p-3 text-[14px] leading-7 text-slate-100 ring-1 ring-indigo-400/20">
            <span className="mb-1 block text-xs font-bold text-indigo-300">♞ {t.coachName}</span>
            {exp.text}
            {exp.streaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-blink rounded-sm bg-indigo-300" />}
          </p>
        ) : (
          <button onClick={() => a.explain()} disabled={exp?.streaming} className="btn-brand w-full">
            {exp?.streaming ? t.coachThinking : `♞ ${t.analysis.explain}`}
          </button>
        )}
        {exp?.error && <p className="mt-2 text-xs text-red-300">{t.coachError}</p>}
      </div>
    </div>
  );
}

function LineChips({ line = [], onShow }) {
  return (
    <div className="mt-1 flex flex-wrap gap-1" dir="ltr">
      {line.map((san, i) => (
        <button
          key={i}
          onClick={() => onShow(i + 1)}
          className="rounded-md bg-white/5 px-1.5 py-0.5 font-mono text-xs text-slate-200 hover:bg-white/15"
        >
          {san}
        </button>
      ))}
    </div>
  );
}

function MoveGrid({ a, t }) {
  if (!a.analysis) return null;
  const moves = a.analysis.moves;
  const rows = [];
  for (let i = 0; i < moves.length; i += 2) rows.push([moves[i], moves[i + 1]]);
  return (
    <div className="panel max-h-[340px] overflow-y-auto p-3 thin-scroll">
      <div className="panel-label px-1">{t.analysis.moves}</div>
      <table className="w-full text-sm" dir="ltr">
        <tbody>
          {rows.map(([w, b], r) => (
            <tr key={r} className="odd:bg-white/[0.03]">
              <td className="fa-num w-8 py-0.5 pl-2 text-xs text-slate-500">{r + 1}.</td>
              {[w, b].map((mv, k) =>
                mv ? (
                  <td key={k} className="py-0.5 pe-1">
                    <button
                      onClick={() => a.goto(mv.ply)}
                      className={`flex w-full items-center gap-1 rounded-md px-1.5 py-0.5 text-start font-semibold ${
                        a.ply === mv.ply && !a.variation ? 'bg-indigo-500/30 text-white' : 'text-slate-200 hover:bg-white/10'
                      }`}
                    >
                      {mv.san}
                      {mv.quality !== 'good' && <span className="text-xs">{QUALITY[mv.quality].emoji}</span>}
                    </button>
                  </td>
                ) : (
                  <td key={k} />
                )
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AccuracyRing({ value, size = 76 }) {
  const r = (size - 8) / 2;
  const C = 2 * Math.PI * r;
  const color = value >= 85 ? '#0aac23' : value >= 70 ? 'rgb(var(--accent-400))' : value >= 55 ? '#fbb315' : '#dc3c3d';
  return (
    <svg width={size} height={size} role="img" aria-label={`${value}%`}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="6" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={`${(value / 100) * C} ${C}`}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
        style={{ transition: 'stroke-dasharray .8s ease' }}
      />
      <text x="50%" y="54%" textAnchor="middle" dominantBaseline="middle" className="fill-white text-[17px] font-extrabold">
        {value}
      </text>
    </svg>
  );
}

// Game report: accuracy, move-quality counts and accuracy per phase for both sides.
function Summary({ a, t }) {
  const ps = useStrings(PROFILE_STRINGS);
  if (!a.analysis) return null;
  const s = a.analysis.statsBySide;
  const rows = [
    ['brilliant', '✨', '#14b8a6'],
    ['good', '👍', '#0aac23'],
    ['inaccuracy', '?!', '#fbb315'],
    ['mistake', '?', '#f18a59'],
    ['blunder', '??', '#dc3c3d'],
  ];
  const phaseIcon = (v) => (v == null ? '—' : v >= 85 ? '★' : v >= 65 ? '●' : '▼');
  const phaseColor = (v) => (v == null ? '#64748b' : v >= 85 ? '#0aac23' : v >= 65 ? 'rgb(var(--accent-300))' : '#f18a59');
  return (
    <div className="panel flex flex-col gap-4 p-4">
      <div className="grid grid-cols-2 gap-3">
        {[
          ['w', a.meta?.white],
          ['b', a.meta?.black],
        ].map(([side, name]) => (
          <div key={side} className="flex flex-col items-center gap-1 rounded-xl bg-black/25 p-3 text-center ring-1 ring-white/5">
            <div className="flex max-w-full items-center gap-1.5 truncate text-xs text-slate-300">
              <span className={`h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-white/40 ${side === 'w' ? 'bg-slate-100' : 'bg-slate-900'}`} />
              <span className="truncate">{name}</span>
            </div>
            <AccuracyRing value={s[side].accuracy} />
            <div className="text-[10px] uppercase tracking-wider text-slate-500">{t.analysis.accuracy}</div>
          </div>
        ))}
      </div>

      <table className="w-full text-sm">
        <tbody>
          {rows.map(([k, icon, color]) => (
            <tr key={k} className="border-t border-white/5">
              <td className="fa-num w-12 py-1.5 text-center font-bold text-white">{s.w[k]}</td>
              <td className="py-1.5 text-center">
                <span className="me-1.5 inline-block w-5 text-xs font-black" style={{ color }}>
                  {icon}
                </span>
                <span className="text-slate-300">{ps.quality[k]}</span>
              </td>
              <td className="fa-num w-12 py-1.5 text-center font-bold text-white">{s.b[k]}</td>
            </tr>
          ))}
          {['opening', 'middlegame', 'endgame'].map((ph) => (
            <tr key={ph} className="border-t border-white/5">
              <td className="fa-num py-1.5 text-center text-xs font-bold" style={{ color: phaseColor(s.w.phases?.[ph]?.accuracy) }}>
                {phaseIcon(s.w.phases?.[ph]?.accuracy)} {s.w.phases?.[ph]?.accuracy ?? ''}
              </td>
              <td className="py-1.5 text-center text-slate-400">{ps.phase[ph]}</td>
              <td className="fa-num py-1.5 text-center text-xs font-bold" style={{ color: phaseColor(s.b.phases?.[ph]?.accuracy) }}>
                {phaseIcon(s.b.phases?.[ph]?.accuracy)} {s.b.phases?.[ph]?.accuracy ?? ''}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <div className="panel-label">🎓 {t.reviewTitle}</div>
        {a.meta?.review ? (
          <p className="whitespace-pre-wrap text-[14px] leading-7 text-slate-100">
            {a.meta.review}
            {a.reviewState === 'writing' && <span className="ml-0.5 inline-block h-4 w-1.5 animate-blink rounded-sm bg-indigo-300" />}
          </p>
        ) : (
          <>
            <p className="mb-3 text-xs text-slate-500">{t.analysis.noReview}</p>
            <button onClick={a.writeReview} disabled={a.reviewState === 'writing'} className="btn-brand w-full">
              {a.reviewState === 'writing' ? t.reviewWriting : `🎓 ${t.reviewTitle}`}
            </button>
          </>
        )}
      </div>
    </div>
  );
}
