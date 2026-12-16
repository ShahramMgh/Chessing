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
import { analyseClassic, fullName, loadClassics } from './classicsData.js';
import { ResultChip } from './parts.jsx';
import { useMoveSounds } from '../lib/useMoveSounds.js';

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
  const go = useCallback((p) => setPly((cur) => Math.max(0, Math.min(last, typeof p === 'function' ? p(cur) : p))), [last]);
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

  const runAnalysis = useCallback(async () => {
    cancelRef.current = false;
    setProgress({ done: 0, total: san.length + 1 });
    const a = await analyseClassic(san, depth, (done, total) => setProgress({ done, total }), () => cancelRef.current);
    if (a) setAnalysis(a);
    return a;
  }, [san, depth]);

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
      const d = await api(`/api/classics/${encodeURIComponent(game.id)}/explain`, { method: 'POST', body: { lang, depth, analysis: a } });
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
  const keyMoments = analysis?.keyMoments || [];
  const moment = keyMoments.find((m) => m.ply === ply);
  const arrows = [];
  if (moment?.bestSan) {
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
              <ChessBoardView fen={cur.fen} orientation={flipped ? 'black' : 'white'} lastMove={cur.move ? { from: cur.move.from, to: cur.move.to } : null} arrows={arrows} />
              {quality && QUALITY[quality] && quality !== 'good' && (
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
              <EvalGraph curve={analysis.curve} moves={graphMoves} ply={ply} onSelect={go} />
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
              <p className="text-sm leading-6 text-slate-300" dir="auto">
                {game.why?.[lang] || game.why?.en}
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

          <MoveList san={san} ply={ply} go={go} qualities={analysis?.qualities} s={s} />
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
              <p className="ai-text text-sm leading-6 text-slate-100" dir="auto">
                {momentText}
              </p>
            </div>
          )}
          <div className="max-h-[360px] overflow-y-auto ai-text whitespace-pre-wrap text-[14px] leading-7 text-slate-200" dir="auto">
            {expl.story}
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

function MoveList({ san, ply, go, qualities, s }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.querySelector('[data-active="1"]')?.scrollIntoView({ block: 'nearest' });
  }, [ply]);
  const rows = [];
  for (let i = 0; i < san.length; i += 2) rows.push(i);
  const cell = (i) => {
    if (i >= san.length) return <span />;
    const q = qualities?.[i];
    const mark = q && q !== 'good' ? QUALITY[q] : null;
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
