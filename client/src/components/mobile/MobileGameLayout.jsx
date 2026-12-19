import { useLayoutEffect, useRef, useState } from 'react';
import { useStrings } from '../../lib/strings.js';
import { MOBILE_STRINGS } from './strings.js';

// App-style game screen for phones. It fills the height its parent gives it
// (never the viewport directly), so the browser's address bar showing or hiding
// cannot resize the board. The board is a fixed square: min(width, room left).
//
//   top / bottom   player rows above and below the board (fixed height)
//   strip          optional thin row above the board (eval bar)
//   renderBoard    (size) => the board, exactly size x size pixels
//   toolbar        optional action row under the board
//   tabs           [{ key, label, badge, content, scroll = true }]
//
// The tab panel has three sizes: collapsed (tab bar only, biggest board),
// normal (shares the screen) and full (covers the board, for long reading).
const ROW = 46; // player rows
const STRIP = 10;
const TOOL = 46;
const TABBAR = 44;
const PANEL_MIN = 150;

export default function MobileGameLayout({ top, bottom, strip, renderBoard, toolbar, tabs, tab, onTab }) {
  const s = useStrings(MOBILE_STRINGS);
  const rootRef = useRef(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [size, setSize] = useState('normal'); // 'min' | 'normal' | 'full'

  useLayoutEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.floor(el.clientWidth);
      const h = Math.floor(el.clientHeight);
      // Ignore sub-pixel and 1px jitters: they would re-render the board for nothing.
      setBox((b) => (Math.abs(b.w - w) < 2 && Math.abs(b.h - h) < 2 ? b : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fixed = ROW * 2 + (strip ? STRIP : 0) + (toolbar ? TOOL : 0) + TABBAR + 8;
  const room = box.h - fixed - (size === 'min' ? 0 : PANEL_MIN);
  const boardPx = Math.max(200, Math.floor(Math.min(box.w, room)));
  const active = tabs.find((x) => x.key === tab) || tabs[0];

  const pickTab = (key) => {
    if (key === active.key) setSize(size === 'min' ? 'normal' : 'min');
    else {
      onTab(key);
      if (size === 'min') setSize('normal');
    }
  };

  return (
    <div ref={rootRef} className="relative flex h-full min-h-0 flex-col">
      {box.w > 0 && (
        <>
          <div className={`mx-auto flex shrink-0 flex-col ${size === 'min' ? 'my-auto' : ''}`} style={{ width: boardPx }}>
            <div className="flex items-center overflow-hidden" style={{ height: ROW }}>
              {top}
            </div>
            {strip && <div style={{ height: STRIP }}>{strip}</div>}
            <div className="relative" style={{ width: boardPx, height: boardPx }}>
              {renderBoard(boardPx)}
            </div>
            <div className="flex items-center overflow-hidden" style={{ height: ROW }}>
              {bottom}
            </div>
          </div>
          {toolbar && (
            <div className="flex shrink-0 items-center justify-center" style={{ height: TOOL }}>
              {toolbar}
            </div>
          )}

          <section
            className={`flex min-h-0 flex-col overflow-hidden rounded-t-2xl bg-ink-800/90 ring-1 ring-white/10 backdrop-blur-xl transition-[top] ${
              size === 'full' ? 'absolute inset-0 z-30 rounded-2xl shadow-card' : size === 'min' ? 'mt-auto shrink-0' : 'mt-1 flex-1'
            }`}
          >
            <div className="flex shrink-0 items-center gap-1 border-b border-white/5 px-1.5" style={{ height: TABBAR }}>
              <div role="tablist" className="flex min-w-0 flex-1 gap-1">
                {tabs.map((x) => (
                  <button
                    key={x.key}
                    role="tab"
                    aria-selected={x.key === active.key}
                    onClick={() => pickTab(x.key)}
                    className={`relative flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[13px] font-bold transition ${
                      x.key === active.key && size !== 'min' ? 'bg-white/10 text-white' : 'text-slate-400 active:bg-white/5'
                    }`}
                  >
                    <span className="truncate">{x.label}</span>
                    {x.badge ? (
                      <span className="fa-num min-w-[18px] rounded-full bg-indigo-500 px-1 text-[10px] leading-[18px] text-snow">{x.badge}</span>
                    ) : null}
                  </button>
                ))}
              </div>
              <IconBtn
                label={size === 'min' ? s.open : s.collapse}
                onClick={() => setSize(size === 'min' ? 'normal' : 'min')}
                path={size === 'min' ? 'M4 10l4-4 4 4' : 'M4 6l4 4 4-4'}
              />
              <IconBtn
                label={size === 'full' ? s.shrink : s.expand}
                onClick={() => setSize(size === 'full' ? 'normal' : 'full')}
                path={size === 'full' ? 'M6 2v4H2M10 14v-4h4M2 6l4-4M14 10l-4 4' : 'M2 6V2h4M14 10v4h-4M2 2l4 4M14 14l-4-4'}
              />
            </div>
            {size !== 'min' && (
              <div className={`flex min-h-0 flex-1 flex-col tab-flat ${active.scroll === false ? '' : 'thin-scroll overflow-y-auto overscroll-contain p-3'}`}>
                {active.content}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

function IconBtn({ label, onClick, path }) {
  return (
    <button onClick={onClick} title={label} aria-label={label} className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 active:bg-white/10">
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
        <path d={path} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/** A thin horizontal eval bar (White's share), for the phone layout. */
export function EvalStrip({ cp, mate, flip }) {
  let whitePct;
  if (mate != null) whitePct = mate > 0 ? 100 : mate < 0 ? 0 : 50;
  else whitePct = 50 + (Math.max(-800, Math.min(800, cp || 0)) / 800) * 50;
  return (
    <div className="flex h-full items-center" dir="ltr">
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-slate-950 ring-1 ring-white/10" style={{ transform: flip ? 'scaleX(-1)' : 'none' }}>
        <div className="absolute inset-y-0 left-0 bg-slate-100 transition-[width] duration-700 ease-out" style={{ width: `${whitePct}%` }} />
        <div className="absolute inset-y-0 left-1/2 w-px bg-indigo-400/60" />
      </div>
    </div>
  );
}
