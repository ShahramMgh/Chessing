import { useEffect } from 'react';
import { createPortal } from 'react-dom';

// Keyboard shortcuts: Mac users see ⌘ and ⌥, everyone else Ctrl and Alt.
export const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
export const MOD = IS_MAC ? '⌘' : 'Ctrl';
export const ALT = IS_MAC ? '⌥' : 'Alt';

/** Ctrl on Windows/Linux, Cmd (or Ctrl) on a Mac. */
export const modKey = (e) => e.ctrlKey || e.metaKey;

/** True when the key press belongs to a text field, not to the board. */
export const typing = (e) => !!e.target.closest?.('input, textarea, select, [contenteditable="true"]');

// A list of shortcuts in groups: [{ title, items: [{ keys: ['Shift', '→'], label }] }]
export default function ShortcutHelp({ title, groups, onClose, closeLabel = '✕' }) {
  useEffect(() => {
    const on = (e) => {
      if (e.key === 'Escape' || e.key === '?') {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', on, true);
    return () => window.removeEventListener('keydown', on, true);
  }, [onClose]);

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-label={title}
        className="pop-in thin-scroll relative max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-ink-800 p-5 shadow-card ring-1 ring-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-100">⌨️ {title}</h2>
          <button onClick={onClose} className="h-8 w-8 rounded-lg text-slate-400 hover:bg-white/10" aria-label={closeLabel}>
            ✕
          </button>
        </div>
        <div className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          {groups.map((g) => (
            <div key={g.title}>
              <div className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">{g.title}</div>
              <ul className="flex flex-col gap-1">
                {g.items.map((it) => (
                  <li key={it.label} className="flex items-center justify-between gap-3 text-[13px] text-slate-300">
                    <span>{it.label}</span>
                    <span className="flex shrink-0 flex-wrap justify-end gap-1" dir="ltr">
                      {it.keys.map((k, i) =>
                        k === '/' ? (
                          <span key={i} className="px-0.5 text-slate-500">/</span>
                        ) : (
                          <kbd key={i} className="min-w-[24px] rounded-md bg-white/10 px-1.5 py-0.5 text-center font-mono text-[11.5px] font-bold text-slate-100 shadow-[inset_0_-1px_0_rgba(0,0,0,0.4)] ring-1 ring-white/10">
                            {k}
                          </kbd>
                        )
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
