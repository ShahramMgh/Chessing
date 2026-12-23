import { useEffect, useMemo, useRef, useState } from 'react';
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
import { useStrings, fmt } from '../lib/strings.js';
import { REVIEW_STRINGS } from '../analysis/reviewStrings.js';
import { useMoveSounds } from '../lib/useMoveSounds.js';
import { moveInsights, QUALITY_BADGE, COLORS } from '../analysis/insights.js';
import { GRADE_STYLE, gradeOfMove, useGrades } from '../analysis/grades.js';
import GradeTable from '../components/GradeTable.jsx';
import { useEngineLevel } from '../analysis/engineLevels.js';
import { BidiContent, dirOf } from '../components/ui/AiText.jsx';
import { useReviewLayers, LayerChips, InsightNotes, GradeChip } from '../components/ReviewLayers.jsx';
import { Chess } from 'chess.js';
import { PROFILE_STRINGS } from './profile/strings.js';
import { DepthSwitch } from '../components/SettingsMenu.jsx';
import { resultLabel } from './OnlineGame.jsx';
import { useBoardStore } from '../store/boardStore.js';
import { BOARD_STRINGS } from '../analysis/boardStrings.js';
import { SHORTCUT_STRINGS } from '../analysis/shortcutStrings.js';
import ShortcutHelp, { MOD, ALT, modKey, typing } from '../components/ShortcutHelp.jsx';
import { useReviewVoice, VoiceToggle } from '../components/CoachVoice.jsx';

// Move-by-move analysis board for a finished game (training or online).
export default function AnalysisView({ kind, id }) {
  const { t } = useI18n();
  const a = useAnalysisStore();
  const depth = useGameStore((s) => s.depth);
  const engineLevel = useEngineLevel();
  const me = useAuthStore((s) => s.user);
  const [tab, setTab] = useState('moves');
  const bs = useStrings(BOARD_STRINGS);
  const ks = useStrings(SHORTCUT_STRINGS);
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
        precomputed: fresh ? gs.review.analysis : null,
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
  }, [kind, id, engineLevel]);

  const m = a.analysis && a.ply > 0 ? a.analysis.moves[a.ply - 1] : null;
  const fen = a.boardFen();
  const learner = a.meta?.learnerColor;
  const orientation = (learner === 'b') !== flip ? 'black' : 'white';

  const rs = useStrings(REVIEW_STRINGS);
  // Stepping through the game (moves you play yourself make their own sound).
  useMoveSounds(a.moves, a.ply, { enabled: a.status === 'ready' && !a.variation && !a.retry });
  const exploring = !!a.variation || !!a.retry;
  const openBoard = () => {
    const st = useAnalysisStore.getState();
    useBoardStore.getState().open({ moves: st.moves, ply: st.ply });
    useBoardStore.getState().setOrientation(orientation);
    navigate('/board');
  };
  const [layers, setLayers] = useReviewLayers();
  useReviewVoice({
    ply: a.ply,
    move: m,
    explanation: a.explanations[a.ply],
    active: a.status === 'ready' && !a.variation && !a.retry,
    qualityWord: m ? t.moveQuality[m.quality] || '' : '',
  });

  // Keyboard shortcuts (? shows them all). The handler reads the latest
  // values through a ref, so it is attached once.
  const [showKeys, setShowKeys] = useState(false);
  const keyCtx = useRef(null);
  keyCtx.current = { m, flip, setFlip, layers, setLayers, setTab, orientation, openBoard: () => openBoard() };
  useEffect(() => {
    const on = (e) => {
      if (typing(e)) return;
      const st = useAnalysisStore.getState();
      const k = keyCtx.current;
      const moves = st.analysis?.moves || [];
      const isMistake = (x) => x.byLearner && ['inaccuracy', 'mistake', 'blunder'].includes(x.quality);
      const isCritical = (x) => ['mistake', 'blunder'].includes(x.quality);
      const jumpTo = (test, dir) => {
        const list = dir > 0 ? moves.filter((x) => x.ply > st.ply && test(x)) : moves.filter((x) => x.ply < st.ply && test(x)).reverse();
        if (list[0]) st.goto(list[0].ply);
      };
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const mod = modKey(e);
      let act = null;
      if (key === 'ArrowLeft' || key === 'ArrowRight') {
        const dir = key === 'ArrowRight' ? 1 : -1;
        if (mod) act = () => st.goto(dir > 0 ? Infinity : 0);
        else if (e.shiftKey && e.altKey) act = () => st.goto(st.ply + dir * 5);
        else if (e.shiftKey) act = () => jumpTo(isMistake, dir);
        else if (e.altKey) act = () => jumpTo(isCritical, dir);
        else act = dir > 0 ? st.next : st.prev;
      } else if (mod || e.altKey) return; // leave the browser's own shortcuts alone
      else if (key === 'ArrowUp' || key === 'Home') act = () => st.goto(0);
      else if (key === 'ArrowDown' || key === 'End') act = () => st.goto(Infinity);
      else if (key === ' ') act = st.next;
      else if (key === 'Escape') act = () => (st.retry ? st.exitRetry() : st.variation && st.exitVariation());
      else if (key === 'b' && k.m?.bestLineSan?.length) act = () => st.showVariation(st.ply, k.m.bestLineSan, 1);
      else if (key === 'r' && !e.shiftKey && k.m && isMistake(k.m)) act = () => st.startRetry(k.m.ply);
      else if (key === 'h' && st.retry) act = st.retryHint;
      else if (key === 's' && st.retry) act = st.retryReveal;
      else if (key === 'n' && st.retry) act = st.nextRetry;
      else if (key === 'e' && k.m && !st.variation && !st.retry) act = () => st.explain();
      else if (key === 'f') act = () => k.setFlip(!k.flip);
      else if (key === 'a') act = k.openBoard;
      else if (key === 't') act = () => k.setTab((x) => (x === 'moves' ? 'summary' : 'moves'));
      else if (['1', '2', '3', '4'].includes(key)) {
        const name = ['best', 'threat', 'control', 'line'][Number(key) - 1];
        act = () => k.setLayers({ ...k.layers, [name]: !k.layers[name] });
      } else if (e.key === '?') act = () => setShowKeys(true);
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, []);

  // Teaching visuals for the selected game move (badge, glow, best move,
  // threat, controlled squares, next moves) and short observations.
  const insight = useMemo(() => {
    if (!m || exploring || !a.analysis) return null;
    return moveInsights(m, a.analysis.fens[a.ply - 1], a.analysis.fens[a.ply], layers);
  }, [m, exploring, a.analysis, a.ply, layers]);

  // A move you try yourself (or a retry answer): its verdict glows on the board.
  const tryMark = useMemo(() => {
    if (!a.variation?.user) return null;
    const cur = a.currentTry();
    const j = cur && a.judgements[cur.key];
    if (!cur || !j) return null;
    const solved = a.retry?.status === 'solved';
    const qKey = solved || (j.key === 'good' && j.isBest) ? 'best' : j.key;
    const badge = QUALITY_BADGE[qKey] || QUALITY_BADGE.good;
    const ann = { glows: [{ square: cur.mv.to, color: badge.color, pulse: qKey === 'best' || qKey === 'brilliant' }], badges: [{ square: cur.mv.to, ...badge }], arrows: [], control: [], rings: [], marks: [] };
    if (!j.isBest && j.bestSan && !a.retry) {
      try {
        const b = new Chess(cur.fenBefore).move(j.bestSan);
        ann.arrows.push({ from: b.from, to: b.to, color: COLORS.best, width: 14, opacity: 0.85 });
      } catch {
        /* ignore */
      }
    }
    return ann;
  }, [a.variation, a.retry, a.judgements, a]);
  const annotations = insight?.annotations || tryMark;

  // Eval shown on the bar: the selected position (or the start).
  // While exploring, the bar follows Stockfish on the shown position.
  const live = exploring && a.live && !a.live.loading && a.live.fen === fen ? a.live : null;
  const barCp = live ? (live.mate != null ? (live.mate > 0 ? 1000 : -1000) : (live.cp ?? 0)) : a.analysis ? (a.analysis.whiteCurve[a.ply] ?? 0) * 100 : 0;
  const barMate = live?.mate ?? null;
  const hintMark = a.retry?.hint ? { [a.retry.hint]: { boxShadow: 'inset 0 0 0 4px rgba(56,189,248,0.95)' } } : null;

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
          <EvalBarView cp={barCp} mate={barMate} flip={orientation === 'black'} t={t} />
          <div className="relative min-w-0 flex-1">
            {a.variation && !a.retry && (
              <div className="absolute inset-x-2 top-2 z-10 flex items-center justify-between rounded-xl bg-indigo-600/90 px-3 py-1.5 text-xs font-semibold text-snow shadow-toast">
                <span>{a.variation.user ? `✏️ ${rs.exploring}` : `🤖 ${rs.engineLine}`}</span>
                <button onClick={a.exitVariation} className="rounded-md bg-white/20 px-2 py-0.5">
                  {rs.backToGame}
                </button>
              </div>
            )}
            <div className={a.retry?.status === 'wrong' ? 'shake' : ''} key={a.retry?.status === 'wrong' ? `w${a.retry.tries}` : 'b'}>
              <ChessBoardView
                fen={fen}
                orientation={orientation}
                lastMove={m && !a.variation && !a.retry ? { from: m.from, to: m.to } : null}
                annotations={annotations}
                interactive={a.status === 'ready'}
                legalTargets={(sq) => a.legalTargets(sq)}
                onMove={(from, to) => a.playMove(from, to)}
                markSquares={hintMark}
              />
            </div>
          </div>
        </div>

        {/* what to draw on the board for the selected move */}
        {m && !exploring && <LayerChips layers={layers} setLayers={setLayers} rs={rs} />}

        {/* navigation */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1" dir="ltr">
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
          <button
            onClick={openBoard}
            title={bs.openBoardHint}
            className="btn-ghost ms-2 py-2 text-xs"
          >
            🔬 {bs.openBoard}
          </button>
          <button onClick={a.nextMistake} className="btn-ghost ms-2 py-2 text-xs">
            ❗ {t.analysis.nextMistake}
          </button>
          <span className="ms-2 inline-flex">
            <VoiceToggle />
          </span>
          <button onClick={() => setShowKeys(true)} title={ks.button} aria-label={ks.button} className="btn-ghost ms-2 hidden py-2 text-xs md:inline-flex">
            ⌨️ ?
          </button>
          {showKeys && <ShortcutHelp title={ks.title} groups={reviewKeyGroups(ks)} onClose={() => setShowKeys(false)} />}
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
          {a.refining && (
            <div className="mt-2">
              <p className="fa-num mb-1 text-[11px] text-slate-500">
                🔬 {fmt(rs.refining, { n: a.refining.done, total: a.refining.total })}
              </p>
              <div className="h-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full bg-indigo-400/70 transition-all" style={{ width: `${(a.refining.done / a.refining.total) * 100}%` }} />
              </div>
            </div>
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
            {a.retry ? (
              <RetryPanel a={a} t={t} rs={rs} />
            ) : a.variation ? (
              <ExplorePanel a={a} t={t} rs={rs} me={me} />
            ) : (
              <MoveCard a={a} m={m} t={t} depth={depth} rs={rs} notes={insight?.notes || []} />
            )}
            <MoveGrid a={a} t={t} />
          </>
        ) : (
          <Summary a={a} t={t} />
        )}
      </div>
    </div>
  );
}

function MoveCard({ a, m, t, depth, rs, notes }) {
  if (!a.analysis) return null;
  const mistakes = a.learnerMistakes();
  const practice = mistakes.length > 0 && (
    <button onClick={() => a.startRetry(mistakes[0].ply)} className="btn-ghost w-full py-2 text-xs">
      🔁 {fmt(rs.practiceAll, { n: mistakes.length })}
    </button>
  );
  if (!m)
    return (
      <div className="panel flex flex-col gap-3 p-4 text-sm text-slate-400">
        <p>{t.analysis.pickMove}</p>
        <p className="text-xs">♟ {rs.dragHint}</p>
        {practice}
      </div>
    );
  const canRetry = m.byLearner && ['inaccuracy', 'mistake', 'blunder'].includes(m.quality);
  const grade = gradeOfMove(m);
  const exp = a.explanations[a.ply];
  const deep = a.deepLines[a.ply];
  return (
    <div className="panel p-4">
      <div className="flex items-center gap-2" dir="ltr">
        <span className="font-mono text-lg font-extrabold text-slate-100">
          {m.moveNumber}
          {m.color === 'w' ? '.' : '...'} {m.san}
        </span>
        <GradeChip grade={grade} />
        <span className="fa-num ms-auto font-mono text-xs text-slate-400">
          {m.evalBefore} → {m.evalAfter}
        </span>
      </div>

      {notes.length > 0 && <InsightNotes notes={notes} t={t} rs={rs} />}

      {canRetry && (
        <button onClick={() => a.startRetry(m.ply)} className="mt-3 w-full rounded-xl bg-amber-400/15 py-2 text-sm font-bold text-amber-300 ring-1 ring-amber-400/30 transition hover:bg-amber-400/25">
          🔁 {rs.retry}
          {a.retryDone[m.ply] === 'solved' && <span className="ms-1">✓</span>}
        </button>
      )}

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
          <p dir={dirOf(exp.text)} className="ai-text whitespace-pre-wrap rounded-xl bg-indigo-500/10 p-3 text-[14px] leading-7 text-slate-100 ring-1 ring-indigo-400/20">
            <span className="mb-1 block text-xs font-bold text-indigo-300">♞ {t.coachName}</span>
            <BidiContent text={exp.text} />
            {exp.streaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-blink rounded-sm bg-indigo-300" />}
          </p>
        ) : (
          <button onClick={() => a.explain()} disabled={exp?.streaming} className="btn-brand w-full">
            {exp?.streaming ? t.coachThinking : `♞ ${t.analysis.explain}`}
          </button>
        )}
        {exp?.error && <p className="mt-2 text-xs text-red-300">{t.coachError}</p>}
      </div>
      <p className="mt-3 text-[11px] text-slate-500">♟ {rs.dragHint}</p>
      {mistakes.length > 1 && <div className="mt-2">{practice}</div>}
    </div>
  );
}

// The line you are exploring: your moves rated by Stockfish, the best moves
// from the shown position, and the professor on request.
function ExplorePanel({ a, t, rs, me }) {
  const v = a.variation;
  const base = a.analysis.moves.slice(0, v.fromPly - 1);
  const startNo = v.fromPly; // ply number of the first move of the line
  const cur = a.currentTry();
  const j = cur ? a.judgements[cur.key] : null;
  const exp = cur ? a.explanations[`v:${cur.key}`] : null;
  const live = a.live;
  const q = j ? QUALITY[j.key] : null;
  return (
    <div className="panel flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <span className="panel-label mb-0">{v.user ? `✏️ ${rs.exploring}` : `🤖 ${rs.engineLine}`}</span>
        <button onClick={a.exitVariation} className="text-xs font-bold text-indigo-300 hover:underline">
          ← {rs.backToGame}
        </button>
      </div>

      {/* the line, clickable */}
      <div className="flex flex-wrap items-center gap-1 font-mono text-sm" dir="ltr">
        {base.length > 0 && <span className="text-xs text-slate-500">…</span>}
        {v.san.map((san, i) => {
          const ply = startNo + i;
          const label = ply % 2 === 1 ? `${Math.ceil(ply / 2)}. ${san}` : i === 0 ? `${Math.ceil(ply / 2)}… ${san}` : san;
          return (
            <button
              key={i}
              onClick={() => a.gotoVariation(i + 1)}
              className={`rounded-md px-1.5 py-0.5 ${i + 1 === v.index ? 'bg-indigo-500 text-snow' : 'text-slate-200 hover:bg-white/10'}`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* rating of the move just played */}
      {cur && v.user && (
        <div className="rounded-xl bg-black/20 p-3 ring-1 ring-white/10">
          <div className="text-[11px] font-bold uppercase tracking-wide text-slate-500">{rs.yourMove}</div>
          {!j ? (
            <p className="mt-1 text-sm text-slate-400">{rs.checking}</p>
          ) : (
            <div className="mt-1 flex flex-wrap items-center gap-2" dir="ltr">
              <span className="font-mono text-base font-extrabold text-slate-100">{cur.mv.san}</span>
              <span className="rounded-md px-2 py-0.5 text-xs font-bold" style={{ background: `${q.color}26`, color: q.color }}>
                {q.emoji} {t.moveQuality[j.key]}
              </span>
              <span dir="auto" className="text-xs text-slate-400">
                {j.isBest || j.mate ? rs.isBest : j.bestSan ? fmt(rs.bestWas, { san: j.bestSan }) : ''}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Stockfish from the shown position */}
      <div>
        <div className="panel-label flex items-center justify-between">
          <span>{rs.engineTop}</span>
          {live && !live.loading && live.fen === a.boardFen() && !live.over && (
            <span className="fa-num font-mono text-xs text-slate-300">
              {live.mate != null ? `#${live.mate}` : `${(live.cp ?? 0) >= 0 ? '+' : ''}${((live.cp ?? 0) / 100).toFixed(1)}`}
            </span>
          )}
        </div>
        {!live || live.loading || live.fen !== a.boardFen() ? (
          <p className="text-xs text-slate-500">{rs.checking}</p>
        ) : live.over ? (
          <p className="text-sm font-bold text-slate-200">{live.over === 'mate' ? rs.mateOnBoard : rs.drawOnBoard}</p>
        ) : (
          <ul className="flex flex-col gap-1.5">
            {live.lines.map((l, i) => (
              <li key={i} className="flex items-center gap-2 rounded-lg bg-black/20 p-1.5" dir="ltr">
                <span className="fa-num w-12 shrink-0 font-mono text-xs font-bold text-slate-200">{l.evalText}</span>
                <span className="min-w-0 flex-1 truncate font-mono text-xs text-slate-400">{l.lineSan.join(' ')}</span>
                <button onClick={() => a.playLine(l.lineSan)} className="shrink-0 rounded-md bg-white/10 px-2 py-0.5 text-xs font-bold text-slate-200 hover:bg-white/20">
                  {rs.play}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* professor */}
      {cur && v.user && (
        <div>
          {exp?.text ? (
            <p dir={dirOf(exp.text)} className="ai-text whitespace-pre-wrap rounded-xl bg-indigo-500/10 p-3 text-[14px] leading-7 text-slate-100 ring-1 ring-indigo-400/20">
              <span className="mb-1 block text-xs font-bold text-indigo-300">♞ {t.coachName}</span>
              <BidiContent text={exp.text} />
              {exp.streaming && <span className="ml-0.5 inline-block h-4 w-1.5 animate-blink rounded-sm bg-indigo-300" />}
            </p>
          ) : me ? (
            <button onClick={() => a.explainTry()} disabled={exp?.streaming} className="btn-brand w-full">
              {exp?.streaming ? t.coachThinking : `♞ ${rs.askKian}`}
            </button>
          ) : (
            <p className="text-xs text-slate-500">🎓 {rs.signInToAsk}</p>
          )}
          {exp?.error && <p className="mt-2 text-xs text-red-300">{t.coachError}</p>}
        </div>
      )}
    </div>
  );
}

// Retry: back to the position before your mistake; find a better move.
function RetryPanel({ a, t, rs }) {
  const r = a.retry;
  const m = a.analysis.moves[r.ply - 1];
  const mistakes = a.learnerMistakes();
  const solved = mistakes.filter((x) => a.retryDone[x.ply] === 'solved').length;
  const best = m.bestSan;
  const moveLabel = `${m.moveNumber}${m.color === 'w' ? '.' : '…'} ${m.san}`;
  const msg =
    r.status === 'finished'
      ? rs.finished
      : r.status === 'checking'
        ? rs.checking
        : r.status === 'solved'
          ? fmt(rs.retrySolved, { san: a.variation?.san?.[0] || '' })
          : r.status === 'revealed'
            ? fmt(rs.retryRevealed, { san: best })
            : r.status === 'wrong'
              ? r.wrongSan === m.san
                ? rs.retrySame
                : fmt(rs.retryWrong, { san: r.wrongSan })
              : rs.retryPrompt;
  const tone =
    r.status === 'solved' || r.status === 'finished'
      ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-400/30'
      : r.status === 'wrong'
        ? 'bg-red-500/10 text-red-300 ring-red-400/30'
        : 'bg-white/[0.04] text-slate-200 ring-white/10';
  const done = r.status === 'solved' || r.status === 'revealed' || r.status === 'finished';
  return (
    <div className="panel flex flex-col gap-3 p-4">
      <div className="flex items-center justify-between">
        <span className="panel-label mb-0">🔁 {rs.retryTitle}</span>
        <span className="fa-num text-[11px] text-slate-500">{fmt(rs.solvedCount, { n: solved, total: mistakes.length })}</span>
      </div>
      {r.status !== 'finished' && (
        <p className="text-sm text-slate-300" dir="auto">
          {fmt(rs.retryYouPlayed, { san: moveLabel, quality: `${QUALITY[m.quality].emoji} ${t.moveQuality[m.quality]}` })}
        </p>
      )}
      <div className={`rounded-xl p-3 text-sm font-semibold ring-1 ${tone}`} dir={dirOf(msg)}>
        <BidiContent text={msg} />
      </div>
      {r.status === 'solved' && a.variation && (() => {
        const cur = a.currentTry();
        const j = cur && a.judgements[cur.key];
        return j && !j.isBest && j.bestSan ? <p className="text-xs text-slate-400">{fmt(rs.bestWas, { san: j.bestSan })}</p> : null;
      })()}
      <div className="flex flex-wrap gap-2">
        {!done && (
          <>
            <button onClick={a.retryHint} disabled={!!r.hint} className="btn-ghost flex-1 py-2 text-xs">
              💡 {rs.hint}
            </button>
            {r.tries >= 1 && (
              <button onClick={a.retryReveal} className="btn-ghost flex-1 py-2 text-xs">
                👁 {rs.showSolution}
              </button>
            )}
          </>
        )}
        {done && r.status !== 'finished' && (
          <button onClick={a.nextRetry} className="btn-brand flex-1 py-2 text-sm">
            {rs.nextMistake} →
          </button>
        )}
        <button onClick={a.exitRetry} className="btn-ghost py-2 text-xs">
          {rs.exit}
        </button>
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

      {s.w.grades ? (
        <>
          <GradeTable w={s.w.grades} b={s.b.grades} />
          <table className="w-full text-sm">
            <tbody>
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
        </>
      ) : (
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
      )}
      <div>
        <div className="panel-label">🎓 {t.reviewTitle}</div>
        {a.meta?.review ? (
          <p dir={dirOf(a.meta.review)} className="ai-text whitespace-pre-wrap text-[14px] leading-7 text-slate-100">
            <BidiContent text={a.meta.review} />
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

// The shortcut list shown by "?" in the game review.
function reviewKeyGroups(ks) {
  return [
    {
      title: ks.groups.move,
      items: [
        { keys: ['←'], label: ks.prev },
        { keys: ['→', '/', 'Space'], label: ks.next },
        { keys: [MOD, '←', '/', '↑', '/', 'Home'], label: ks.start },
        { keys: [MOD, '→', '/', '↓', '/', 'End'], label: ks.end },
        { keys: ['Shift', ALT, '←'], label: ks.back5 },
        { keys: ['Shift', ALT, '→'], label: ks.fwd5 },
      ],
    },
    {
      title: ks.groups.jump,
      items: [
        { keys: ['Shift', '←'], label: ks.prevMistake },
        { keys: ['Shift', '→'], label: ks.nextMistake },
        { keys: [ALT, '←'], label: ks.prevCritical },
        { keys: [ALT, '→'], label: ks.nextCritical },
      ],
    },
    {
      title: ks.groups.study,
      items: [
        { keys: ['B'], label: ks.bestLine },
        { keys: ['E'], label: ks.explain },
        { keys: ['R'], label: ks.retry },
        { keys: ['H'], label: ks.hint },
        { keys: ['S'], label: ks.reveal },
        { keys: ['Esc'], label: ks.exit },
      ],
    },
    {
      title: ks.groups.board,
      items: [
        { keys: ['F'], label: ks.flip },
        { keys: ['1', '2', '3', '4'], label: ks.layers },
        { keys: ['T'], label: ks.tab },
        { keys: ['A'], label: ks.openBoard },
        { keys: ['?'], label: ks.help },
      ],
    },
  ];
}
