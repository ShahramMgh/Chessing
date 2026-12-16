import { create } from 'zustand';
import { Chess } from 'chess.js';
import { getEngine, engineIsFast } from '../engine/stockfishEngine.js';
import { analyzeGame, summarizeAnalysis } from '../analysis/gameAnalysis.js';
import { getEngineLevel, levelParams, deepEnough } from '../analysis/engineLevels.js';
import { api } from '../lib/api.js';
import { extractFeatures } from '../analysis/positionFeatures.js';
import { toWhiteScore, pvToSan } from '../lib/chessUtils.js';
import { formatEval } from '../lib/i18n.js';
import { streamCoach } from '../api/coach.js';
import { useGameStore } from './gameStore.js';
import { learnerRating, useAuthStore } from './authStore.js';
import { classifyMove } from '../analysis/moveQuality.js';
import { sfx } from '../lib/sound.js';

// The analysis board: step through a finished game move by move.
// Stockfish supplies every number (full-game pass + deeper look at the selected
// position in In-depth mode); the professor explains a move only when asked,
// and each explanation is kept so revisiting a move costs nothing.

const DEEP_LOOK_DEPTH = engineIsFast() ? 20 : 18;
const LIVE_DEPTH = engineIsFast() ? 18 : 15; // exploring your own moves
let loadSeq = 0;

// Stockfish results per position while exploring (side-to-move scores).
const evalCache = new Map();
const negate = (s) => ({ cp: s.cp == null ? null : -s.cp, mate: s.mate == null ? null : -s.mate });
async function evalFen(fen) {
  if (evalCache.has(fen)) return evalCache.get(fen);
  const c = new Chess(fen);
  let res;
  if (c.isCheckmate()) res = { score: { cp: -100000, mate: null }, best: null, lines: [], over: 'mate' };
  else if (c.isGameOver()) res = { score: { cp: 0, mate: null }, best: null, lines: [], over: 'draw' };
  else {
    const r = await getEngine().analyze(fen, { depth: LIVE_DEPTH, multipv: 3 });
    const top = r.lines[0] || {};
    res = {
      score: { cp: top.cp ?? null, mate: top.mate ?? null },
      best: r.bestmove || top.move || null,
      lines: r.lines.map((l) => ({
        san: pvToSan(fen, l.pv, 1)[0] || l.move,
        evalText: formatEval(toWhiteScore(fen, { cp: l.cp, mate: l.mate })),
        lineSan: pvToSan(fen, l.pv, 8),
      })),
    };
  }
  if (evalCache.size > 400) evalCache.delete(evalCache.keys().next().value);
  evalCache.set(fen, res);
  return res;
}

/** Rate a move played from `fenBefore` (chess.js move object). */
async function judgeMove(fenBefore, mv) {
  const before = await evalFen(fenBefore);
  const after = await evalFen(mv.after);
  const q = classifyMove({
    beforeScore: before.score,
    afterScore: negate(after.score),
    isBestMove: !!before.best && before.best.slice(0, 4) === mv.from + mv.to,
    playedMove: mv,
  });
  const bestSan = before.best ? pvToSan(fenBefore, [before.best], 1)[0] : null;
  return { ...q, bestSan, bestLineSan: before.lines[0]?.lineSan || [], mate: after.over === 'mate' };
}

const EMPTY = () => ({
  source: null, // { kind: 'local' | 'online', id }
  meta: null, // { white, black, result, reason, learnerColor, opening, review }
  moves: [], // SAN
  status: 'idle', // 'idle' | 'analyzing' | 'ready' | 'error'
  progress: { done: 0, total: 0 },
  analysis: null, // result of analyzeGame()
  ply: 0, // 0 = start position, n = after the n-th move
  variation: null, // { fromPly, san: [...], index } — previewing an engine line
  deepLines: {}, // ply -> [{ san, evalText, lineSan }] (In-depth: top 3 at the position before move `ply`)
  explanations: {}, // ply -> { text, streaming, error }; 'v:<fen>|<san>' for explored moves
  live: null, // { fen, cp, mate, lines } — Stockfish on the position shown while exploring
  judgements: {}, // '<fenBefore>|<san>' -> { key, cpLoss, bestSan, ... } for moves you tried
  retry: null, // { ply, tries, status: 'trying'|'checking'|'wrong'|'solved'|'revealed', hint, wrongSan }
  retryDone: {}, // ply -> 'solved' | 'revealed'
  reviewState: 'idle', // written review: 'idle' | 'writing' | 'done' | 'error'
  error: null,
  refining: null, // { done, total } while a deeper pass runs behind the board
});

export const useAnalysisStore = create((set, get) => ({
  ...EMPTY(),

  /**
   * Open a game on the board. `precomputed` (from the post-game review) skips the
   * Stockfish pass when it was run at the current depth.
   */
  async open({ source, moves, meta, precomputed = null }) {
    const seq = ++loadSeq;
    set({ ...EMPTY(), source, meta, moves, status: 'analyzing', ply: moves.length });
    const live = () => seq === loadSeq;
    const run = (params, onProgress) =>
      analyzeGame(moves, meta?.learnerColor ?? null, { ...params, isCancelled: () => !live(), onProgress });

    // Stockfish strength from Settings. The board opens at once with a quick
    // pass (or the post-game one), then a deeper pass at the chosen level runs
    // in the background and replaces it when done.
    const level = getEngineLevel();
    let first = precomputed;
    try {
      if (!first) {
        const quick = level === 'quick' || moves.length <= 2 ? levelParams(level) : levelParams('quick');
        first = await run(quick, (done, total) => live() && set({ progress: { done, total } }));
      }
    } catch (err) {
      console.error('[analysis] failed', err);
      return live() && set({ status: 'error', error: String(err?.message || err) });
    }
    if (!first || !live()) return;
    set({ analysis: first, status: 'ready', meta: { ...meta, opening: meta?.opening || first.opening } });
    get()._afterSelect();

    let final = first;
    if (!deepEnough(first, level)) {
      set({ refining: { done: 0, total: moves.length + 1 } });
      try {
        const deep = await run(levelParams(level), (done, total) => live() && set({ refining: { done, total } }));
        if (!deep || !live()) return;
        final = deep;
        set({ analysis: deep, refining: null });
        get()._afterSelect();
      } catch (err) {
        console.error('[analysis] deeper pass failed', err);
        if (live()) set({ refining: null });
      }
    }
    // A player analysing their own online game: keep the summary for their profile.
    if (live() && source?.kind === 'online' && meta?.learnerColor && useAuthStore.getState().user) {
      api('/api/analyses', {
        method: 'POST',
        body: { source: 'online', gameId: source.id, summary: summarizeAnalysis(final, meta.learnerColor) },
      }).catch(() => {});
    }
  },

  close() {
    loadSeq++;
    set(EMPTY());
  },

  goto(ply) {
    const n = get().moves.length;
    set({ ply: Math.max(0, Math.min(n, ply)), variation: null, retry: null });
    get()._afterSelect();
    get()._live();
  },
  next() {
    const v = get().variation;
    if (v) {
      set({ variation: { ...v, index: Math.min(v.san.length, v.index + 1) } });
      return get()._live();
    }
    get().goto(get().ply + 1);
  },
  prev() {
    const v = get().variation;
    if (v) {
      set({ variation: v.index <= 1 ? null : { ...v, index: v.index - 1 } });
      return get()._live();
    }
    get().goto(get().ply - 1);
  },

  /** Jump to the next move of the learner rated inaccuracy or worse. */
  nextMistake() {
    const { analysis, ply } = get();
    if (!analysis) return;
    const m = analysis.moves.find(
      (x) => x.ply > ply && x.byLearner && ['inaccuracy', 'mistake', 'blunder'].includes(x.quality)
    );
    if (m) get().goto(m.ply);
  },

  /** Preview an engine line on the board, starting from the position before move `fromPly`. */
  showVariation(fromPly, san, index = san.length) {
    set({ variation: { fromPly, san, index } });
    get()._live();
  },
  exitVariation() {
    set({ variation: null });
    get()._live();
  },
  /** Jump to a ply inside the line being explored. */
  gotoVariation(index) {
    const v = get().variation;
    if (!v) return;
    set({ variation: { ...v, index: Math.max(1, Math.min(v.san.length, index)) } });
    get()._live();
  },

  // ---------------------------------------------------------------------
  //  Exploring: play your own moves anywhere in the game
  // ---------------------------------------------------------------------

  /** Legal destinations for the piece on `square` in the shown position. */
  legalTargets(square) {
    if (get().status !== 'ready') return [];
    const s = get().retry?.status;
    if (s === 'checking') return [];
    try {
      return new Chess(get().boardFen())
        .moves({ square, verbose: true })
        .map((m) => ({ to: m.to, capture: !!m.captured }));
    } catch {
      return [];
    }
  },

  /** Play a move on the board. Returns true when legal. */
  playMove(from, to, promotion = 'q') {
    const s = get();
    if (!s.analysis || s.status !== 'ready') return false;
    const fenBefore = get().boardFen();
    let mv;
    try {
      mv = new Chess(fenBefore).move({ from, to, promotion });
    } catch {
      return false;
    }
    if (!mv) return false;
    mv.captured ? sfx.capture() : sfx.move();
    if (s.retry && s.retry.status !== 'solved' && s.retry.status !== 'revealed') {
      get()._retryMove(fenBefore, mv);
      return true;
    }
    const v = s.variation;
    if (v) {
      const base = v.san.slice(0, v.index);
      if (v.san[v.index] === mv.san) set({ variation: { ...v, index: v.index + 1 } });
      else set({ variation: { fromPly: v.fromPly, san: [...base, mv.san], index: base.length + 1, user: true } });
    } else if (s.moves[s.ply] === mv.san) {
      // Same as the game: just step forward.
      get().goto(s.ply + 1);
      return true;
    } else {
      set({ variation: { fromPly: s.ply + 1, san: [mv.san], index: 1, user: true } });
    }
    get()._judge(fenBefore, mv);
    get()._live();
    return true;
  },

  /** Extend the explored line with an engine line from the shown position. */
  playLine(lineSan) {
    const s = get();
    const v = s.variation;
    if (v) set({ variation: { fromPly: v.fromPly, san: [...v.san.slice(0, v.index), ...lineSan], index: v.index + 1, user: true } });
    else set({ variation: { fromPly: s.ply + 1, san: lineSan, index: 1, user: true } });
    get()._live();
  },

  async _judge(fenBefore, mv) {
    const key = `${fenBefore}|${mv.san}`;
    if (get().judgements[key]) return;
    try {
      const j = await judgeMove(fenBefore, mv);
      set((st) => ({ judgements: { ...st.judgements, [key]: j } }));
    } catch (err) {
      console.error('[analysis] judge failed', err);
    }
  },

  /** The move just played in the explored line, with its position before. */
  currentTry() {
    const { variation, analysis } = get();
    if (!variation || !analysis || variation.index < 1) return null;
    const c = new Chess(analysis.fens[variation.fromPly - 1]);
    let fenBefore = c.fen();
    let mv = null;
    for (const san of variation.san.slice(0, variation.index)) {
      fenBefore = c.fen();
      try {
        mv = c.move(san);
      } catch {
        return null;
      }
    }
    return mv ? { fenBefore, mv, key: `${fenBefore}|${mv.san}` } : null;
  },

  // Stockfish on the shown position, when it is not a game position we already know.
  async _live() {
    const fen = get().boardFen();
    if (get().live?.fen === fen) return;
    set({ live: { fen, loading: true, lines: [] } });
    try {
      const ev = await evalFen(fen);
      if (get().boardFen() !== fen) return;
      const w = toWhiteScore(fen, ev.score);
      set({ live: { fen, loading: false, cp: w.cp, mate: w.mate, lines: ev.lines, over: ev.over || null } });
      // Make sure the last explored move gets its rating too.
      const cur = get().currentTry();
      if (cur && get().variation?.user && !get().judgements[cur.key]) get()._judge(cur.fenBefore, cur.mv);
    } catch (err) {
      console.error('[analysis] live eval failed', err);
    }
  },

  // ---------------------------------------------------------------------
  //  Retry: find a better move where you went wrong
  // ---------------------------------------------------------------------

  /** Mistakes of the learner, in game order. */
  learnerMistakes() {
    const a = get().analysis;
    if (!a) return [];
    return a.moves.filter((x) => x.byLearner && ['inaccuracy', 'mistake', 'blunder'].includes(x.quality));
  },
  startRetry(ply) {
    const m = get().analysis?.moves[ply - 1];
    if (!m) return;
    set({ ply: ply - 1, variation: null, retry: { ply, tries: 0, status: 'trying', hint: null, wrongSan: null } });
    get()._live();
  },
  nextRetry() {
    const cur = get().retry?.ply ?? 0;
    const next = get().learnerMistakes().find((x) => x.ply > cur && get().retryDone[x.ply] !== 'solved');
    if (next) get().startRetry(next.ply);
    else set({ retry: { ...get().retry, status: 'finished' } });
  },
  exitRetry() {
    const r = get().retry;
    set({ retry: null, variation: null });
    if (r) get().goto(r.ply);
  },
  retryHint() {
    const r = get().retry;
    const m = r && get().analysis.moves[r.ply - 1];
    if (m?.bestUci) set({ retry: { ...r, hint: m.bestUci.slice(0, 2) } });
  },
  retryReveal() {
    const r = get().retry;
    const m = r && get().analysis.moves[r.ply - 1];
    if (!m) return;
    set((st) => ({
      retry: { ...r, status: 'revealed', hint: null },
      retryDone: { ...st.retryDone, [r.ply]: st.retryDone[r.ply] || 'revealed' },
      variation: m.bestLineSan?.length ? { fromPly: r.ply, san: m.bestLineSan, index: 1 } : null,
    }));
    get()._live();
  },
  async _retryMove(fenBefore, mv) {
    const r = get().retry;
    const m = get().analysis.moves[r.ply - 1];
    // Show the move while Stockfish checks it.
    set({ retry: { ...r, status: 'checking' }, variation: { fromPly: r.ply, san: [mv.san], index: 1, user: true } });
    let ok = false;
    if (mv.san !== m.san) {
      try {
        const j = await judgeMove(fenBefore, mv);
        set((st) => ({ judgements: { ...st.judgements, [`${fenBefore}|${mv.san}`]: j } }));
        ok = j.isBest || j.key === 'good' || j.key === 'brilliant' || j.mate;
      } catch {
        ok = false;
      }
    }
    if (get().retry?.ply !== r.ply) return; // left retry meanwhile
    if (ok) {
      sfx.correct();
      set((st) => ({ retry: { ...st.retry, status: 'solved', hint: null, tries: r.tries + 1 }, retryDone: { ...st.retryDone, [r.ply]: 'solved' } }));
      get()._live();
    } else {
      sfx.wrong();
      set({ retry: { ...r, status: 'wrong', tries: r.tries + 1, wrongSan: mv.san }, variation: null });
    }
  },

  /** FEN currently shown on the board (game position or engine-line preview). */
  boardFen() {
    const { analysis, ply, variation } = get();
    if (!analysis) return new Chess().fen();
    if (variation) {
      const c = new Chess(analysis.fens[variation.fromPly - 1]);
      for (const san of variation.san.slice(0, variation.index)) {
        try {
          c.move(san);
        } catch {
          break;
        }
      }
      return c.fen();
    }
    return analysis.fens[ply];
  },

  // In-depth mode: a deeper multi-line look at the position before the selected move.
  async _afterSelect() {
    const { analysis, ply, deepLines } = get();
    if (!analysis || ply < 1 || deepLines[ply] || useGameStore.getState().depth !== 'deep') return;
    const fen = analysis.fens[ply - 1];
    try {
      const res = await getEngine().analyze(fen, { depth: DEEP_LOOK_DEPTH, multipv: 3 });
      const lines = res.lines.map((l) => ({
        san: pvToSan(fen, l.pv, 1)[0] || l.move,
        evalText: formatEval(toWhiteScore(fen, { cp: l.cp, mate: l.mate })),
        lineSan: pvToSan(fen, l.pv, 8),
      }));
      if (get().analysis === analysis) set((st) => ({ deepLines: { ...st.deepLines, [ply]: lines } }));
    } catch (err) {
      console.error('[analysis] deep look failed', err);
    }
  },

  /** Ask the professor for a written review of the whole game (on demand). */
  async writeReview() {
    const { analysis, meta, reviewState } = get();
    if (!analysis || reviewState === 'writing') return;
    const gs = useGameStore.getState();
    const learner = meta?.learnerColor || 'w';
    set({ reviewState: 'writing', meta: { ...meta, review: '' } });
    try {
      let text = '';
      await streamCoach(
        {
          mode: 'review',
          language: gs.lang,
          depth: gs.depth,
          rating: learnerRating(gs.declaredRating),
          playerColor: learner === 'w' ? 'white' : 'black',
          result: meta?.learnerResult || { outcome: '?', reason: meta?.reason || '?' },
          opponent: meta?.opponentName || 'opponent',
          movesText: analysis.movesText,
          keyMoments: analysis.keyMoments,
          stats: analysis.stats,
          opening: meta?.opening?.name || null,
        },
        (chunk) => {
          for (const ch of chunk) {
            if (ch === '\u0001' || ch === '\u0002') text = '';
            else text += ch;
          }
          set((st) => ({ meta: { ...st.meta, review: text } }));
        }
      );
      set({ reviewState: 'done' });
    } catch (err) {
      console.error('[analysis] review failed', err);
      set({ reviewState: 'error' });
    }
  },

  /** Ask the professor to explain the selected move (cached per move). */
  /** Ask the professor about the move you are trying (explored line). */
  async explainTry() {
    const cur = get().currentTry();
    const { analysis, meta, variation, judgements } = get();
    if (!cur || !analysis) return;
    const id = `v:${cur.key}`;
    if (get().explanations[id]?.text || get().explanations[id]?.streaming) return;
    let j = judgements[cur.key];
    if (!j) {
      j = await judgeMove(cur.fenBefore, cur.mv);
      set((st) => ({ judgements: { ...st.judgements, [cur.key]: j } }));
    }
    const before = await evalFen(cur.fenBefore);
    const after = await evalFen(cur.mv.after);
    const gs = useGameStore.getState();
    const learner = meta?.learnerColor || cur.mv.color;
    const patch = (p) => set((st) => ({ explanations: { ...st.explanations, [id]: { ...st.explanations[id], ...p } } }));
    patch({ text: '', streaming: true, error: null });
    const history = [...analysis.moves.slice(0, variation.fromPly - 1).map((x) => x.san), ...variation.san.slice(0, variation.index - 1)];
    const plyNo = history.length + 1;
    try {
      let text = '';
      await streamCoach(
        {
          mode: 'analysis',
          language: gs.lang,
          depth: gs.depth,
          rating: learnerRating(gs.declaredRating),
          playerColor: learner === 'w' ? 'white' : 'black',
          byLearner: cur.mv.color === learner,
          history,
          opening: meta?.opening?.name || null,
          features: extractFeatures(cur.fenBefore, {}),
          move: {
            moveNumber: Math.ceil(plyNo / 2),
            color: cur.mv.color,
            san: cur.mv.san,
            quality: j.key,
            cpLoss: Math.round(j.cpLoss),
            evalBefore: formatEval(toWhiteScore(cur.fenBefore, before.score)),
            evalAfter: after.over === 'mate' ? '#' : formatEval(toWhiteScore(cur.mv.after, after.score)),
            isBest: j.isBest,
            bestSan: j.bestSan,
            bestLineSan: j.bestLineSan,
            replyLineSan: after.lines[0]?.lineSan || [],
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
    } catch (err) {
      console.error('[analysis] explain try failed', err);
      patch({ streaming: false, error: true });
    }
  },

  async explain(ply = get().ply) {
    const { analysis, explanations, meta, deepLines } = get();
    if (!analysis || ply < 1 || explanations[ply]?.text || explanations[ply]?.streaming) return;
    const m = analysis.moves[ply - 1];
    const gs = useGameStore.getState();
    const learner = meta?.learnerColor || m.color;
    const patch = (p) => set((st) => ({ explanations: { ...st.explanations, [ply]: { ...st.explanations[ply], ...p } } }));
    patch({ text: '', streaming: true, error: null });

    // In-depth: use the deeper lines when we have them.
    const deep = deepLines[ply];
    const bestLineSan = deep?.[0]?.lineSan || m.bestLineSan;
    try {
      let text = '';
      await streamCoach(
        {
          mode: 'analysis',
          language: gs.lang,
          depth: gs.depth,
          rating: learnerRating(gs.declaredRating),
          playerColor: learner === 'w' ? 'white' : 'black',
          byLearner: m.color === learner,
          history: analysis.moves.slice(0, ply - 1).map((x) => x.san),
          opening: meta?.opening?.name || null,
          features: extractFeatures(analysis.fens[ply - 1], {}),
          move: {
            moveNumber: m.moveNumber,
            color: m.color,
            san: m.san,
            quality: m.quality,
            cpLoss: m.cpLoss,
            evalBefore: m.evalBefore,
            evalAfter: m.evalAfter,
            isBest: m.isBest,
            bestSan: deep?.[0]?.san || m.bestSan,
            bestLineSan,
            replyLineSan: m.replyLineSan,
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
    } catch (err) {
      console.error('[analysis] explain failed', err);
      patch({ streaming: false, error: true });
    }
  },
}));
