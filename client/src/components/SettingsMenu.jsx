import { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { useAuthStore } from '../store/authStore.js';
import { useI18n } from '../lib/useI18n.js';
import { speechSupported } from '../lib/speech.js';
import Toggle from './ui/Toggle.jsx';
import { navigate } from '../lib/router.js';

// Level presets, stored as a representative rating for each band.
const LEVELS = [
  ['beginner', 800],
  ['club', 1300],
  ['advanced', 1800],
  ['expert', 2200],
];
const bandOf = (r) => (r < 1000 ? 'beginner' : r < 1600 ? 'club' : r < 2000 ? 'advanced' : 'expert');

// Gear menu: coaching depth, your level, feedback, sound and voice.
export default function SettingsMenu() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const s = useGameStore();
  const user = useAuthStore((st) => st.user);

  useEffect(() => {
    if (!open) return;
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        title={t.settings}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-800/70 text-base ring-1 ring-white/10 transition hover:bg-white/10"
      >
        ⚙️
      </button>
      {open && (
        <div className="absolute end-0 z-30 mt-2 w-80 rounded-2xl bg-ink-800 p-4 shadow-card ring-1 ring-white/10">
          <div className="panel-label">{t.depth.label}</div>
          <DepthSwitch />
          <p className="mt-1.5 text-[11px] leading-5 text-slate-500">
            {s.depth === 'deep' ? t.depth.deepHint : t.depth.fastHint}
          </p>

          <div className="panel-label mt-4">{t.levelSetting.label}</div>
          {user ? (
            <p className="text-sm text-slate-200">{t.levelSetting.fromAccount.replace('{r}', user.rating)}</p>
          ) : (
            <select
              value={bandOf(s.declaredRating)}
              onChange={(e) => s.setDeclaredRating(LEVELS.find(([k]) => k === e.target.value)[1])}
              className="w-full rounded-xl border border-white/10 bg-ink-900 px-3 py-2 text-sm text-slate-100"
            >
              {LEVELS.map(([k]) => (
                <option key={k} value={k}>
                  {t.levelSetting.names[k]}
                </option>
              ))}
            </select>
          )}
          <p className="mt-1.5 text-[11px] text-slate-500">{t.levelSetting.hint}</p>

          <div className="mt-4 flex flex-col gap-3 border-t border-white/5 pt-4">
            <Toggle label={t.moveFeedback} hint={t.moveFeedbackHint} on={s.moveFeedback} onChange={s.setMoveFeedback} />
            <Toggle label={t.sound} on={s.soundOn} onChange={s.setSoundOn} />
            {speechSupported() && <Toggle label={t.voice} on={s.voiceOn} onChange={s.setVoiceOn} />}
          </div>
          <button
            onClick={() => {
              setOpen(false);
              navigate('/settings');
            }}
            className="btn-ghost mt-4 w-full"
          >
            🎨 {t.nav.appearance} →
          </button>
        </div>
      )}
    </div>
  );
}

export function DepthSwitch({ compact = false }) {
  const depth = useGameStore((st) => st.depth);
  const setDepth = useGameStore((st) => st.setDepth);
  const { t } = useI18n();
  return (
    <div className={`grid grid-cols-2 gap-1 rounded-xl bg-black/25 p-1 ring-1 ring-white/5 ${compact ? 'w-44' : ''}`}>
      {['fast', 'deep'].map((d) => (
        <button
          key={d}
          onClick={() => setDepth(d)}
          title={d === 'deep' ? t.depth.deepHint : t.depth.fastHint}
          className={`rounded-lg px-2 ${compact ? 'py-1 text-[11px]' : 'py-1.5 text-xs'} font-bold transition ${
            depth === d ? 'bg-gradient-to-b from-indigo-400 to-indigo-500 text-snow' : 'text-slate-300 hover:bg-white/5'
          }`}
        >
          {d === 'fast' ? '⚡ ' : '🔬 '}
          {t.depth[d]}
        </button>
      ))}
    </div>
  );
}
