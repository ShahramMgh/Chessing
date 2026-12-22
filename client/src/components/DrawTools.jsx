import { useDrawStore, DRAW_COLORS, COLOR_KEYS, posKey } from '../store/drawStore.js';
import { useStrings } from '../lib/strings.js';

export const DRAW_STRINGS = {
  en: {
    pen: 'Draw on the board',
    penHelp: 'Pen: tap a square for a circle, drag for an arrow. With a mouse: right-click / right-drag, Shift red, Alt blue, Ctrl fills the square.',
    colors: { green: 'Green', red: 'Red', blue: 'Blue', yellow: 'Yellow' },
    square: 'Fill squares',
    undo: 'Undo drawing',
    clear: 'Clear drawings',
    done: 'Done drawing',
  },
  fr: {
    pen: 'Dessiner sur l’échiquier',
    penHelp: 'Crayon : touche une case pour un cercle, glisse pour une flèche. À la souris : clic droit / glisser-droit, Maj rouge, Alt bleu, Ctrl remplit la case.',
    colors: { green: 'Vert', red: 'Rouge', blue: 'Bleu', yellow: 'Jaune' },
    square: 'Colorer des cases',
    undo: 'Annuler le dessin',
    clear: 'Effacer les dessins',
    done: 'Terminer',
  },
  fa: {
    pen: 'کشیدن روی صفحه',
    penHelp: 'قلم: برای دایره روی خانه بزن، برای فلش بکش. با موس: کلیک راست / کشیدن با کلیک راست، Shift قرمز، Alt آبی، Ctrl خانه را رنگ می‌کند.',
    colors: { green: 'سبز', red: 'قرمز', blue: 'آبی', yellow: 'زرد' },
    square: 'رنگ کردن خانه',
    undo: 'برگرداندن',
    clear: 'پاک کردن نقاشی‌ها',
    done: 'پایان',
  },
};

// The pen and its palette. Closed: a single ✏️ button. Open: four colours,
// a "fill squares" switch, undo, clear and done. `fen` names the position whose
// drawings "clear" removes.
export default function DrawTools({ fen, size = 'md' }) {
  const s = useStrings(DRAW_STRINGS);
  const { pen, color, tool, setPen, setColor, setTool, undo, clear } = useDrawStore();
  const canUndo = useDrawStore((st) => st.undoStack.length > 0);
  const has = useDrawStore((st) => (st.shapes[posKey(fen)] || []).length > 0);
  const box = size === 'sm' ? 'h-8 w-8 text-[15px]' : 'h-9 w-9 text-base';

  if (!pen)
    return (
      <button
        onClick={() => setPen(true)}
        title={`${s.pen}. ${s.penHelp}`}
        aria-label={s.pen}
        className={`inline-flex shrink-0 items-center justify-center rounded-xl text-slate-200 transition hover:bg-white/[0.07] active:translate-y-px ${box}`}
      >
        <PenIcon />
      </button>
    );

  return (
    <div className="flex shrink-0 items-center gap-0.5" dir="ltr" role="toolbar" aria-label={s.pen}>
      {COLOR_KEYS.map((k) => (
        <button
          key={k}
          onClick={() => setColor(k)}
          title={s.colors[k]}
          aria-label={s.colors[k]}
          aria-pressed={color === k}
          className={`inline-flex items-center justify-center rounded-xl transition ${box}`}
        >
          <span
            className={`block rounded-full transition ${color === k ? 'h-5 w-5 ring-2 ring-white ring-offset-2 ring-offset-ink-800' : 'h-4 w-4 opacity-80'}`}
            style={{ background: DRAW_COLORS[k] }}
          />
        </button>
      ))}
      <button
        onClick={() => setTool(tool === 'square' ? 'auto' : 'square')}
        title={s.square}
        aria-label={s.square}
        aria-pressed={tool === 'square'}
        className={`inline-flex items-center justify-center rounded-xl transition ${box} ${tool === 'square' ? 'bg-white/15 text-white' : 'text-slate-300 hover:bg-white/[0.07]'}`}
      >
        <svg viewBox="0 0 20 20" className="h-4 w-4" aria-hidden>
          <rect x="2.5" y="2.5" width="15" height="15" rx="2" fill="currentColor" opacity="0.35" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      </button>
      <button onClick={undo} disabled={!canUndo} title={s.undo} aria-label={s.undo} className={`inline-flex items-center justify-center rounded-xl text-slate-200 transition hover:bg-white/[0.07] disabled:opacity-30 ${box}`}>
        ↶
      </button>
      <button onClick={() => clear(posKey(fen))} disabled={!has} title={s.clear} aria-label={s.clear} className={`inline-flex items-center justify-center rounded-xl text-slate-200 transition hover:bg-white/[0.07] disabled:opacity-30 ${box}`}>
        🧽
      </button>
      <button
        onClick={() => setPen(false)}
        title={s.done}
        aria-label={s.done}
        className={`inline-flex items-center justify-center rounded-xl bg-indigo-500/25 font-bold text-indigo-100 transition hover:bg-indigo-500/35 ${box}`}
      >
        ✓
      </button>
    </div>
  );
}

function PenIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 20l4-1L19 8a2.1 2.1 0 0 0-3-3L5 16z" />
      <path d="M14 7l3 3" />
    </svg>
  );
}
