// Small, dependency-free SVG charts for profiles and reports.
// Conventions (shared with the rest of the app): thin marks, rounded data ends,
// recessive grid, a crosshair + tooltip on line charts and per-mark tooltips on
// bars and cells, and every value also readable as text (labels or a table).
import { useMemo, useRef, useState } from 'react';

// Results use the status colours, always next to a text label.
export const RESULT_COLORS = { win: '#0aac23', draw: '#8b93a7', loss: '#dc3c3d' };
const ACCENT = 'rgb(var(--accent-400))';

function useWidth(initial = 600) {
  const ref = useRef(null);
  const [w, setW] = useState(initial);
  const set = (el) => {
    if (!el || ref.current === el) return;
    ref.current = el;
    const ro = new ResizeObserver(([e]) => setW(Math.max(200, Math.floor(e.contentRect.width))));
    ro.observe(el);
  };
  return [set, w];
}

function Tooltip({ x, y, children, width }) {
  const left = Math.min(Math.max(8, x + 12), width - 170);
  return (
    <div
      className="pointer-events-none absolute z-10 min-w-[120px] rounded-lg bg-ink-950/95 px-3 py-2 text-xs shadow-toast ring-1 ring-white/10"
      style={{ left, top: Math.max(0, y - 10) }}
      role="status"
    >
      {children}
    </div>
  );
}

/**
 * Line + soft area chart for one series over time.
 * points: [{ x: Date|number, y: number, label?: string }]
 */
export function LineChart({ points, height = 220, yLabel = '', formatX = (d) => new Date(d).toLocaleDateString(), color = ACCENT }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  const pad = { l: 44, r: 12, t: 14, b: 26 };
  const data = useMemo(() => points.map((p) => ({ ...p, t: +new Date(p.x) })), [points]);
  if (data.length < 2) return <div ref={ref} className="flex h-[120px] items-center justify-center text-sm text-slate-500">—</div>;

  const ys = data.map((d) => d.y);
  let lo = Math.min(...ys);
  let hi = Math.max(...ys);
  const span = Math.max(40, hi - lo);
  lo = Math.floor((lo - span * 0.15) / 10) * 10;
  hi = Math.ceil((hi + span * 0.15) / 10) * 10;
  // Even spacing by index keeps bursts of games readable; dates show on hover.
  const X = (i) => pad.l + (i / (data.length - 1)) * (width - pad.l - pad.r);
  const Y = (v) => pad.t + (1 - (v - lo) / (hi - lo)) * (height - pad.t - pad.b);
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(d.y).toFixed(1)}`).join('');
  const area = `${line}L${X(data.length - 1)},${height - pad.b}L${X(0)},${height - pad.b}Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(lo + f * (hi - lo)));
  const gid = `lc-${Math.random().toString(36).slice(2, 8)}`;

  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - r.left;
    const i = Math.round(((x - pad.l) / (width - pad.l - pad.r)) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };
  const h = hover != null ? data[hover] : null;

  return (
    <div ref={ref} className="relative w-full">
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`${yLabel}: ${data[0].y} → ${data[data.length - 1].y}`}
        onPointerMove={onMove}
        onPointerLeave={() => setHover(null)}
        className="touch-none select-none"
      >
        <defs>
          <linearGradient id={gid} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.32" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((v) => (
          <g key={v}>
            <line x1={pad.l} x2={width - pad.r} y1={Y(v)} y2={Y(v)} stroke="rgba(148,163,184,0.12)" />
            <text x={pad.l - 8} y={Y(v) + 4} textAnchor="end" className="fill-slate-500 text-[10px]">
              {v}
            </text>
          </g>
        ))}
        <path d={area} fill={`url(#${gid})`} />
        <path d={line} fill="none" stroke={color} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        <circle cx={X(data.length - 1)} cy={Y(data[data.length - 1].y)} r="4" fill={color} stroke="rgb(var(--ink-900))" strokeWidth="2" />
        {h && (
          <g>
            <line x1={X(hover)} x2={X(hover)} y1={pad.t} y2={height - pad.b} stroke="rgba(226,232,240,0.35)" />
            <circle cx={X(hover)} cy={Y(h.y)} r="5" fill={color} stroke="rgb(var(--ink-900))" strokeWidth="2" />
          </g>
        )}
        <text x={pad.l} y={height - 6} className="fill-slate-500 text-[10px]">
          {formatX(data[0].t)}
        </text>
        <text x={width - pad.r} y={height - 6} textAnchor="end" className="fill-slate-500 text-[10px]">
          {formatX(data[data.length - 1].t)}
        </text>
      </svg>
      {h && (
        <Tooltip x={X(hover)} y={Y(h.y) - 40} width={width}>
          <div className="text-sm font-bold text-white">{h.y}</div>
          <div className="text-slate-400">{h.label || formatX(h.t)}</div>
        </Tooltip>
      )}
    </div>
  );
}

/** Tiny trend line without axes. */
export function Sparkline({ values, width = 120, height = 32, color = ACCENT }) {
  if (!values || values.length < 2) return null;
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const X = (i) => 2 + (i / (values.length - 1)) * (width - 4);
  const Y = (v) => 2 + (1 - (v - lo) / (hi - lo || 1)) * (height - 4);
  const d = values.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join('');
  return (
    <svg width={width} height={height} aria-hidden="true">
      <path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={X(values.length - 1)} cy={Y(values[values.length - 1])} r="2.5" fill={color} />
    </svg>
  );
}

/**
 * Donut with the total in the middle. segments: [{ key, value, color, label }]
 * Segments are separated by a 2px surface gap; labels live in the legend.
 */
export function Donut({ segments, size = 150, thickness = 16, center, sub }) {
  const [hover, setHover] = useState(null);
  const total = segments.reduce((a, s) => a + s.value, 0);
  const r = (size - thickness) / 2;
  const C = 2 * Math.PI * r;
  let offset = 0;
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label={segments.map((s) => `${s.label} ${s.value}`).join(', ')}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth={thickness} />
        {total > 0 &&
          segments.map((s) => {
            const len = (s.value / total) * C;
            const gap = segments.filter((x) => x.value > 0).length > 1 ? 2 : 0;
            const el = (
              <circle
                key={s.key}
                cx={size / 2}
                cy={size / 2}
                r={r}
                fill="none"
                stroke={s.color}
                strokeWidth={hover === s.key ? thickness + 3 : thickness}
                strokeDasharray={`${Math.max(0, len - gap)} ${C}`}
                strokeDashoffset={-offset}
                transform={`rotate(-90 ${size / 2} ${size / 2})`}
                onPointerEnter={() => setHover(s.key)}
                onPointerLeave={() => setHover(null)}
                style={{ transition: 'stroke-width .15s' }}
              >
                <title>{`${s.label}: ${s.value} (${Math.round((s.value / total) * 100)}%)`}</title>
              </circle>
            );
            offset += len;
            return el;
          })}
      </svg>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <div className="fa-num text-2xl font-extrabold text-white">
          {hover ? segments.find((s) => s.key === hover)?.value : center ?? total}
        </div>
        <div className="text-[11px] text-slate-400">{hover ? segments.find((s) => s.key === hover)?.label : sub}</div>
      </div>
    </div>
  );
}

/** Legend row: a short colour key + label + value. */
export function Legend({ items }) {
  return (
    <ul className="flex flex-col gap-1.5 text-sm">
      {items.map((it) => (
        <li key={it.key} className="flex items-center gap-2">
          <span className="h-1 w-3 rounded-full" style={{ background: it.color }} aria-hidden="true" />
          <span className="text-slate-300">{it.label}</span>
          <span className="fa-num ms-auto font-bold text-white">{it.value}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * One horizontal 100% bar split into win / draw / loss with a 2px gap.
 * Hover shows the counts; the score sits at the end as text.
 */
export function ResultBar({ w = 0, d = 0, l = 0, labels }) {
  const total = w + d + l;
  if (!total) return <div className="h-2.5 rounded-full bg-white/5" />;
  const parts = [
    ['win', w],
    ['draw', d],
    ['loss', l],
  ].filter(([, v]) => v > 0);
  return (
    <div className="flex h-2.5 gap-[2px] overflow-hidden rounded-full">
      {parts.map(([k, v]) => (
        <div key={k} className="h-full transition-all first:rounded-s-full last:rounded-e-full" style={{ width: `${(v / total) * 100}%`, background: RESULT_COLORS[k] }}>
          <span className="sr-only">{`${labels?.[k] || k}: ${v}`}</span>
          <title>{`${labels?.[k] || k}: ${v}`}</title>
        </div>
      ))}
    </div>
  );
}

/** Horizontal meter 0–100 with the value as text. */
export function Meter({ value, color = ACCENT, height = 8 }) {
  return (
    <div className="w-full rounded-full bg-white/5" style={{ height }}>
      <div
        className="h-full rounded-full transition-[width] duration-700"
        style={{ width: `${Math.max(0, Math.min(100, value ?? 0))}%`, background: color }}
      />
    </div>
  );
}

/**
 * Accuracy per game as thin vertical bars (one per game), coloured by result.
 * items: [{ accuracy, outcome, label, onClick }]
 */
export function AccuracyBars({ items, height = 120, labels }) {
  const [ref, width] = useWidth();
  const [hover, setHover] = useState(null);
  if (!items.length) return <div ref={ref} className="flex h-[80px] items-center justify-center text-sm text-slate-500">—</div>;
  const gap = 3;
  const bw = Math.max(3, Math.min(28, (width - 30) / items.length - gap));
  const Y = (v) => 6 + (1 - v / 100) * (height - 12);
  return (
    <div ref={ref} className="relative w-full">
      <svg width={width} height={height} role="img" aria-label={items.map((i) => i.accuracy).join(', ')}>
        {[50, 75, 100].map((v) => (
          <g key={v}>
            <line x1="26" x2={width} y1={Y(v)} y2={Y(v)} stroke="rgba(148,163,184,0.12)" strokeDasharray={v === 100 ? '' : '3 4'} />
            <text x="20" y={Y(v) + 3} textAnchor="end" className="fill-slate-500 text-[10px]">
              {v}
            </text>
          </g>
        ))}
        {items.map((it, i) => {
          const x = 30 + i * (bw + gap);
          const y = Y(it.accuracy);
          return (
            <g key={i} onPointerEnter={() => setHover(i)} onPointerLeave={() => setHover(null)} onClick={it.onClick} className={it.onClick ? 'cursor-pointer' : ''}>
              <rect x={x - 2} y={0} width={bw + 4} height={height} fill="transparent" />
              <rect x={x} y={y} width={bw} height={height - 6 - y} rx={Math.min(4, bw / 2)} fill={RESULT_COLORS[it.outcome] || ACCENT} opacity={hover == null || hover === i ? 1 : 0.45} />
            </g>
          );
        })}
      </svg>
      {hover != null && (
        <Tooltip x={30 + hover * (bw + gap)} y={Y(items[hover].accuracy) - 50} width={width}>
          <div className="text-sm font-bold text-white">{items[hover].accuracy}%</div>
          <div className="text-slate-400">
            {labels?.[items[hover].outcome]} · {items[hover].label}
          </div>
        </Tooltip>
      )}
    </div>
  );
}

/**
 * GitHub-style activity calendar for the last 53 weeks (one hue, light→dark
 * by count). data: { 'YYYY-MM-DD': count }.
 */
export function ActivityCalendar({ data, label = (d, n) => `${d}: ${n}` }) {
  const [hover, setHover] = useState(null);
  const [ref, width] = useWidth(800);
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - 7 * 52 - today.getUTCDay());
  const days = [];
  for (let d = new Date(start); d <= today; d.setUTCDate(d.getUTCDate() + 1)) days.push(d.toISOString().slice(0, 10));
  const max = Math.max(1, ...Object.values(data || {}));
  const level = (n) => (!n ? 0 : Math.min(4, Math.ceil((n / max) * 4)));
  const alpha = [0.06, 0.3, 0.5, 0.72, 0.95];
  const weeks = Math.ceil(days.length / 7);
  const g = 3;
  const cell = Math.max(9, Math.min(18, Math.floor(width / weeks) - g));
  return (
    <div className="relative" ref={ref}>
      <div className="thin-scroll overflow-x-auto pb-1">
        <svg width={weeks * (cell + g)} height={7 * (cell + g)} role="img" aria-label="activity">
          {days.map((d, i) => {
            const n = data?.[d] || 0;
            return (
              <rect
                key={d}
                x={Math.floor(i / 7) * (cell + g)}
                y={(i % 7) * (cell + g)}
                width={cell}
                height={cell}
                rx="2.5"
                fill={n ? `rgb(var(--accent-400) / ${alpha[level(n)]})` : 'rgba(148,163,184,0.08)'}
                onPointerEnter={() => setHover({ d, n })}
                onPointerLeave={() => setHover(null)}
              >
                <title>{label(d, n)}</title>
              </rect>
            );
          })}
        </svg>
      </div>
      <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500">
        <span>{hover ? label(hover.d, hover.n) : ' '}</span>
        <span className="flex items-center gap-1">
          {alpha.map((a, i) => (
            <span key={i} className="h-2.5 w-2.5 rounded-sm" style={{ background: i ? `rgb(var(--accent-400) / ${a})` : 'rgba(148,163,184,0.08)' }} />
          ))}
        </span>
      </div>
    </div>
  );
}
