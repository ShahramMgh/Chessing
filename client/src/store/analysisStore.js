import { create } from 'zustand';
import { Chess } from 'chess.js';
import { getEngine } from '../engine/stockfishEngine.js';
import { analyzeGame, PASS_DEPTH, summarizeAnalysis } from '../analysis/gameAnalysis.js';
import { api } from '../lib/api.js';
import { extractFeatures } from '../analysis/positionFeatures.js';
import { toWhiteScore, pvToSan } from '../lib/chessUtils.js';
import { formatEval } from '../lib/i18n.js';
import { streamCoach } from '../api/coach.js';
import { useGameStore } from './gameStore.js';
import { learnerRating, useAuthStore } from './authStore.js';

// The analysis board: step through a finished game move by move.
// Stockfish supplies every number (full-game pass + deeper look at the selected
// position in In-depth mode); the professor explains a move only when asked,
// and each explanation is kept so revisiting a move costs nothing.

const DEEP_LOOK_DEPTH = 18;
let loadSeq = 0;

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
  explanations: {}, // ply -> { text, streaming, error }
  reviewState: 'idle', // written review: 'idle' | 'writing' | 'done' | 'error'
  error: null,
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
    const depth = useGameStore.getState().depth;
    let analysis = precomputed;
    if (!analysis) {
      try {
        analysis = await analyzeGame(moves, meta?.learnerColor ?? null, {
          depth: PASS_DEPTH[depth],
          isCancelled: () => seq !== loadSeq,
          onProgress: (done, total) => seq === loadSeq && set({ progress: { done, total } }),
        });
      } catch (err) {
        console.error('[analysis] failed', err);
        return seq === loadSeq && set({ status: 'error', error: String(err?.message || err) });
      }
    }
    if (!analysis || seq !== loadSeq) return;
    set({ analysis, status: 'ready', meta: { ...meta, opening: meta?.opening || analysis.opening } });
    // A player analysing their own online game: keep the summary for their profile.
    if (source?.kind === 'online' && meta?.learnerColor && useAuthStore.getState().user) {
      api('/api/analyses', {
        method: 'POST',
        body: { source: 'online', gameId: source.id, summary: summarizeAnalysis(analysis, meta.learnerColor) },
      }).catch(() => {});
    }
    get()._afterSelect();
  },

  close() {
    loadSeq++;
    set(EMPTY());
  },

  goto(ply) {
    const n = get().moves.length;
    set({ ply: Math.max(0, Math.min(n, ply)), variation: null });
    get()._afterSelect();
  },
  next() {
    const v = get().variation;
    if (v) return set({ variation: { ...v, index: Math.min(v.san.length, v.index + 1) } });
    get().goto(get().ply + 1);
  },
  prev() {
    const v = get().variation;
    if (v) return set({ variation: v.index <= 1 ? null : { ...v, index: v.index - 1 } });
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
  },
  exitVariation() {
    set({ variation: null });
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
