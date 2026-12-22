import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import { useI18n } from '../lib/useI18n.js';
import { useStrings } from '../lib/strings.js';
import { formatEval } from '../lib/i18n.js';
import { sfx } from '../lib/sound.js';
import { nullMoveFen } from '../lib/chessUtils.js';
import { parseBoard, boardToFen } from '../lib/premove.js';
import { pieceUrl } from '../lib/themes.js';
import { getEngine } from '../engine/stockfishEngine.js';
import { detectOpening } from '../analysis/openings.js';
import { BOARD_STRINGS } from '../analysis/boardStrings.js';
import { useBoardStore, START_FEN } from '../store/boardStore.js';
import { useGameStore } from '../store/gameStore.js';
import { usePrefs } from '../store/prefsStore.js';
import { useIsMobile } from '../lib/useMedia.js';
import ChessBoardView from '../components/ui/ChessBoardView.jsx';
import EvalBarView from '../components/ui/EvalBarView.jsx';
import DrawTools from '../components/DrawTools.jsx';
import { useDrawStore, posKey } from '../store/drawStore.js';
import ShortcutHelp, { MOD, modKey, typing } from '../components/ShortcutHelp.jsx';
import { SHORTCUT_STRINGS } from '../analysis/shortcutStrings.js';
import MobileGameLayout, { EvalStrip } from '../components/mobile/MobileGameLayout.jsx';

// The free analysis board (#/board): play both sides from any position, branch
// into variations, and let Stockfish think live with several lines, best-move
// arrows and a "threat" view. Drawing tools and a position editor included.

// ---------------------------------------------------------------- engine prefs
const PREFS_KEY = 'cm_board_prefs_v1';
const DEPTHS = [18, 24, 99]; // 99 = until you move on
function loadPrefs() {
  try {
    return { on: true, multipv: 3, depth: 24, arrows: true, ...JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') };
  } catch {
    return { on: true, multipv: 3, depth: 24, arrows: true };
  }
}

// Stockfish thinking about `fen` until `depth`, restarted whenever it changes.
function useLiveEngine(fen, { on, multipv, depth }) {
  const [state, setState] = useState({ fen: null, depth: 0, lines: [], done: false });
  useEffect(() => {
    if (!on || !fen) return undefined;
    let alive = true;
    let job = null;
    // A short pause, so flicking through moves does not start a search per move.
    const timer = setTimeout(async () => {
      const engine = getEngine();
      try {
        await engine.init();
      } catch {
        return;
      }
      if (!alive) return;
      job = engine.analyzeLive(fen, { multipv, depth, onUpdate: (r) => alive && setState({ fen, ...r }) });
    }, 140);
    return () => {
      alive = false;
      clearTimeout(timer);
      job?.cancel();
    };
  }, [fen, on, multipv, depth]);
  return state.fen === fen ? state : { depth: 0, lines: [], done: false };
}

// White-perspective score of a line found in `fen`.
function whiteScore(fen, line) {
  const s = fen.split(' ')[1] === 'b' ? -1 : 1;
  return { cp: line.cp == null ? null : line.cp * s, mate: line.mate == null ? null : line.mate * s };
}

// An engine line as SAN tokens with move numbers: [{ label, index }].
function lineTokens(fen, pv, max = 12) {
  const c = new Chess(fen);
  const out = [];
  for (let i = 0; i < Math.min(pv.length, max); i++) {
    const u = pv[i];
    const turn = c.turn();
    const no = c.moveNumber();
    let res;
    try {
      res = c.move({ from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] || 'q' });
    } catch {
      break;
    }
    if (!res) break;
    const num = turn === 'w' ? `${no}. ` : i === 0 ? `${no}… ` : '';
    out.push({ num, san: res.san, index: i });
  }
  return out;
}

const ARROW_COLORS = ['rgba(59, 130, 246, 0.9)', 'rgba(59, 130, 246, 0.55)', 'rgba(59, 130, 246, 0.38)', 'rgba(59, 130, 246, 0.3)', 'rgba(59, 130, 246, 0.25)'];
const THREAT_COLOR = 'rgba(239, 68, 68, 0.88)';

export default function AnalysisBoard() {
  const { t } = useI18n();
  const s = useStrings(BOARD_STRINGS);
  const ks = useStrings(SHORTCUT_STRINGS);
  const mobile = useIsMobile();
  const b = useBoardStore();
  const node = b.nodes[b.currentId];
  const fen = node.fen;
  const [prefs, setPrefsState] = useState(loadPrefs);
  const setPrefs = (patch) =>
    setPrefsState((p) => {
      const next = { ...p, ...patch };
      localStorage.setItem(PREFS_KEY, JSON.stringify(next));
      return next;
    });
  const [threat, setThreat] = useState(false);
  const [editing, setEditing] = useState(false);
  const [tab, setTab] = useState('engine');
  useEffect(() => setThreat(false), [b.rootId]); // a new position starts without the threat view

  const chess = useMemo(() => new Chess(fen), [fen]);
  const over = chess.isGameOver();
  const threatFen = useMemo(() => (threat ? nullMoveFen(fen) : null), [threat, fen]);
  const engineFen = threat ? threatFen : over ? null : fen;
  const live = useLiveEngine(engineFen, { on: prefs.on && !editing, multipv: threat ? 1 : prefs.multipv, depth: prefs.depth });

  // Eval of the real position (not the threat view) for the bar.
  const mainLine = !threat && live.lines[0] ? whiteScore(fen, live.lines[0]) : null;
  const lastEval = useRef({ cp: 0, mate: null });
  if (mainLine) lastEval.current = mainLine;
  const barEval = lastEval.current;

  // Path, last move and opening name.
  const path = useMemo(() => {
    const out = [];
    let n = node;
    while (n) {
      out.unshift(n);
      n = n.parent ? b.nodes[n.parent] : null;
    }
    return out;
  }, [node, b.nodes]);
  const lastMove = node.uci ? { from: node.uci.slice(0, 2), to: node.uci.slice(2, 4) } : null;
  const rootFen = b.nodes[b.rootId].fen;
  const opening = useMemo(
    () => (rootFen === START_FEN ? detectOpening(path.slice(1).map((n) => n.san)) : null),
    [path, rootFen]
  );

  // Sounds: a step forward plays the move's sound, anything else a plain one.
  const soundOn = useGameStore((st) => st.soundOn);
  const prevId = useRef(b.currentId);
  useEffect(() => {
    const was = prevId.current;
    prevId.current = b.currentId;
    if (!soundOn || was === b.currentId) return;
    const san = node.san || '';
    if (node.parent === was) {
      if (san.includes('#')) sfx.gameEnd();
      else if (san.includes('+')) sfx.check();
      else if (san.includes('x')) sfx.capture();
      else sfx.move();
    } else sfx.move();
  }, [b.currentId, node, soundOn]);

  // Board arrows: the engine's first moves (or the threat in red).
  const annotations = useMemo(() => {
    if (!prefs.arrows || !live.lines.length) return null;
    const lines = threat ? live.lines.slice(0, 1) : live.lines;
    return {
      arrows: lines
        .filter((l) => l.move)
        .map((l, i) => ({
          from: l.move.slice(0, 2),
          to: l.move.slice(2, 4),
          color: threat ? THREAT_COLOR : ARROW_COLORS[i] || ARROW_COLORS[4],
          width: i === 0 ? 14 : 10,
          dashed: threat,
        })),
    };
  }, [prefs.arrows, live.lines, threat]);

  const legalTargets = (square) => {
    try {
      return chess.moves({ square, verbose: true }).map((m) => ({ to: m.to, capture: !!m.captured || m.flags.includes('e') }));
    } catch {
      return [];
    }
  };
  const onMove = (from, to) => {
    setThreat(false);
    return !!b.play({ from, to });
  };
  const playBest = () => {
    const best = !threat && live.lines[0]?.move;
    if (best) b.playLine([best]);
  };

  // Keyboard shortcuts, like lichess plus modifiers (? lists them all).
  const [showKeys, setShowKeys] = useState(false);
  const keyRef = useRef(null);
  keyRef.current = { b, playBest, setThreat, setPrefs, prefs, editing, fen };
  useEffect(() => {
    const onKey = (e) => {
      if (typing(e)) return;
      const k = keyRef.current;
      if (k.editing) return;
      const bs = useBoardStore.getState();
      const ds = useDrawStore.getState();
      const nodes = bs.nodes;
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      const mod = modKey(e);
      // Branch points: a node with more than one continuation.
      const prevFork = () => {
        let n = nodes[bs.currentId];
        while (n.parent) {
          const p = nodes[n.parent];
          if (p.children.length > 1 || !p.parent) return bs.goto(p.id);
          n = p;
        }
      };
      const nextFork = () => {
        let n = nodes[bs.currentId];
        if (!n.children.length) return;
        n = nodes[n.children[0]];
        while (n.children.length === 1) n = nodes[n.children[0]];
        bs.goto(n.id);
      };
      // The last node of the path that is still on the main line.
      const toMainline = () => {
        const path = bs.path();
        let last = path[0];
        for (let i = 1; i < path.length; i++) {
          if (nodes[path[i].parent].children[0] !== path[i].id) break;
          last = path[i];
        }
        bs.goto(last.id);
      };
      let act = null;
      if (key === 'ArrowLeft' || key === 'ArrowRight') {
        const fwd = key === 'ArrowRight';
        if (mod) act = fwd ? bs.last : bs.first;
        else if (e.shiftKey) act = fwd ? nextFork : prevFork;
        else if (!e.altKey) act = fwd ? bs.forward : bs.back;
      } else if (mod && key === 'z' && !e.shiftKey) {
        if (ds.undoStack.length) act = ds.undo;
      } else if (mod && key === 'ArrowUp') act = () => bs.promote(bs.currentId);
      else if (e.shiftKey && (key === 'Backspace' || key === 'Delete')) act = () => bs.remove(bs.currentId);
      else if (mod || e.altKey) return; // leave the browser's own shortcuts alone
      else if (key === 'ArrowUp' || key === 'Home') act = bs.first;
      else if (key === 'ArrowDown' || key === 'End') act = bs.last;
      else if (key === 'Escape') act = ds.pen ? () => ds.setPen(false) : toMainline;
      else if (key === ' ') act = k.playBest;
      else if (key === 'f') act = bs.flip;
      else if (key === 'x') act = () => k.setThreat((v) => !v);
      else if (key === 'l') act = () => k.setPrefs({ on: !k.prefs.on });
      else if (key === 'a') act = () => k.setPrefs({ arrows: !k.prefs.arrows });
      else if (['1', '2', '3', '5'].includes(key)) act = () => k.setPrefs({ multipv: Number(key) });
      else if (key === 'd') act = () => ds.setPen(!ds.pen);
      else if (key === 'c') act = () => ds.clear(posKey(k.fen));
      else if (e.key === '?') act = () => setShowKeys(true);
      if (!act) return;
      e.preventDefault();
      act();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Mouse wheel over the board steps through the moves.
  const wheelAt = useRef(0);
  const onWheel = (e) => {
    const now = performance.now();
    if (now - wheelAt.current < 90 || Math.abs(e.deltaY) < 4) return;
    wheelAt.current = now;
    if (e.deltaY > 0) b.forward();
    else b.back();
  };

  const boardEl = (size) =>
    editing ? (
      <EditorBoard fen={fen} orientation={b.orientation} size={size} />
    ) : (
      <div onWheel={mobile ? undefined : onWheel}>
        <ChessBoardView
          fen={fen}
          orientation={b.orientation}
          lastMove={lastMove}
          interactive
          legalTargets={legalTargets}
          onMove={onMove}
          annotations={annotations}
          size={size}
          framed={!size}
        />
      </div>
    );

  const engine = (
    <EnginePanel s={s} t={t} fen={threat ? threatFen || fen : fen} live={live} prefs={prefs} setPrefs={setPrefs} threat={threat} setThreat={setThreat} canThreat={!!nullMoveFen(fen)} over={over} onPlay={(pv, i) => { setThreat(false); b.playLine(pv, i); }} />
  );
  const tree = <MoveTree s={s} b={b} />;
  const keysModal = showKeys && <ShortcutHelp title={ks.title} groups={boardKeyGroups(ks)} onClose={() => setShowKeys(false)} />;
  const editorPanel = (
    <EditorHelp
      s={s}
      onCancel={() => setEditing(false)}
      onDone={(f) => {
        b.loadFen(f);
        setEditing(false);
      }}
    />
  );
  const tools = <ToolsPanel s={s} ks={ks} onKeys={() => setShowKeys(true)} b={b} fen={fen} onSetup={() => {
        editorState = { ...parseBoardState(fen), pick: 'wP', error: null };
        setEditing(true);
      }} mobile={mobile} />;

  if (mobile) {
    return (
      <div className="h-full">
        <MobileGameLayout
          top={<TopRow s={s} t={t} live={live} fen={fen} threat={threat} on={prefs.on} opening={opening} over={over} />}
          strip={<EvalStrip cp={barEval.cp} mate={barEval.mate} flip={b.orientation === 'black'} />}
          renderBoard={boardEl}
          bottom={editing ? <div /> : <NavRow s={s} b={b} fen={fen} canBest={!!live.lines[0] && !threat} onBest={playBest} small />}
          tabs={
            editing
              ? [{ key: 'setup', label: s.editor.title, content: editorPanel }]
              : [
                  { key: 'engine', label: s.engine, content: engine },
                  { key: 'moves', label: s.moves, content: tree },
                  { key: 'tools', label: s.tools, content: tools },
                ]
          }
          tab={editing ? 'setup' : tab}
          onTab={setTab}
        />
      </div>
    );
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="mx-auto w-full" style={{ maxWidth: 'min(100%, calc(100vh - 170px))' }}>
        <div className="mb-2 flex h-8 items-center justify-between gap-3 px-1">
          <h1 className="truncate text-lg font-extrabold text-slate-100">🔬 {s.title}</h1>
          {opening && (
            <span className="truncate text-xs text-slate-400" dir="ltr">
              <span className="font-bold text-slate-300">{opening.eco}</span> {opening.name}
            </span>
          )}
        </div>
        <div className="flex items-stretch gap-3" dir="ltr">
          <EvalBarView cp={barEval.cp} mate={barEval.mate} flip={b.orientation === 'black'} t={t} />
          <div className="min-w-0 flex-1">{boardEl(null)}</div>
        </div>
        {!editing && (
          <div className="mt-3 flex justify-center">
            <NavRow s={s} b={b} fen={fen} canBest={!!live.lines[0] && !threat} onBest={playBest} />
          </div>
        )}
      </div>

      {keysModal}
      <div className="flex flex-col gap-4">
        {editing ? (
          <div className="panel p-4">{editorPanel}</div>
        ) : (
          <>
            <div className="panel p-3">{engine}</div>
            <div className="panel flex max-h-[42vh] min-h-[160px] flex-col p-3">
              <div className="panel-label px-1">{s.moves}</div>
              {tree}
            </div>
            <div className="panel p-3">
              <div className="panel-label px-1">{s.tools}</div>
              {tools}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- top row (phone)
function TopRow({ s, t, live, fen, threat, on, opening, over }) {
  const first = live.lines[0];
  const sc = first ? whiteScore(fen, first) : null;
  const tokens = first ? lineTokens(threat ? nullMoveFen(fen) || fen : fen, first.pv, 5) : [];
  return (
    <div className="flex w-full min-w-0 items-center gap-2 px-1">
      {on && !over ? (
        <>
          <span className={`fa-num shrink-0 rounded-md px-1.5 py-0.5 text-xs font-bold ${threat ? 'bg-red-500/25 text-red-100' : 'bg-white/10 text-slate-100'}`} dir="ltr">
            {threat ? '⚠' : sc ? formatEval(sc, t) : '…'}
          </span>
          <span className="min-w-0 truncate text-[12.5px] text-slate-300" dir="ltr">
            {tokens.map((x) => x.num + x.san).join(' ') || (live.done ? s.noAnalysis : s.noLines)}
          </span>
          <span className="fa-num ms-auto shrink-0 text-[10px] text-slate-500">{live.depth ? `${s.depth} ${live.depth}` : ''}</span>
        </>
      ) : (
        <span className="truncate text-xs text-slate-400" dir="ltr">
          {over ? s.gameOver : opening ? `${opening.eco} ${opening.name}` : s.engineOff}
        </span>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- navigation
function NavRow({ s, b, fen, canBest, onBest, small = false }) {
  const pen = useDrawStore((st) => st.pen);
  const node = b.nodes[b.currentId];
  // Phones: while drawing, the palette takes the whole row.
  if (small && pen)
    return (
      <div className="flex w-full justify-center">
        <DrawTools fen={fen} size="sm" />
      </div>
    );
  const atStart = !node.parent;
  const atEnd = !node.children.length;
  const cls = `inline-flex items-center justify-center rounded-xl text-slate-200 transition hover:bg-white/[0.08] active:translate-y-px disabled:opacity-30 ${small ? 'h-8 w-9 text-sm' : 'h-9 w-11 text-base'}`;
  return (
    <div className={`flex items-center ${small ? 'w-full justify-between gap-0' : 'gap-1 rounded-2xl bg-ink-800/70 p-1 ring-1 ring-white/10'}`} dir="ltr">
      <button className={cls} onClick={b.first} disabled={atStart} title={s.first} aria-label={s.first}>⏮</button>
      <button className={cls} onClick={b.back} disabled={atStart} title={s.prev} aria-label={s.prev}>◀</button>
      <button className={cls} onClick={b.forward} disabled={atEnd} title={s.next} aria-label={s.next}>▶</button>
      <button className={cls} onClick={b.last} disabled={atEnd} title={s.last} aria-label={s.last}>⏭</button>
      <span className="mx-0.5 h-5 w-px bg-white/10" />
      <button className={cls} onClick={onBest} disabled={!canBest} title={s.playBest} aria-label={s.playBest}>⚡</button>
      <button className={cls} onClick={b.flip} title={s.flip} aria-label={s.flip}>⇅</button>
      <DrawTools fen={fen} size={small ? 'sm' : 'md'} />
    </div>
  );
}

// ---------------------------------------------------------------- engine panel
function EnginePanel({ s, t, fen, live, prefs, setPrefs, threat, setThreat, canThreat, over, onPlay }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          role="switch"
          aria-checked={prefs.on}
          onClick={() => setPrefs({ on: !prefs.on })}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${prefs.on ? 'bg-indigo-500' : 'bg-white/15'}`}
          title="L"
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${prefs.on ? 'left-[22px]' : 'left-0.5'}`} />
        </button>
        <span className="text-sm font-bold text-slate-100">{prefs.on ? s.engine : s.engineOff}</span>
        {prefs.on && (
          <span className="fa-num text-[11px] text-slate-500">
            {s.depth} {live.depth || '–'}
            {prefs.depth < 99 ? `/${prefs.depth}` : ''}
            {!live.done && live.depth > 0 && <span className="ms-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />}
          </span>
        )}
        <div className="ms-auto flex items-center gap-1">
          <Seg label={s.lines} value={prefs.multipv} options={[1, 2, 3, 5]} onChange={(v) => setPrefs({ multipv: v })} />
        </div>
      </div>
      {prefs.on && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <Chip on={threat} disabled={!canThreat || over} onClick={() => setThreat(!threat)} title={s.threatHint} tone="red">
            ⚠ {s.threat}
          </Chip>
          <Chip on={prefs.arrows} onClick={() => setPrefs({ arrows: !prefs.arrows })} title={s.arrowsHint}>
            ↗ {s.arrows}
          </Chip>
          <span className="ms-auto flex items-center gap-1 text-[11px] text-slate-500">
            {s.maxDepth}
            <Seg value={prefs.depth} options={DEPTHS} render={(v) => (v === 99 ? s.infinite : v)} onChange={(v) => setPrefs({ depth: v })} />
          </span>
        </div>
      )}
      {prefs.on && (
        <div className="mt-2 flex flex-col gap-1">
          {threat && <p className="text-[11.5px] text-red-200/80">{s.threatOn}</p>}
          {over ? (
            <p className="px-1 py-2 text-xs text-slate-400">{s.gameOver}</p>
          ) : live.lines.length === 0 ? (
            <p className="px-1 py-2 text-xs text-slate-500">{live.done ? s.noAnalysis : s.noLines}</p>
          ) : (
            live.lines.map((l, i) => {
              const sc = whiteScore(fen, l);
              const white = sc.mate != null ? sc.mate > 0 : (sc.cp || 0) >= 0;
              return (
                <div key={i} className="flex items-start gap-2 rounded-lg px-1 py-1 hover:bg-white/[0.04]" dir="ltr">
                  <span className={`fa-num mt-0.5 w-14 shrink-0 rounded-md px-1 py-0.5 text-center text-xs font-bold ${threat ? 'bg-red-500/25 text-red-100' : white ? 'bg-slate-100 text-slate-900' : 'bg-slate-800 text-slate-100 ring-1 ring-white/10'}`}>
                    {formatEval(sc, t)}
                  </span>
                  <span className="min-w-0 flex-1 text-[13px] leading-6 text-slate-300">
                    {lineTokens(fen, l.pv).map((x) => (
                      <button
                        key={x.index}
                        disabled={threat}
                        onClick={() => onPlay(l.pv, x.index)}
                        className="rounded px-0.5 hover:bg-indigo-500/25 hover:text-white disabled:hover:bg-transparent"
                      >
                        <span className="text-slate-500">{x.num}</span>
                        <span className={x.index === 0 ? 'font-bold text-slate-100' : ''}>{x.san}</span>
                      </button>
                    ))}
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

function Seg({ label, value, options, onChange, render = (v) => v }) {
  return (
    <span className="inline-flex items-center gap-1">
      {label && <span className="text-[11px] text-slate-500">{label}</span>}
      <span className="inline-flex rounded-lg bg-white/[0.06] p-0.5 ring-1 ring-white/10" dir="ltr">
        {options.map((o) => (
          <button
            key={o}
            onClick={() => onChange(o)}
            aria-pressed={value === o}
            className={`fa-num min-w-[24px] rounded-md px-1.5 py-0.5 text-[11px] font-bold transition ${value === o ? 'bg-indigo-500/40 text-white' : 'text-slate-400 hover:text-slate-200'}`}
          >
            {render(o)}
          </button>
        ))}
      </span>
    </span>
  );
}

function Chip({ on, onClick, children, title, disabled, tone }) {
  const onCls = tone === 'red' ? 'bg-red-500/25 text-red-100 ring-red-400/40' : 'bg-indigo-500/25 text-indigo-100 ring-indigo-400/40';
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-pressed={on}
      className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold ring-1 transition disabled:opacity-35 ${on ? onCls : 'bg-white/[0.04] text-slate-300 ring-white/10 hover:bg-white/[0.08]'}`}
    >
      {children}
    </button>
  );
}

// ---------------------------------------------------------------- move tree
function MoveTree({ s, b }) {
  const { nodes, rootId, currentId } = b;
  const activeRef = useRef(null);
  useLayoutEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [currentId]);

  const tok = (n, force) => {
    const white = n.ply % 2 === 1;
    const no = Math.floor(n.ply / 2) + (white ? 1 : 0);
    const num = white ? `${no}.` : force ? `${no}…` : '';
    const on = n.id === currentId;
    return (
      <button
        key={n.id}
        ref={on ? activeRef : undefined}
        onClick={() => b.goto(n.id)}
        className={`rounded px-1 py-0.5 transition ${on ? 'bg-indigo-500/40 text-white' : 'hover:bg-white/[0.08]'}`}
      >
        {num && <span className="me-0.5 text-slate-500">{num}</span>}
        {n.san}
      </button>
    );
  };

  const line = (parentId, depth, force) => {
    const out = [];
    let p = nodes[parentId];
    let f = force;
    while (p.children.length) {
      const [mainId, ...vars] = p.children;
      const main = nodes[mainId];
      out.push(tok(main, f));
      for (const v of vars) {
        const inner = [tok(nodes[v], true), ...line(v, depth + 1, false)];
        out.push(
          depth === 0 ? (
            <div key={`v${v}`} className="my-0.5 flex basis-full flex-wrap items-baseline gap-x-0.5 border-s-2 border-white/10 ps-2 text-[12.5px] text-slate-400">
              {inner}
            </div>
          ) : (
            <span key={`v${v}`} className="inline-flex flex-wrap items-baseline gap-x-0.5 text-slate-400">
              ({inner})
            </span>
          )
        );
      }
      f = vars.length > 0;
      p = main;
    }
    return out;
  };

  const items = line(rootId, 0, true);
  const cur = nodes[currentId];
  const inVariation = (() => {
    let n = cur;
    while (n.parent) {
      if (nodes[n.parent].children[0] !== n.id) return true;
      n = nodes[n.parent];
    }
    return false;
  })();

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-1" dir="ltr">
        {items.length ? (
          <div className="flex flex-wrap items-baseline gap-x-0.5 gap-y-0.5 text-sm font-semibold text-slate-200">{items}</div>
        ) : (
          <p className="py-2 text-xs text-slate-500">{s.emptyTree}</p>
        )}
      </div>
      {cur.parent && (
        <div className="mt-2 flex flex-wrap gap-1.5 border-t border-white/5 pt-2">
          {inVariation && (
            <button onClick={() => b.promote(currentId)} className="btn-ghost px-2.5 py-1 text-[11.5px]">
              ⬆ {s.promote}
            </button>
          )}
          <button onClick={() => b.remove(currentId)} className="btn-ghost px-2.5 py-1 text-[11.5px] text-red-200">
            ✕ {s.remove}
          </button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- tools
function ToolsPanel({ s, ks, onKeys, b, fen, onSetup, mobile }) {
  const [fenText, setFenText] = useState(fen);
  const [pgnText, setPgnText] = useState('');
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(null);
  useEffect(() => setFenText(fen), [fen]);

  const copy = async (what, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(null), 1400);
    } catch {
      /* clipboard blocked */
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => b.open()} className="btn-ghost text-xs">♟ {s.newBoard}</button>
        <button onClick={onSetup} className="btn-ghost text-xs">🧩 {s.setup}</button>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {s.fen}
          <button onClick={() => copy('fen', fen)} className="normal-case text-indigo-300 hover:text-indigo-200">
            {copied === 'fen' ? `✓ ${s.copied}` : s.copy}
          </button>
        </div>
        <form
          className="flex gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            setError(b.loadFen(fenText) ? null : s.badFen);
          }}
        >
          <input
            value={fenText}
            onChange={(e) => setFenText(e.target.value)}
            dir="ltr"
            spellCheck={false}
            className="min-w-0 flex-1 rounded-lg bg-black/30 px-2 py-1.5 font-mono text-[11px] text-slate-200 ring-1 ring-white/10 focus:outline-none focus:ring-indigo-400/50"
          />
          <button type="submit" className="btn-ghost px-3 py-1 text-xs">{s.load}</button>
        </form>
      </div>

      <div>
        <div className="mb-1 flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-slate-400">
          {s.pgn}
          <button onClick={() => copy('pgn', b.pgn())} className="normal-case text-indigo-300 hover:text-indigo-200">
            {copied === 'pgn' ? `✓ ${s.copied}` : s.copy}
          </button>
        </div>
        <textarea
          value={pgnText}
          onChange={(e) => setPgnText(e.target.value)}
          placeholder={s.pastePgn}
          dir="ltr"
          rows={3}
          spellCheck={false}
          className="w-full resize-y rounded-lg bg-black/30 px-2 py-1.5 font-mono text-[11px] text-slate-200 ring-1 ring-white/10 focus:outline-none focus:ring-indigo-400/50"
        />
        <button
          onClick={() => {
            const ok = b.loadPgn(pgnText);
            setError(ok ? null : s.badPgn);
            if (ok) setPgnText('');
          }}
          disabled={!pgnText.trim()}
          className="btn-ghost mt-1 w-full py-1.5 text-xs"
        >
          {s.load}
        </button>
      </div>
      {error && <p className="text-xs text-red-300">{error}</p>}
      {!mobile && (
        <button onClick={onKeys} className="btn-ghost w-full py-1.5 text-xs">
          ⌨️ {ks.button}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- position editor
const PALETTE = ['wK', 'wQ', 'wR', 'wB', 'wN', 'wP', 'bK', 'bQ', 'bR', 'bB', 'bN', 'bP'];
let editorState = null; // shared by the board and its palette (one editor at a time)
const editorListeners = new Set();
function useEditor(initialFen) {
  const [, force] = useState(0);
  useEffect(() => {
    const fn = () => force((x) => x + 1);
    editorListeners.add(fn);
    return () => editorListeners.delete(fn);
  }, []);
  if (!editorState && initialFen) {
    const { squares, rest } = parseBoard(initialFen);
    editorState = { squares, turn: rest[0] || 'w', pick: 'wP', error: null };
  }
  const update = (patch) => {
    editorState = { ...editorState, ...patch };
    editorListeners.forEach((f) => f());
  };
  return [editorState, update];
}

function castlingFor(squares) {
  const at = (sq, code) => squares[sq] && squares[sq].color + squares[sq].type.toUpperCase() === code;
  let c = '';
  if (at('e1', 'wK') && at('h1', 'wR')) c += 'K';
  if (at('e1', 'wK') && at('a1', 'wR')) c += 'Q';
  if (at('e8', 'bK') && at('h8', 'bR')) c += 'k';
  if (at('e8', 'bK') && at('a8', 'bR')) c += 'q';
  return c || '-';
}

function editorFen(st) {
  return boardToFen({ squares: st.squares, rest: [st.turn, castlingFor(st.squares), '-', '0', '1'] });
}

// One king each, no pawn on the first or last rank, and the side that is not
// to move is not in check.
function validFen(fen) {
  try {
    const c = new Chess(fen);
    const kings = { w: 0, b: 0 };
    const pawns = { w: 0, b: 0 };
    const all = { w: 0, b: 0 };
    for (const row of c.board()) {
      for (const p of row) {
        if (!p) continue;
        all[p.color] += 1;
        if (p.type === 'p') pawns[p.color] += 1;
        if (p?.type === 'k') kings[p.color] += 1;
        if (p?.type === 'p' && (p.square[1] === '1' || p.square[1] === '8')) return false;
      }
    }
    if (kings.w !== 1 || kings.b !== 1 || pawns.w > 8 || pawns.b > 8 || all.w > 16 || all.b > 16) return false;
    const parts = fen.split(' ');
    parts[1] = parts[1] === 'w' ? 'b' : 'w';
    parts[3] = '-';
    return !new Chess(parts.join(' ')).inCheck();
  } catch {
    return false;
  }
}

function EditorBoard({ fen, orientation, size }) {
  const [st, update] = useEditor(fen);
  const shown = editorFen(st);
  const tap = (sq) => {
    const squares = { ...st.squares };
    const cur = squares[sq];
    if (st.pick === 'x') delete squares[sq];
    else {
      const piece = { color: st.pick[0], type: st.pick[1].toLowerCase() };
      if (cur && cur.color === piece.color && cur.type === piece.type) delete squares[sq];
      else squares[sq] = piece;
    }
    update({ squares, error: null });
  };
  const files = orientation === 'white' ? 'abcdefgh' : 'hgfedcba';
  const ranks = orientation === 'white' ? '87654321' : '12345678';
  return (
    <div className="relative">
      <ChessBoardView fen={shown} orientation={orientation} size={size} framed={!size} drawable={false} />
      <div className={`absolute z-30 grid grid-cols-8 ${size ? 'inset-0' : 'inset-2'}`}>
        {[...ranks].flatMap((r) => [...files].map((f) => <button key={f + r} onClick={() => tap(f + r)} className="hover:bg-white/10" aria-label={f + r} />))}
      </div>
    </div>
  );
}

// The palette and the actions: beside the board on a computer, in the tab on a phone.
function EditorHelp({ s, onCancel, onDone }) {
  const [st, update] = useEditor(null);
  const set = usePrefs((p) => p.pieces);
  const e = s.editor;
  if (!st) return null;
  const shown = editorFen(st);
  const done = () => {
    if (!validFen(shown)) return update({ error: e.invalid });
    onDone(shown);
  };
  return (
    <div className="flex flex-col gap-3 p-1">
      <p className="text-[12px] leading-5 text-slate-400">{e.help}</p>
      <div className="grid grid-cols-7 gap-1" dir="ltr">
        {PALETTE.map((code) => (
          <button
            key={code}
            onClick={() => update({ pick: code })}
            aria-pressed={st.pick === code}
            className={`aspect-square rounded-lg p-0.5 transition ${st.pick === code ? 'bg-indigo-500/40 ring-2 ring-indigo-300' : 'bg-white/[0.05] hover:bg-white/10'}`}
          >
            <img src={pieceUrl(set, code)} alt={code} className="h-full w-full" draggable={false} />
          </button>
        ))}
        <button
          onClick={() => update({ pick: 'x' })}
          aria-pressed={st.pick === 'x'}
          title={e.erase}
          className={`aspect-square rounded-lg text-lg transition ${st.pick === 'x' ? 'bg-red-500/30 ring-2 ring-red-300' : 'bg-white/[0.05] hover:bg-white/10'}`}
        >
          🧽
        </button>
      </div>
      <div className="flex items-center gap-2 text-xs">
        <span className="font-bold text-slate-300">{e.toMove}</span>
        {['w', 'b'].map((c) => (
          <button
            key={c}
            onClick={() => update({ turn: c, error: null })}
            aria-pressed={st.turn === c}
            className={`rounded-lg px-3 py-1 font-semibold ring-1 transition ${st.turn === c ? 'bg-indigo-500/30 text-white ring-indigo-400/50' : 'text-slate-300 ring-white/10'}`}
          >
            {c === 'w' ? e.white : e.black}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => update({ ...parseBoardState(START_FEN), error: null })} className="btn-ghost text-xs">{e.start}</button>
        <button onClick={() => update({ squares: {}, error: null })} className="btn-ghost text-xs">{e.clear}</button>
      </div>
      {st.error && <p className="text-xs text-red-300">{st.error}</p>}
      <div className="grid grid-cols-2 gap-2">
        <button onClick={onCancel} className="btn-ghost text-sm">{e.cancel}</button>
        <button onClick={done} className="btn-brand text-sm">{e.done}</button>
      </div>
    </div>
  );
}

function parseBoardState(fen) {
  const { squares, rest } = parseBoard(fen);
  return { squares, turn: rest[0] || 'w' };
}

// The shortcut list shown by "?" on the analysis board.
function boardKeyGroups(ks) {
  return [
    {
      title: ks.groups.move,
      items: [
        { keys: ['←'], label: ks.prev },
        { keys: ['→'], label: ks.next },
        { keys: [MOD, '←', '/', '↑', '/', 'Home'], label: ks.start },
        { keys: [MOD, '→', '/', '↓', '/', 'End'], label: ks.end },
        { keys: ['Shift', '←'], label: ks.prevFork },
        { keys: ['Shift', '→'], label: ks.nextFork },
      ],
    },
    {
      title: ks.groups.tree,
      items: [
        { keys: ['Esc'], label: ks.mainline },
        { keys: [MOD, '↑'], label: ks.promote },
        { keys: ['Shift', '⌫'], label: ks.remove },
      ],
    },
    {
      title: ks.groups.engine,
      items: [
        { keys: ['Space'], label: ks.bestMove },
        { keys: ['L'], label: ks.engineToggle },
        { keys: ['X'], label: ks.threat },
        { keys: ['A'], label: ks.arrows },
        { keys: ['1', '2', '3', '5'], label: ks.lines },
      ],
    },
    {
      title: ks.groups.board,
      items: [
        { keys: ['F'], label: ks.flip },
        { keys: ['D'], label: ks.pen },
        { keys: ['C'], label: ks.clearDraw },
        { keys: [MOD, 'Z'], label: ks.undoDraw },
        { keys: ['?'], label: ks.help },
      ],
    },
  ];
}
