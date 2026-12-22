import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import { useI18n } from '../lib/useI18n.js';
import { navigate } from '../lib/router.js';
import { useOnlineStore } from '../store/onlineStore.js';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import { tcLabel } from './Lobby.jsx';
import { useIsMobile } from '../lib/useMedia.js';
import { useUiStore } from '../store/uiStore.js';
import { useStrings } from '../lib/strings.js';
import MobileGameLayout from '../components/mobile/MobileGameLayout.jsx';
import { MOBILE_STRINGS } from '../components/mobile/strings.js';
import { usePrefs } from '../store/prefsStore.js';
import DrawTools from '../components/DrawTools.jsx';

export function resultLabel(t, result, reason) {
  if (!result) return t.online.aborted;
  const who = result === '1-0' ? t.online.whiteWins : result === '0-1' ? t.online.blackWins : t.online.draw;
  const why = t.online.reasons[reason] || '';
  return why ? `${who} ${why}` : who;
}

// Live online game. No engine, no hints, no coach while it is in progress.
export default function OnlineGame({ id }) {
  const { t } = useI18n();
  const o = useOnlineStore();
  const premoveOn = usePrefs((p) => p.premove);
  const g = o.game;
  const [confirmResign, setConfirmResign] = useState(false);
  const [now, setNow] = useState(Date.now());
  const mobile = useIsMobile();
  const ms = useStrings(MOBILE_STRINGS);
  const [tab, setTab] = useState('game');
  const setImmersive = useUiStore((s) => s.setImmersive);
  const live = !!g && g.status === 'active';
  useEffect(() => {
    setImmersive(mobile && live);
    return () => setImmersive(false);
  }, [mobile, live, setImmersive]);

  useEffect(() => {
    o.watchGame(id);
    return () => o.unwatchGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Tick the clocks locally between server updates.
  useEffect(() => {
    if (!g?.clockRunning) return;
    const iv = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(iv);
  }, [g?.clockRunning]);

  const color = o.myColor();
  const orientation = color === 'b' ? 'black' : 'white';
  const fen = o.displayFen();

  const lastMove = useMemo(() => {
    if (!g || g.moves.length === 0) return null;
    const c = new Chess();
    let last = null;
    for (const san of g.moves) last = c.move(san);
    return last ? { from: last.from, to: last.to } : null;
  }, [g]);

  if (!g) return <div className="py-20 text-center text-slate-500">…</div>;

  const clock = (side) => {
    if (!g.clocks) return null;
    let ms = side === 'w' ? g.clocks.white : g.clocks.black;
    if (g.clockRunning && g.turn === side) ms = Math.max(0, ms - (now - o.receivedAt));
    return ms;
  };
  const top = orientation === 'white' ? 'b' : 'w';
  const bottom = top === 'w' ? 'b' : 'w';
  const over = g.status !== 'active';
  const myResult =
    color && g.result
      ? g.result === '1/2-1/2'
        ? 'draw'
        : (g.result === '1-0') === (color === 'w')
          ? 'win'
          : 'loss'
      : null;
  const myDelta = color && g.ratingChange ? (color === 'w' ? g.ratingChange.white : g.ratingChange.black) : null;

  const info = (
        <div className="panel p-4">
          <div className="fa-num mb-1 text-xs text-slate-400">
            {tcLabel(t, g.timeControl.initial, g.timeControl.increment)} · {g.rated ? t.lobby.rated : t.lobby.casual}
            {!color && ` · ${t.online.spectating}`}
          </div>
          {!over && <p className="text-xs text-slate-500">🛡️ {t.online.engineOff}</p>}
          {!over && g.timeControl.initial > 0 && g.moves.length < 2 && (
            <p className="mt-1 text-xs text-slate-500">⏱ {t.online.clockStarts}</p>
          )}

          {over && (
            <div className="mt-2 rounded-xl bg-black/30 p-4 text-center ring-1 ring-white/5">
              <div className="text-2xl">{myResult === 'win' ? '🏆' : myResult === 'loss' ? '🏳️' : '🤝'}</div>
              <div className="mt-1 font-extrabold text-slate-100">{resultLabel(t, g.result, g.reason)}</div>
              {myDelta != null && (
                <div className={`fa-num mt-1 text-sm font-bold ${myDelta >= 0 ? 'text-emerald-300' : 'text-red-300'}`}>
                  {t.online.ratingChange}: {myDelta >= 0 ? '+' : ''}
                  {myDelta} → {color === 'w' ? g.ratingChange.whiteAfter : g.ratingChange.blackAfter}
                </div>
              )}
              <div className="mt-4 flex flex-col gap-2">
                {g.moves.length >= 2 && (
                  <button onClick={() => navigate(`/analysis/online/${g.id}`)} className="btn-brand w-full">
                    🔬 {t.online.analyze}
                  </button>
                )}
                <button onClick={() => navigate('/play')} className="btn-ghost w-full">
                  {t.online.backToLobby}
                </button>
              </div>
            </div>
          )}

          {!over && color && (
            <div className="mt-3 flex flex-col gap-2">
              {g.drawOffer && g.drawOffer !== color && (
                <div className="rounded-xl bg-indigo-500/10 p-3 text-sm text-indigo-100 ring-1 ring-indigo-400/25">
                  {t.online.opponentOffersDraw}
                  <div className="mt-2 flex gap-2">
                    <button onClick={() => o.action('draw', { action: 'accept' })} className="btn-brand px-3 py-1.5 text-xs">
                      {t.online.accept}
                    </button>
                    <button onClick={() => o.action('draw', { action: 'decline' })} className="btn-ghost px-3 py-1.5 text-xs">
                      {t.online.decline}
                    </button>
                  </div>
                </div>
              )}
              {confirmResign ? (
                <div className="rounded-xl bg-red-500/10 p-3 text-sm text-red-100 ring-1 ring-red-400/25">
                  {t.online.resignConfirm}
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => {
                        setConfirmResign(false);
                        o.action('resign');
                      }}
                      className="rounded-xl bg-red-500 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      {t.online.yes}
                    </button>
                    <button onClick={() => setConfirmResign(false)} className="btn-ghost px-3 py-1.5 text-xs">
                      {t.online.no}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {g.moves.length < 2 ? (
                    <button onClick={() => o.action('abort')} className="btn-ghost col-span-2 text-xs">
                      {t.online.abort}
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => o.action('draw', { action: 'offer' })}
                        disabled={g.drawOffer === color}
                        className="btn-ghost text-xs"
                      >
                        {g.drawOffer === color ? t.online.drawOffered : `½ ${t.online.offerDraw}`}
                      </button>
                      <button onClick={() => setConfirmResign(true)} className="btn-ghost text-xs">
                        🏳️ {t.resign}
                      </button>
                    </>
                  )}
                </div>
              )}
              {o.gameError && <p className="text-xs text-red-300">{t.online.errors[o.gameError] || o.gameError}</p>}
            </div>
          )}
        </div>
  );
  const board = (size) => (
    <ChessBoardView
      fen={fen}
      orientation={orientation}
      lastMove={lastMove}
      interactive={!over && color === g.turn && !o.pendingMove}
      legalTargets={o.legalTargets}
      onMove={o.move}
      premove={!over && color && premoveOn ? { color, queue: o.premoves, onChange: o.setPremoves } : null}
      size={size}
      framed={!size}
    />
  );

  if (mobile) {
    return (
      <div className="h-full">
        <MobileGameLayout
          top={<PlayerBar g={g} side={top} ms={clock(top)} active={!over && g.turn === top} t={t} />}
          bottom={<PlayerBar g={g} side={bottom} ms={clock(bottom)} active={!over && g.turn === bottom} t={t} tools={<DrawTools fen={fen} size="sm" />} />}
          renderBoard={board}
          tabs={[
            { key: 'game', label: ms.game, content: info },
            { key: 'moves', label: ms.moves, content: <MovesTable moves={g.moves} t={t} bare /> },
          ]}
          tab={tab}
          onTab={setTab}
        />
      </div>
    );
  }

  return (
    <div className="grid animate-fade-up items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="mx-auto w-full" style={{ maxWidth: 'min(100%, calc(100vh - 210px))' }}>
        <PlayerBar g={g} side={top} ms={clock(top)} active={!over && g.turn === top} t={t} />
        <div className="my-2">{board(null)}</div>
        <PlayerBar g={g} side={bottom} ms={clock(bottom)} active={!over && g.turn === bottom} t={t} tools={<DrawTools fen={fen} />} />
      </div>

      <div className="flex flex-col gap-4">
        {info}
        <MovesTable moves={g.moves} t={t} />
      </div>
    </div>
  );
}

function fmtClock(ms) {
  if (ms == null) return null;
  const s = Math.ceil(ms / 1000);
  const m = Math.floor(s / 60);
  const r = s % 60;
  if (ms < 10_000) return `${m}:${String(r).padStart(2, '0')}.${Math.floor((ms % 1000) / 100)}`;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function PlayerBar({ g, side, ms, active, t, tools = null }) {
  const p = side === 'w' ? g.white : g.black;
  const delta = g.ratingChange ? (side === 'w' ? g.ratingChange.white : g.ratingChange.black) : null;
  const low = ms != null && ms < 20_000;
  return (
    <div className="flex w-full items-center justify-between gap-2 px-1">
      <div className="flex min-w-0 items-center gap-2">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-lg ring-1 ring-white/10">
          {side === 'w' ? '♔' : '♚'}
        </span>
        <div className="min-w-0 leading-tight">
          <div className="truncate text-sm font-bold text-slate-100">{p.username}</div>
          <div className="fa-num text-[11px] text-slate-500">
            {p.rating}
            {delta != null && (
              <span className={delta >= 0 ? 'text-emerald-300' : 'text-red-300'}>
                {' '}
                {delta >= 0 ? '+' : ''}
                {delta}
              </span>
            )}
          </div>
        </div>
      </div>
      {tools && <div className="ms-auto flex shrink-0 items-center">{tools}</div>}
      {ms != null && (
        <div
          dir="ltr"
          className={`fa-num shrink-0 rounded-xl px-3 py-1.5 font-mono text-xl font-bold transition ${
            active
              ? low
                ? 'bg-red-500/90 text-white'
                : 'bg-slate-100 text-slate-900'
              : 'bg-ink-800/80 text-slate-400 ring-1 ring-white/10'
          }`}
        >
          {fmtClock(ms)}
        </div>
      )}
    </div>
  );
}

function MovesTable({ moves, t, bare = false }) {
  const rows = [];
  for (let i = 0; i < moves.length; i += 2) rows.push([i / 2 + 1, moves[i], moves[i + 1]]);
  return (
    <div className={bare ? '' : 'panel max-h-[360px] overflow-y-auto p-3 thin-scroll'}>
      {!bare && <div className="panel-label px-1">{t.movesTitle}</div>}
      {rows.length === 0 ? (
        <p className="px-1 text-xs text-slate-500">{t.noMovesYet}</p>
      ) : (
        <table className="w-full text-sm" dir="ltr">
          <tbody>
            {rows.map(([n, w, b]) => (
              <tr key={n} className="odd:bg-white/[0.03]">
                <td className="fa-num w-8 py-1 pl-2 text-xs text-slate-500">{n}.</td>
                <td className="py-1 font-semibold text-slate-200">{w}</td>
                <td className="py-1 font-semibold text-slate-200">{b}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
