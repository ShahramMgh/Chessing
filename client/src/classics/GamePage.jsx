import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { api } from '../lib/api.js';
import { navigate } from '../lib/router.js';
import { QUALITY } from '../lib/i18n.js';
import { useGameStore } from '../store/gameStore.js';
import { useAuthStore } from '../store/authStore.js';
import { DepthSwitch } from '../components/SettingsMenu.jsx';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import EvalGraph from '../components/EvalGraph.jsx';
import { analyseClassic, forServer, fullName, loadCachedClassic, loadClassics } from './classicsData.js';
import { levelParams, useEngineLevel } from '../analysis/engineLevels.js';
import { moveInsights } from '../analysis/insights.js';
import { GRADE_STYLE, gradeOfMove, useGrades } from '../analysis/grades.js';
import { useReviewLayers, LayerChips, InsightNotes, GradeChip } from '../components/ReviewLayers.jsx';
import GradeTable from '../components/GradeTable.jsx';
import { REVIEW_STRINGS } from '../analysis/reviewStrings.js';
import { useStrings } from '../lib/strings.js';
import { judgeTry, sanToUci } from './explore.js';
import LinePreview from '../components/LinePreview.jsx';
import { streamCoach } from '../api/coach.js';
import { extractFeatures } from '../analysis/positionFeatures.js';
import { learnerRating } from '../store/authStore.js';
import { ResultChip } from './parts.jsx';
import { useMoveSounds } from '../lib/useMoveSounds.js';
import { BidiContent, dirOf } from '../components/ui/AiText.jsx';

// One famous game: replay it, see Stockfish's verdict and Master Kian's story.
export default function GamePage({ id, s, lang, fmt, t }) {
  const [game, setGame] = useState(null);
  const [player, setPlayer] = useState(null);
  const [error, setError] = useState(null);
  const [ply, setPly] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [playing, setPlaying] = useState(false);
  const depth = useGameStore((st) => st.depth);
  const user = useAuthStore((st) => st.user);
  const level = useEngineLevel();
  const [layers, setLayers] = useReviewLayers();
  const rs = useStrings(REVIEW_STRINGS);
  // "What if?": moves you try instead of the game's, judged by Stockfish.
  const [explore, setExplore] = useState(null); // { fromPly, moves: [chess.js verbose moves] }
  const [tries, setTries] = useState({}); // '<fen>|<san>' -> judgement | 'pending' | null
  const [tryExpl, setTryExpl] = useState({}); // '<fen>|<san>' -> { text, streaming, error }
  const exploreRef = useRef(null);
  exploreRef.current = explore;

  // Explanation + analysis state.
  const [expl, setExpl] = useState(null); // { story, moments, analysis } | null
  const [explState, setExplState] = useState('loading'); // loading | none | ready | analysing | writing | error
  const [explError, setExplError] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const cancelRef = useRef(false);

  useEffect(() => {
    let alive = true;
    setGame(null);
    setError(null);
    setPly(0);
    setAnalysis(null);
    api(`/api/classics/${encodeURIComponent(id)}`).then(
      (d) => {
        if (!alive) return;
        setGame(d.game);
        setPlayer(d.player);
        // Show the famous player at the bottom of the board.
        const key = (d.player?.name || '').split(' ').pop().normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        setFlipped(!!key && d.game.black.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(key));
      },
      (e) => alive && setError(e)
    );
    return () => {
      alive = false;
      cancelRef.current = true;
    };
  }, [id]);

  const san = useMemo(() => (game ? game.moves.split(' ') : []), [game]);
  const positions = useMemo(() => {
    const c = new Chess();
    const out = [{ fen: c.fen(), move: null }];
    for (const m of san) {
      const mv = c.move(m);
      out.push({ fen: c.fen(), move: mv });
    }
    return out;
  }, [san]);
  const last = positions.length - 1;

  // A move-by-move analysis kept in this browser for this game and engine level.
  useEffect(() => {
    if (!game) return;
    const kept = loadCachedClassic(game.id, level);
    if (kept) setAnalysis(kept);
  }, [game, level]);

  // Cached explanation for this language/depth (free for everyone).
  useEffect(() => {
    if (!game) return;
    let alive = true;
    setExplState('loading');
    setExplError(null);
    api(`/api/classics/${encodeURIComponent(game.id)}/explain?lang=${lang}&depth=${depth}`).then(
      (d) => {
        if (!alive) return;
        setExpl(d);
        setExplState('ready');
        if (d.analysis?.curve?.length) setAnalysis((a) => a || d.analysis);
      },
      () => {
        if (!alive) return;
        setExpl(null);
        setExplState('none');
      }
    );
    return () => {
      alive = false;
    };
  }, [game, lang, depth]);

  useMoveSounds(san, ply);

  // Step / autoplay / keyboard.
  const go = useCallback(
    (p) => {
      setExplore(null);
      setPly((cur) => Math.max(0, Math.min(last, typeof p === 'function' ? p(cur) : p)));
    },
    [last]
  );
  useEffect(() => {
    if (!playing) return;
    if (ply >= last) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => go((p) => p + 1), 1100);
    return () => clearTimeout(timer);
  }, [playing, ply, last, go]);
  useEffect(() => {
    const onKey = (e) => {
      if (e.target.closest('input, textarea, select')) return;
      // In your own line: ← takes back your last move, Esc returns to the game.
      if (exploreRef.current && (e.key === 'ArrowLeft' || e.key === 'Escape')) {
        e.preventDefault();
        if (e.key === 'Escape') return setExplore(null);
        return setExplore((x) => (x && x.moves.length > 1 ? { ...x, moves: x.moves.slice(0, -1) } : null));
      }
      if (e.key === 'ArrowRight') go((p) => p + 1);
      else if (e.key === 'ArrowLeft') go((p) => p - 1);
      else if (e.key === 'Home') go(0);
      else if (e.key === 'End') go(last);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, last]);

  const lastTry = explore ? explore.moves[explore.moves.length - 1] : null;
  const tryKey = lastTry ? `${lastTry.before}|${lastTry.san}` : null;
  useEffect(() => {
    if (!lastTry || tries[tryKey] !== undefined) return;
    setTries((x) => ({ ...x, [tryKey]: 'pending' }));
    judgeTry(lastTry, level).then(
      (j) => setTries((x) => ({ ...x, [tryKey]: j })),
      () => setTries((x) => ({ ...x, [tryKey]: null }))
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tryKey, level]);

  const runAnalysis = useCallback(async () => {
    cancelRef.current = false;
    setProgress({ done: 0, total: san.length + 1 });
    const a = await analyseClassic(game?.id, san, level, (done, total) => setProgress({ done, total }), () => cancelRef.current);
    if (a) setAnalysis(a);
    return a;
  }, [san, level, game]);

  const explain = async () => {
    setExplError(null);
    try {
      let a = analysis && analysis.evals ? analysis : null;
      if (!a) {
        setExplState('analysing');
        a = await runAnalysis();
        if (!a) return setExplState('none');
      }
      setExplState('writing');
      const d = await api(`/api/classics/${encodeURIComponent(game.id)}/explain`, { method: 'POST', body: { lang, depth, analysis: forServer(a) } });
      setExpl(d);
      setExplState('ready');
      loadClassics(true); // refresh "explained" badges
    } catch (e) {
      const map = { quota: s.quota, coach_offline: s.offline, fair_play: s.fairPlay, signin_required: s.signIn };
      setExplError(map[e.code] || s.failed);
      setExplState('none');
    }
  };

  if (error) {
    return (
      <div className="panel p-8 text-center text-slate-400">
        {s.noGames}{' '}
        <button className="font-bold text-indigo-300" onClick={() => navigate('/classics')}>
          {s.allGames}
        </button>
      </div>
    );
  }
  if (!game) return <div className="panel h-[520px] animate-pulse" />;

  const cur = positions[ply];
  const shownFen = lastTry ? lastTry.after : cur.fen;
  const judgement = tryKey && tries[tryKey] && tries[tryKey] !== 'pending' ? tries[tryKey] : null;
  const onBoardMove = (from, to) => {
    let m;
    try {
      m = new Chess(shownFen).move({ from, to, promotion: 'q' });
    } catch {
      return false;
    }
    setPlaying(false);
    // Playing the game's own next move just follows the game.
    if (!explore && ply < last && san[ply] === m.san) {
      go(ply + 1);
      return true;
    }
    setExplore((x) => (x ? { ...x, moves: [...x.moves, m] } : { fromPly: ply, moves: [m] }));
    return true;
  };
  const legalTargets = (sq) => {
    try {
      return new Chess(shownFen).moves({ square: sq, verbose: true }).map((x) => ({ to: x.to, capture: !!x.captured }));
    } catch {
      return [];
    }
  };
  const playReply = () => {
    const first = judgement?.replyLineSan?.[0];
    if (!first || !lastTry) return;
    try {
      const m = new Chess(lastTry.after).move(first);
      setExplore((x) => ({ ...x, moves: [...x.moves, m] }));
    } catch {
      /* ignore */
    }
  };
  const explainTry = async () => {
    if (!lastTry || !judgement || !user) return;
    const k = tryKey;
    if (tryExpl[k]?.text || tryExpl[k]?.streaming) return;
    const patch = (p) => setTryExpl((x) => ({ ...x, [k]: { ...x[k], ...p } }));
    patch({ text: '', streaming: true, error: null });
    const gs = useGameStore.getState();
    const history = [...san.slice(0, explore.fromPly), ...explore.moves.slice(0, -1).map((x) => x.san)];
    const plyNo = history.length + 1;
    try {
      let text = '';
      await streamCoach(
        {
          mode: 'analysis',
          language: lang,
          depth,
          rating: learnerRating(gs.declaredRating),
          playerColor: lastTry.color === 'w' ? 'white' : 'black',
          byLearner: true,
          history,
          opening: game.opening?.name || null,
          features: extractFeatures(lastTry.before, {}),
          move: {
            moveNumber: Math.ceil(plyNo / 2),
            color: lastTry.color,
            san: lastTry.san,
            quality: judgement.quality,
            cpLoss: 0,
            evalBefore: judgement.evalBefore,
            evalAfter: judgement.evalAfter,
            isBest: judgement.isBest,
            bestSan: judgement.bestSan,
            bestLineSan: judgement.bestLineSan,
            replyLineSan: judgement.replyLineSan,
          },
        },
        (chunk) => {
          for (const ch of chunk) {
            if (ch === '\u0001' || ch === '\u0002') text = '';
            else text += ch;
          }
          patch({ text });
        }
      );
      patch({ streaming: false });
    } catch {
      patch({ streaming: false, error: true });
    }
  };
  const tryInsight =
    lastTry && judgement
      ? moveInsights({ ...lastTry, grade: judgement.grade, quality: judgement.quality, isBest: judgement.isBest, bestUci: judgement.bestUci, replyLineSan: judgement.replyLineSan }, lastTry.before, lastTry.after, layers)
      : null;
  const keyMoments = analysis?.keyMoments || [];
  const moment = keyMoments.find((m) => m.ply === ply);
  const full = analysis?.moves?.length === san.length ? analysis.moves : null;
  const mv = full && ply > 0 ? full[ply - 1] : null;
  const insight = mv ? moveInsights(mv, positions[ply - 1].fen, positions[ply].fen, layers) : null;
  const stale = full && analysis.engine && analysis.engine.depth < levelParams(level).depth;
  const arrows = [];
  if (!full && moment?.bestSan) {
    try {
      const mv = new Chess(positions[ply - 1].fen).move(moment.bestSan);
      arrows.push([mv.from, mv.to, 'rgba(34,197,94,0.85)']);
    } catch {
      /* ignore */
    }
  }
  const quality = analysis?.qualities?.[ply - 1];
  const graphMoves = (analysis?.qualities || []).map((q, i) => ({ ply: i + 1, quality: q, byLearner: true }));
  const topName = flipped ? game.white : game.black;
  const bottomName = flipped ? game.black : game.white;
  const topElo = flipped ? game.whiteElo : game.blackElo;
  const bottomElo = flipped ? game.blackElo : game.whiteElo;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button onClick={() => navigate('/classics')} className="font-semibold text-slate-400 hover:text-slate-200">
          ← {s.allGames}
        </button>
        {player && (
          <>
            <span className="text-slate-600">/</span>
            <button onClick={() => navigate(`/classics/${player.id}`)} className="font-semibold text-slate-400 hover:text-slate-200">
              {player.name}
            </button>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
        {/* Board column */}
        <div className="flex flex-col gap-3">
          <div className="mx-auto w-full" style={{ maxWidth: 'min(100%, calc(100vh - 210px))' }}>
            <NameBar name={topName} elo={topElo} />
            <div className="relative my-2">
              {explore && (
                <ExploreBanner explore={explore} s={s} onBack={() => setExplore(null)} />
              )}
              <ChessBoardView
                fen={shownFen}
                orientation={flipped ? 'black' : 'white'}
                lastMove={lastTry ? { from: lastTry.from, to: lastTry.to } : cur.move ? { from: cur.move.from, to: cur.move.to } : null}
                arrows={explore ? [] : arrows}
                annotations={explore ? tryInsight?.annotations || null : insight?.annotations || null}
                interactive
                legalTargets={legalTargets}
                onMove={onBoardMove}
              />
              {!explore && !full && quality && QUALITY[quality] && quality !== 'good' && (
                <span
                  className="pop-in absolute end-3 top-3 rounded-lg px-2 py-1 text-xs font-bold shadow"
                  style={{ background: QUALITY[quality].color, color: '#fff' }}
                >
                  {QUALITY[quality].emoji} {t.moveQuality?.[quality] || quality}
                </span>
              )}
            </div>
            <NameBar name={bottomName} elo={bottomElo} />

            {/* Controls */}
            <div className="mt-3 flex items-center justify-center gap-1.5" dir="ltr">
              {[
                ['⏮', s.start, () => go(0)],
                ['◀', s.prev, () => go((p) => p - 1)],
                [playing ? '⏸' : '▶', playing ? s.pause : s.play, () => setPlaying((v) => !v)],
                ['▶︎|', s.next, () => go((p) => p + 1)],
                ['⏭', s.end, () => go(last)],
                ['⇅', s.flip, () => setFlipped((f) => !f)],
              ].map(([icon, label, fn]) => (
                <button key={label} onClick={fn} title={label} aria-label={label} className="btn-ghost h-10 min-w-[44px] px-3 text-base">
                  {icon}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-center text-[11px] text-slate-500">{s.keys}</p>
            {(explore ? judgement : mv) && <LayerChips layers={layers} setLayers={setLayers} rs={rs} />}
          </div>

          {/* Evaluation graph + key moments */}
          <div className="panel p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="panel-label mb-0">{s.evalGraph}</span>
              {analysis?.accuracy && (
                <span className="fa-num text-xs text-slate-400">
                  {s.accuracy}: {s.white} <b className="text-slate-200">{analysis.accuracy.w ?? '–'}%</b> · {s.black}{' '}
                  <b className="text-slate-200">{analysis.accuracy.b ?? '–'}%</b>
                </span>
              )}
            </div>
            {analysis?.curve?.length ? (
              <>
                <EvalGraph curve={analysis.curve} moves={graphMoves} ply={ply} onSelect={go} />
                {analysis.engine && (
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="fa-num">{fmt(s.engineUsed, { d: analysis.engine.depth })}</span>
                    {stale && !(progress.total && progress.done < progress.total) && (
                      <button onClick={runAnalysis} className="font-semibold text-indigo-300 hover:text-indigo-200">
                        🔬 {fmt(s.reanalyse, { d: levelParams(level).depth })}
                      </button>
                    )}
                  </div>
                )}
                {progress.total > 0 && progress.done < progress.total && (
                  <div className="mt-2">
                    <Progress done={progress.done} total={progress.total} label={fmt(s.analysing, progress)} />
                  </div>
                )}
                {analysis.grades && (
                  <div className="mt-4">
                    <div className="panel-label">{s.report}</div>
                    <GradeTable w={analysis.grades.w} b={analysis.grades.b} />
                  </div>
                )}
              </>
            ) : explState === 'analysing' || (progress.total && progress.done < progress.total) ? (
              <Progress done={progress.done} total={progress.total} label={fmt(s.analysing, progress)} />
            ) : (
              <button onClick={runAnalysis} className="btn-ghost w-full py-3 text-sm">
                🔬 {s.analyse}
              </button>
            )}

            <div className="mt-4">
              <div className="panel-label">{s.keyMoments}</div>
              {keyMoments.length ? (
                <div className="flex flex-wrap gap-1.5">
                  {keyMoments.map((m) => {
                    const q = QUALITY[m.quality];
                    return (
                      <button
                        key={m.ply}
                        onClick={() => go(m.ply)}
                        className={`fa-num flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold ring-1 transition ${
                          m.ply === ply ? 'bg-indigo-500/20 ring-indigo-400/60 text-slate-100' : 'bg-white/[0.04] ring-white/10 text-slate-300 hover:bg-white/[0.08]'
                        }`}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ background: q?.color || '#8b93a7' }} />
                        <span dir="ltr">
                          {Math.ceil(m.ply / 2)}
                          {m.ply % 2 ? '.' : '…'} {san[m.ply - 1]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500">{s.noKeyMoments}</p>
              )}
            </div>
          </div>
        </div>

        {/* Side column */}
        <div className="flex flex-col gap-4">
          <section className="panel p-4">
            <h1 className="text-lg font-extrabold leading-snug text-slate-100">{game.title}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>{game.event}</span>
              {game.site && <span>· {game.site}</span>}
              {game.year && <span className="fa-num">· {game.year}</span>}
              {game.round && <span className="fa-num">· R{game.round}</span>}
              <ResultChip result={game.result} s={s} />
            </div>
            {game.opening && (
              <div className="mt-3 flex items-center gap-3 rounded-xl bg-amber-500/10 p-3 ring-1 ring-amber-400/25">
                <span className="text-xl">📖</span>
                <div className="min-w-0 flex-1">
                  <div className="panel-label mb-0.5">{s.openingPlayed}</div>
                  <div dir="ltr" className="text-sm font-bold text-amber-100" style={{ textAlign: 'start' }}>
                    {game.opening.name} <span className="font-mono text-xs font-medium text-amber-300/70">{game.opening.eco || game.eco}</span>
                  </div>
                </div>
                {game.opening.course && (
                  <button onClick={() => navigate(`/openings/${game.opening.course}`)} className="shrink-0 rounded-lg bg-amber-400/15 px-2.5 py-1.5 text-xs font-bold text-amber-200 ring-1 ring-amber-400/30 transition hover:bg-amber-400/25">
                    {s.learnOpening} →
                  </button>
                )}
              </div>
            )}
            <div className="mt-3 rounded-xl bg-white/[0.04] p-3 ring-1 ring-white/10">
              <div className="panel-label">{s.whyFamous}</div>
              <p className="text-sm leading-6 text-slate-300" dir={dirOf(game.why?.[lang] || game.why?.en)}>
                <BidiContent text={game.why?.[lang] || game.why?.en} />
              </p>
            </div>
          </section>

          <Professor
            s={s}
            fmt={fmt}
            user={user}
            state={explState}
            error={explError}
            expl={expl}
            ply={ply}
            san={san}
            progress={progress}
            onExplain={explain}
          />

          {explore ? (
            <TryCard
              s={s}
              fmt={fmt}
              rs={rs}
              t={t}
              mv={lastTry}
              judgement={judgement}
              pending={tries[tryKey] === 'pending'}
              notes={tryInsight?.notes || []}
              gameSan={explore.moves.length === 1 ? san[explore.fromPly] : null}
              orientation={flipped ? 'black' : 'white'}
              user={user}
              expl={tryExpl[tryKey]}
              onReply={playReply}
              onExplain={explainTry}
              onBack={() => setExplore(null)}
            />
          ) : (
          <MoveCard
            fenBefore={ply > 0 ? positions[ply - 1].fen : null}
            fenAfter={cur.fen}
            orientation={flipped ? 'black' : 'white'}
            s={s}
            fmt={fmt}
            rs={rs}
            t={t}
            mv={mv}
            full={!!full}
            notes={insight?.notes || []}
            busy={progress.total > 0 && progress.done < progress.total}
            progress={progress}
            onAnalyse={runAnalysis}
          />
          )}

          <MoveList san={san} ply={ply} go={go} qualities={analysis?.qualities} grades={full?.map((m) => m.grade)} s={s} />
        </div>
      </div>
    </div>
  );
}

function NameBar({ name, elo }) {
  return (
    <div className="flex items-center justify-between px-1 text-sm">
      <span className="font-bold text-slate-100" dir="ltr">
        {fullName(name)}
      </span>
      {elo ? <span className="fa-num rounded bg-white/10 px-1.5 py-0.5 text-[11px] font-semibold text-slate-400">{elo}</span> : null}
    </div>
  );
}

function Progress({ done, total, label }) {
  const pct = total ? Math.round((done / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1.5 text-xs text-slate-400">{label}</div>
      <div className="h-2 overflow-hidden rounded-full bg-white/10">
        <div className="h-full rounded-full bg-indigo-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function Professor({ s, fmt, user, state, error, expl, ply, san, progress, onExplain }) {
  const momentText = expl?.moments?.[ply];
  return (
    <section className="panel p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-b from-indigo-400 to-indigo-600 text-lg text-snow">🎓</span>
          <span className="text-sm font-bold text-slate-100">{s.professor}</span>
        </div>
        <DepthSwitch compact />
      </div>

      {state === 'loading' && <div className="h-24 animate-pulse rounded-xl bg-white/[0.04]" />}

      {state === 'ready' && expl && (
        <div className="flex flex-col gap-3">
          {momentText && (
            <div className="pop-in rounded-xl bg-indigo-500/10 p-3 ring-1 ring-indigo-400/30">
              <div className="mb-1 text-[11px] font-bold uppercase tracking-wider text-indigo-300">
                {s.momentHere} · <span dir="ltr">{Math.ceil(ply / 2)}{ply % 2 ? '.' : '…'} {san[ply - 1]}</span>
              </div>
              <p className="ai-text text-sm leading-6 text-slate-100" dir={dirOf(momentText)}>
                <BidiContent text={momentText} />
              </p>
            </div>
          )}
          <div className="max-h-[360px] overflow-y-auto ai-text whitespace-pre-wrap text-[14px] leading-7 text-slate-200" dir={dirOf(expl.story)}>
            <BidiContent text={expl.story} />
          </div>
          <p className="text-[11px] text-slate-500">💾 {s.cachedNote}</p>
        </div>
      )}

      {(state === 'none' || state === 'error') && (
        <div className="flex flex-col gap-3">
          {error && <p className="rounded-lg bg-rose-500/10 px-3 py-2 text-sm text-rose-300">{error}</p>}
          {user ? (
            <>
              <p className="text-sm leading-6 text-slate-400">{s.explainHint}</p>
              <button onClick={onExplain} className="btn-brand w-full py-3">
                ✨ {s.explain}
              </button>
            </>
          ) : (
            <>
              <p className="text-sm leading-6 text-slate-300">🎓 {s.signIn}</p>
              <button onClick={() => useAuthStore.getState().openModal('login')} className="btn-brand w-full py-2.5">
                {s.signInBtn}
              </button>
            </>
          )}
        </div>
      )}

      {state === 'analysing' && <Progress done={progress.done} total={progress.total} label={fmt(s.analysing, progress)} />}
      {state === 'writing' && (
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3 text-sm text-slate-300 ring-1 ring-white/10">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-400 border-t-transparent" />
          {s.writing}
        </div>
      )}
    </section>
  );
}

const LIST_MARKS = new Set(['brilliant', 'great', 'inaccuracy', 'mistake', 'miss', 'blunder']);

function MoveList({ san, ply, go, qualities, grades, s }) {
  const ref = useRef(null);
  useEffect(() => {
    // Keep the current move in view by scrolling the list box only: the page
    // itself never moves (scrollIntoView would scroll the window too).
    const box = ref.current;
    const el = box?.querySelector('[data-active="1"]');
    if (!box || !el) return;
    const top = el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
    const bottom = top + el.offsetHeight;
    if (top < box.scrollTop) box.scrollTop = top - 4;
    else if (bottom > box.scrollTop + box.clientHeight) box.scrollTop = bottom - box.clientHeight + 4;
  }, [ply]);
  const rows = [];
  for (let i = 0; i < san.length; i += 2) rows.push(i);
  const cell = (i) => {
    if (i >= san.length) return <span />;
    const q = qualities?.[i];
    const g = grades?.[i];
    const mark = grades ? null : q && q !== 'good' ? QUALITY[q] : null;
    const gMark = g && LIST_MARKS.has(g) ? GRADE_STYLE[g] : null;
    const active = ply === i + 1;
    return (
      <button
        data-active={active ? '1' : '0'}
        onClick={() => go(i + 1)}
        className={`flex items-center gap-1 rounded-md px-2 py-1 text-start font-mono text-[13px] transition ${
          active ? 'bg-indigo-500/30 text-slate-100' : 'text-slate-300 hover:bg-white/[0.06]'
        }`}
      >
        {san[i]}
        {mark && <span className="h-1.5 w-1.5 rounded-full" style={{ background: mark.color }} />}
        {gMark && (
          <span className="text-[11px] font-black" style={{ color: gMark.color }}>
            {gMark.symbol}
          </span>
        )}
      </button>
    );
  };
  return (
    <section className="panel p-4">
      <div className="panel-label">{s.moves}</div>
      <div ref={ref} className="max-h-[260px] overflow-y-auto" dir="ltr">
        <div className="grid grid-cols-[36px_1fr_1fr] gap-x-1 gap-y-0.5">
          {rows.map((i) => (
            <div key={i} className="contents">
              <span className="fa-num py-1 text-end text-xs text-slate-500">{i / 2 + 1}.</span>
              {cell(i)}
              {cell(i + 1)}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// The selected move, graded: what it was worth, the better move and the line.
function MoveCard({ s, fmt, rs, t, mv, full, notes, busy, progress, onAnalyse, fenBefore, fenAfter, orientation }) {
  const g = useGrades();
  const [show, setShow] = useState(null); // 'better' | 'next'
  useEffect(() => setShow(null), [mv]);
  if (!full) {
    return (
      <section className="panel p-4">
        <div className="panel-label">{s.thisMove}</div>
        {busy ? (
          <Progress done={progress.done} total={progress.total} label={fmt(s.analysing, progress)} />
        ) : (
          <button onClick={onAnalyse} className="btn-primary w-full py-2.5 text-sm">
            🔬 {s.analyseMoves}
          </button>
        )}
        <p className="mt-2 text-xs leading-5 text-slate-500">{s.stepHint}</p>
      </section>
    );
  }
  if (!mv) {
    return (
      <section className="panel p-4">
        <div className="panel-label">{s.thisMove}</div>
        <p className="text-xs leading-5 text-slate-400">{s.stepHint}</p>
      </section>
    );
  }
  const grade = gradeOfMove(mv);
  return (
    <section className="panel p-4">
      <div className="flex flex-wrap items-center gap-2" dir="ltr">
        <span className="font-mono text-lg font-extrabold text-slate-100">
          {Math.ceil(mv.ply / 2)}
          {mv.color === 'w' ? '.' : '...'} {mv.san}
        </span>
        <GradeChip grade={grade} />
        <span className="fa-num ms-auto font-mono text-xs text-slate-400">
          {mv.evalBefore} → {mv.evalAfter}
        </span>
      </div>
      <p className="mt-1.5 text-xs leading-5 text-slate-400" dir="auto">
        {g.hint(grade)}
      </p>
      {!mv.isBest && mv.bestSan && (
        <div className="mt-3 rounded-xl bg-emerald-500/10 p-3 ring-1 ring-emerald-400/20">
          <div className="text-xs font-bold text-emerald-300">
            {s.bestWas}{' '}
            <span className="font-mono" dir="ltr">
              {mv.bestSan}
            </span>
          </div>
          {mv.bestLineSan?.length > 1 && (
            <div className="mt-1 text-[11px] leading-5 text-emerald-200/70">
              {s.engineLine}:{' '}
              <bdi dir="ltr" className="font-mono">
                {mv.bestLineSan.join(' ')}
              </bdi>
            </div>
          )}
        </div>
      )}
      {notes.length > 0 && <InsightNotes notes={notes} t={t} rs={rs} />}
      <PreviewButtons
        items={[
          !mv.isBest && mv.bestLineSan?.length ? ['better', s.previewBetter, fenBefore, mv.bestLineSan] : null,
          mv.replyLineSan?.length ? ['next', s.previewNext, fenAfter, mv.replyLineSan] : null,
        ]}
        show={show}
        setShow={setShow}
        orientation={orientation}
        t={t}
      />
      <p className="mt-3 text-[11px] leading-4 text-slate-500">♟ {s.tryHint}</p>
    </section>
  );
}

// Buttons that open a small board playing a line (the better move, what follows).
function PreviewButtons({ items, show, setShow, orientation, t }) {
  const list = items.filter(Boolean);
  if (!list.length) return null;
  const open = list.find(([k]) => k === show);
  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-1.5">
        {list.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setShow(show === k ? null : k)}
            aria-pressed={show === k}
            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold ring-1 transition ${
              show === k ? 'bg-violet-500/25 text-violet-100 ring-violet-400/50' : 'bg-white/[0.04] text-slate-300 ring-white/10 hover:bg-white/[0.08]'
            }`}
          >
            ▶ {label}
          </button>
        ))}
      </div>
      {open && <LinePreview key={open[0] + open[2]} line={{ fen: open[2], moves: sanToUci(open[2], open[3]) }} orientation={orientation} labels={t.previewControls} />}
    </div>
  );
}

// The line you are trying, above the board.
function ExploreBanner({ explore, s, onBack }) {
  const startPly = explore.fromPly; // moves played before your first one
  const label = explore.moves
    .map((m, i) => {
      const p = startPly + i; // 0-based ply index of this move
      const no = Math.floor(p / 2) + 1;
      return p % 2 === 0 ? `${no}. ${m.san}` : i === 0 ? `${no}… ${m.san}` : m.san;
    })
    .join(' ');
  return (
    <div className="mb-2 flex items-center gap-2 rounded-xl bg-violet-500/15 px-3 py-1.5 text-xs ring-1 ring-violet-400/30">
      <span className="font-bold text-violet-200">✏️ {s.yourLine}</span>
      <span className="min-w-0 flex-1 truncate font-mono text-violet-100" dir="ltr">
        {label}
      </span>
      <button onClick={onBack} className="shrink-0 rounded-lg bg-white/10 px-2 py-1 font-bold text-slate-100 hover:bg-white/15">
        ↩ {s.backToGame}
      </button>
    </div>
  );
}

// A move you tried: Stockfish's verdict, its answer, mates and previews.
function TryCard({ s, fmt, rs, t, mv, judgement: j, pending, notes, gameSan, orientation, user, expl, onReply, onExplain, onBack }) {
  const g = useGrades();
  const [show, setShow] = useState(null);
  useEffect(() => setShow(null), [mv]);
  if (!mv) return null;
  const moveNo = (() => {
    const parts = mv.before.split(' ');
    const n = Number(parts[5]) || 1;
    return mv.color === 'w' ? `${n}.` : `${n}...`;
  })();
  const side = (c) => (c === 'w' ? s.white : s.black);
  return (
    <section className="panel p-4 ring-1 ring-violet-400/30">
      <div className="flex flex-wrap items-center gap-2" dir="ltr">
        <span className="font-mono text-lg font-extrabold text-slate-100">
          {moveNo} {mv.san}
        </span>
        {j && <GradeChip grade={j.grade} />}
        {j && (
          <span className="fa-num ms-auto font-mono text-xs text-slate-400">
            {j.evalBefore} → {j.evalAfter}
          </span>
        )}
      </div>
      {gameSan && gameSan !== mv.san && (
        <p className="mt-1 text-[11px] text-slate-500">
          {s.gameMove.split('{san}')[0]}
          <span className="font-mono" dir="ltr">
            {gameSan}
          </span>
        </p>
      )}
      {pending && <p className="mt-2 animate-pulse text-xs text-slate-400">{s.judging}</p>}
      {j && (
        <>
          <p className="mt-1.5 text-xs leading-5 text-slate-400">{g.hint(j.grade)}</p>
          {j.mate && (
            <div className={`mt-2 rounded-lg px-3 py-2 text-sm font-bold ring-1 ${j.mate.by === mv.color ? 'bg-emerald-500/15 text-emerald-200 ring-emerald-400/30' : 'bg-rose-500/15 text-rose-200 ring-rose-400/30'}`}>
              ♚ {j.mate.in === 0 ? s.mateNow : fmt(s.mateFor, { n: j.mate.in, side: side(j.mate.by) })}
            </div>
          )}
          {!j.isBest && j.bestSan && (
            <div className="mt-2 text-xs font-bold text-emerald-300">
              {s.bestWas}{' '}
              <span className="font-mono" dir="ltr">
                {j.bestSan}
              </span>
            </div>
          )}
          {j.replyLineSan?.length > 0 && (
            <div className="mt-2 rounded-xl bg-rose-500/10 p-2.5 ring-1 ring-rose-400/20">
              <div className="text-xs font-bold text-rose-200">{s.stockfishAnswer}</div>
              <div className="mt-0.5 font-mono text-[11px] leading-5 text-rose-100/80" dir="ltr">
                {j.replyLineSan.join(' ')}
              </div>
            </div>
          )}
          {notes.length > 0 && <InsightNotes notes={notes} t={t} rs={rs} />}
          <PreviewButtons
            items={[
              j.replyLineSan?.length ? ['answer', s.previewAnswer, mv.after, j.replyLineSan] : null,
              !j.isBest && j.bestLineSan?.length ? ['better', s.previewBetter, mv.before, j.bestLineSan] : null,
            ]}
            show={show}
            setShow={setShow}
            orientation={orientation}
            t={t}
          />
          <div className="mt-3 flex flex-wrap gap-1.5">
            {j.replyLineSan?.length > 0 && (
              <button onClick={onReply} className="btn-ghost px-3 py-1.5 text-xs">
                🤖 {s.playReply}
              </button>
            )}
            {user ? (
              <button onClick={onExplain} disabled={expl?.streaming} className="btn-ghost px-3 py-1.5 text-xs">
                🎓 {s.explainTry}
              </button>
            ) : (
              <span className="text-[11px] text-slate-500">{s.signInToExplain}</span>
            )}
          </div>
          {(expl?.text || expl?.streaming) && (
            <p dir={dirOf(expl.text)} className="ai-text mt-3 whitespace-pre-wrap rounded-xl bg-indigo-500/10 p-3 text-[14px] leading-7 text-slate-100 ring-1 ring-indigo-400/20">
              <BidiContent text={expl.text} />
              {expl.streaming && <span className="ms-0.5 inline-block h-4 w-1.5 animate-blink rounded-sm bg-indigo-300" />}
            </p>
          )}
        </>
      )}
      <button onClick={onBack} className="mt-3 w-full rounded-lg py-1.5 text-xs font-semibold text-slate-400 ring-1 ring-white/10 hover:bg-white/5">
        ↩ {s.backToGame}
      </button>
    </section>
  );
}
