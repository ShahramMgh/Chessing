import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { useAuthStore } from '../store/authStore.js';
import { useVoiceStore, VOICE_LANGS, SPOKEN_KINDS } from '../store/voiceStore.js';
import { useI18n } from '../lib/useI18n.js';

// English only for now: the labels are English too.
const S = {
  on: 'Coach voice on: new notes are read aloud',
  off: 'Read the coach’s notes aloud',
  play: 'Read this note aloud',
  stop: 'Stop reading',
  failed: 'The voice is not available right now',
  label: 'Voice',
};

/** Whether the voice can be offered here (English, signed in, server has a voice). */
export function useVoiceAvailable() {
  const { lang } = useI18n();
  const user = useAuthStore((s) => s.user);
  const available = useVoiceStore((s) => s.available);
  const check = useVoiceStore((s) => s.check);
  useEffect(() => {
    if (!available) check();
  }, [available, check]);
  return available && !!user && VOICE_LANGS.includes(lang);
}

/**
 * Reads each new coach note aloud while the voice is on. Mounted by the
 * training screen (not the panel), so it keeps talking on any phone tab.
 * Notes that existed before the voice was turned on are never read.
 */
export function useCoachVoice() {
  const { lang } = useI18n();
  const notes = useGameStore((s) => s.notes);
  const ok = useVoiceAvailable();
  const enabled = useVoiceStore((s) => s.enabled);
  const on = ok && enabled;
  const done = useRef(null);

  useEffect(() => {
    if (done.current === null || !on) {
      done.current = new Set(notes.map((n) => n.id));
      return;
    }
    for (const n of notes) {
      if (done.current.has(n.id) || n.streaming) continue;
      done.current.add(n.id);
      if (SPOKEN_KINDS.has(n.kind) && n.text && !n.error && !n.preview) useVoiceStore.getState().speak(n.id, n.text, lang);
    }
  }, [notes, on, lang]);

  useEffect(() => () => useVoiceStore.getState().stop(), []);
}

/** The 🔊 switch. */
export function VoiceToggle({ compact = false }) {
  const ok = useVoiceAvailable();
  const enabled = useVoiceStore((s) => s.enabled);
  const failed = useVoiceStore((s) => s.failed);
  const speaking = useVoiceStore((s) => !!s.speakingId || !!s.loadingId);
  const setEnabled = useVoiceStore((s) => s.setEnabled);
  if (!ok) return null;
  const title = failed && enabled ? S.failed : enabled ? S.on : S.off;
  return (
    <button
      onClick={() => setEnabled(!enabled)}
      title={title}
      aria-label={title}
      aria-pressed={enabled}
      className={`relative whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold ring-1 transition ${
        enabled ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400/40' : 'text-slate-400 ring-white/10 hover:bg-white/5'
      }`}
    >
      <span aria-hidden>{enabled ? (failed ? '🔇' : '🔊') : '🔈'}</span>
      {!compact && <span className="ms-1">{S.label}</span>}
      {enabled && speaking && <span className="absolute -end-0.5 -top-0.5 h-2 w-2 animate-pulse rounded-full bg-emerald-400" />}
    </button>
  );
}

/** ▶ / ■ on one note. */
export function NotePlay({ note }) {
  const { lang } = useI18n();
  const ok = useVoiceAvailable();
  const speakingId = useVoiceStore((s) => s.speakingId);
  const loadingId = useVoiceStore((s) => s.loadingId);
  if (!ok || !SPOKEN_KINDS.has(note.kind) || note.streaming || note.error || !note.text) return null;
  const active = speakingId === note.id || loadingId === note.id;
  const st = useVoiceStore.getState();
  return (
    <button
      onClick={() => (active ? st.stop() : st.speak(note.id, note.text, lang, { now: true }))}
      title={active ? S.stop : S.play}
      aria-label={active ? S.stop : S.play}
      className={`ms-auto inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[11px] transition ${
        active ? 'bg-emerald-500/25 text-emerald-100' : 'text-slate-500 hover:bg-white/10 hover:text-slate-200'
      }`}
    >
      {loadingId === note.id ? <span className="h-2.5 w-2.5 animate-spin rounded-full border-2 border-emerald-300 border-t-transparent" /> : active ? '■' : '▶'}
    </button>
  );
}
