import { create } from 'zustand';
import { Chess } from 'chess.js';
import { api, subscribe } from '../lib/api.js';
import { navigate } from '../lib/router.js';
import { sfx } from '../lib/sound.js';
import { useAuthStore } from './authStore.js';
import { useGameStore } from './gameStore.js';

// Online play. The server is the referee (moves, clocks, results, Elo); this
// store mirrors its state from Server-Sent Events. No engine and no AI run
// during an online game — both come back on the analysis board afterwards.

let closeLobby = null;
let closeGame = null;

export const useOnlineStore = create((set, get) => ({
  // lobby
  seeks: [],
  online: 0,
  mySeekId: null,
  lobbyError: null,

  // current game (server state + local receive time for clock interpolation)
  game: null,
  receivedAt: 0,
  pendingMove: null, // optimistic move shown until the server confirms
  premoves: [], // [{ from, to }] queued while the opponent thinks
  gameError: null,

  // ---- lobby ----
  enterLobby() {
    if (closeLobby) return;
    closeLobby = subscribe('/api/lobby/stream', {
      lobby: ({ seeks, online }) => {
        const me = useAuthStore.getState().user;
        const mine = seeks.find((s) => s.user.id === me?.id);
        set({ seeks, online, mySeekId: mine ? mine.id : null });
      },
      // Our challenge was accepted (or we already have a game in progress).
      start: ({ gameId }) => navigate(`/game/${gameId}`),
    });
  },
  leaveLobby() {
    closeLobby?.();
    closeLobby = null;
    set({ seeks: [], mySeekId: null });
  },

  async createSeek({ initial, increment, rated, color }) {
    set({ lobbyError: null });
    try {
      const { seek } = await api('/api/seeks', { method: 'POST', body: { initial, increment, rated, color } });
      set({ mySeekId: seek.id });
    } catch (err) {
      set({ lobbyError: err.code });
    }
  },
  async cancelSeek() {
    await api('/api/seeks/mine', { method: 'DELETE' }).catch(() => {});
    set({ mySeekId: null });
  },
  async acceptSeek(id) {
    set({ lobbyError: null });
    try {
      const { gameId } = await api(`/api/seeks/${id}/accept`, { method: 'POST', body: {} });
      navigate(`/game/${gameId}`);
    } catch (err) {
      set({ lobbyError: err.code });
    }
  },

  // ---- game ----
  watchGame(id) {
    get().unwatchGame();
    set({ game: null, gameError: null, pendingMove: null, premoves: [] });
    closeGame = subscribe(`/api/games/${id}/stream`, {
      state: (state) => {
        const prev = get().game;
        set({ game: state, receivedAt: Date.now(), pendingMove: null });
        // Sounds for the opponent's moves and the end of the game.
        if (prev && state.moves.length > prev.moves.length && useGameStore.getState().soundOn) {
          const last = state.moves[state.moves.length - 1];
          if (last.includes('x')) sfx.capture();
          else sfx.move();
          if (last.includes('+') || last.includes('#')) sfx.check();
        }
        // Our turn again: play the first queued premove (an illegal one cancels the queue).
        if (state.status !== 'active') {
          if (get().premoves.length) set({ premoves: [] });
        } else if (state.turn === get().myColor() && get().premoves.length) {
          const [next, ...rest] = get().premoves;
          set({ premoves: rest });
          if (!get().move(next.from, next.to)) set({ premoves: [] });
        }
        if (prev && prev.status === 'active' && state.status !== 'active') {
          if (useGameStore.getState().soundOn) sfx.gameEnd();
          useAuthStore.getState().refresh(); // new rating in the header
        }
      },
    });
  },
  unwatchGame() {
    closeGame?.();
    closeGame = null;
  },

  setPremoves(premoves) {
    set({ premoves });
  },

  myColor() {
    const g = get().game;
    const me = useAuthStore.getState().user;
    if (!g || !me) return null;
    if (g.white.id === me.id) return 'w';
    if (g.black.id === me.id) return 'b';
    return null;
  },

  /** Board position including an optimistic move awaiting confirmation. */
  displayFen() {
    const { game, pendingMove } = get();
    if (!game) return new Chess().fen();
    if (!pendingMove) return game.fen;
    try {
      const c = new Chess(game.fen);
      c.move(pendingMove);
      return c.fen();
    } catch {
      return game.fen;
    }
  },

  legalTargets(square) {
    const { game } = get();
    const color = get().myColor();
    if (!game || game.status !== 'active' || game.turn !== color || get().pendingMove) return [];
    try {
      return new Chess(game.fen)
        .moves({ square, verbose: true })
        .map((m) => ({ to: m.to, capture: !!m.captured || m.flags.includes('e') }));
    } catch {
      return [];
    }
  },

  /** Try a move; returns true if it was legal locally (the server has the last word). */
  move(from, to) {
    const { game } = get();
    const color = get().myColor();
    if (!game || game.status !== 'active' || game.turn !== color || get().pendingMove) return false;
    const c = new Chess(game.fen);
    let res;
    try {
      res = c.move({ from, to, promotion: 'q' });
    } catch {
      return false;
    }
    if (!res) return false;
    const mv = { from, to, promotion: res.promotion };
    set({ pendingMove: mv });
    if (useGameStore.getState().soundOn) (res.captured ? sfx.capture : sfx.move)();
    api(`/api/games/${game.id}/move`, { method: 'POST', body: mv }).catch((err) => {
      set({ pendingMove: null, gameError: err.code });
    });
    return true;
  },

  async action(kind, body = {}) {
    const g = get().game;
    if (!g) return;
    try {
      await api(`/api/games/${g.id}/${kind}`, { method: 'POST', body });
    } catch (err) {
      set({ gameError: err.code });
    }
  },
}));
