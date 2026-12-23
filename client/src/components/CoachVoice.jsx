import { useEffect, useRef } from 'react';
import { useGameStore } from '../store/gameStore.js';
import { useVoiceStore, VOICE_LANGS, SPOKEN_KINDS, VOICES } from '../store/voiceStore.js';
import { useI18n } from '../lib/useI18n.js';

// English only for now: the labels are English too.
export const VOICE_STRINGS = {
  on: 'Coach voice on: new notes are read aloud',
  off: 'Read the coach’s notes aloud',
  play: 'Read this note aloud',
  stop: 'Stop reading',
  failed: 'The natural voice cannot run in this browser, so the coach stays silent',
  loading: 'Downloading the voice (once, about 90 MB)…',
  label: 'Voice',
  title: 'Coach voice',
  hint: 'A natural voice that runs on your device (free). The first time, about 90 MB is downloaded and kept by the browser. English only for now.',
  female: 'Female',
  male: 'Male',
  sample: 'Hello! I am your chess coach. Nice move, your knight on f3 now eyes the e5 square.',
  test: 'Test',
};
const S = VOICE_STRINGS;

/** Whether the voice can be offered here (English, a browser that can run it). */
export function useVoiceAvailable() {
  const { lang } = useI18n();
  const supported = useVoiceStore((s) => s.supported);
  return supported && VOICE_LANGS.includes(lang);
}

/**
 * Reads the gist of each new coach note while the voice is on. Mounted by the
 * training screen (not the panel), so it keeps talking on any phone tab.
 *
 * It stays with the game: your next move cuts the voice off, and a note about
 * an earlier move is never read once you have moved again. Notes that existed
 * before the voice was turned on are never read.
 */
export function useCoachVoice() {
  const { lang } = useI18n();
  const notes = useGameStore((s) => s.notes);
  const playerColor = useGameStore((s) => s.playerColor);
  const myMoves = useGameStore((s) => s.history.filter((h) => h.color === s.playerColor).length);
  const ok = useVoiceAvailable();
  const enabled = useVoiceStore((s) => s.enabled);
  const on = ok && enabled;
  const done = useRef(null);
  const bornAt = useRef(new Map()); // note id -> your move count when it appeared

  // Your move: whatever is being said is about the past now.
  const lastMoves = useRef(myMoves);
  useEffect(() => {
    if (myMoves !== lastMoves.current) useVoiceStore.getState().stop();
    lastMoves.current = myMoves;
  }, [myMoves, playerColor]);

  useEffect(() => {
    for (const n of notes) if (!bornAt.current.has(n.id)) bornAt.current.set(n.id, myMoves);
    if (done.current === null || !on) {
      done.current = new Set(notes.map((n) => n.id));
      return;
    }
    for (const n of notes) {
      if (done.current.has(n.id) || n.streaming) continue;
      done.current.add(n.id);
      const fresh = bornAt.current.get(n.id) === myMoves;
      if (fresh && SPOKEN_KINDS.has(n.kind) && n.text && !n.error && !n.preview) {
        useVoiceStore.getState().speak(n.id, spokenNote(n.text, n.kind), lang, { now: true });
      }
    }
  }, [notes, on, lang, myMoves]);

  useEffect(() => {
    if (on) useVoiceStore.getState().warmUp();
  }, [on]);
  useEffect(() => () => useVoiceStore.getState().stop(), []);
}

/** What is said for a note: its first sentence (two if the first is very short); answers get a little more. */
export function spokenNote(text, kind) {
  const sentences = String(text || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || [String(text || '')];
  const max = kind === 'answer' ? 220 : 150;
  let out = sentences[0].trim();
  const second = sentences[1]?.trim();
  if (second && (kind === 'answer' || out.length < 60) && (out + ' ' + second).length <= max) out += ' ' + second;
  if (out.length > max) out = out.slice(0, out.lastIndexOf(',', max) > 40 ? out.lastIndexOf(',', max) : max).trim() + '.';
  return out;
}

/** The 🔊 switch. */
export function VoiceToggle({ compact = false }) {
  const ok = useVoiceAvailable();
  const enabled = useVoiceStore((s) => s.enabled);
  const model = useVoiceStore((s) => s.model);
  const pct = useVoiceStore((s) => s.pct);
  const speaking = useVoiceStore((s) => !!s.speakingId || !!s.loadingId);
  const setEnabled = useVoiceStore((s) => s.setEnabled);
  if (!ok) return null;
  const failed = model === 'error';
  const loading = enabled && model === 'loading';
  const title = failed && enabled ? S.failed : loading ? `${S.loading} ${pct}%` : enabled ? S.on : S.off;
  return (
    <button
      onClick={() => setEnabled(!enabled)}
      title={title}
      aria-label={title}
      aria-pressed={enabled}
      className={`relative whitespace-nowrap rounded-lg px-2.5 py-1 text-[11px] font-bold ring-1 transition ${
        enabled && !failed ? 'bg-emerald-500/20 text-emerald-100 ring-emerald-400/40' : 'text-slate-400 ring-white/10 hover:bg-white/5'
      }`}
    >
      <span aria-hidden>{enabled ? (failed ? '🔇' : '🔊') : '🔈'}</span>
      {loading ? <span className="fa-num ms-1">{pct}%</span> : !compact && <span className="ms-1">{S.label}</span>}
      {enabled && speaking && !loading && <span className="absolute -end-0.5 -top-0.5 h-2 w-2 animate-pulse rounded-full bg-emerald-400" />}
    </button>
  );
}

/** Settings: on/off, female or male, and a test sentence. */
export function VoiceSettings() {
  const ok = useVoiceAvailable();
  const { lang } = useI18n();
  const enabled = useVoiceStore((s) => s.enabled);
  const voice = useVoiceStore((s) => s.voice);
  const model = useVoiceStore((s) => s.model);
  const pct = useVoiceStore((s) => s.pct);
  const st = useVoiceStore.getState();
  if (!ok) return null;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <span>
          <span className="block text-xs font-bold text-slate-200">🔊 {S.title}</span>
          <span className="block text-[11px] leading-5 text-slate-500">{S.hint}</span>
        </span>
        <button
          type="button"
          role="switch"
          aria-checked={enabled}
          onClick={() => st.setEnabled(!enabled)}
          className={`relative h-6 w-11 shrink-0 rounded-full transition ${enabled ? 'bg-indigo-500' : 'bg-white/15'}`}
        >
          <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${enabled ? 'start-[22px]' : 'start-0.5'}`} />
        </button>
      </div>
      {enabled && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex rounded-lg bg-white/[0.06] p-0.5 ring-1 ring-white/10">
            {Object.entries(VOICES).map(([id, kind]) => (
              <button
                key={id}
                onClick={() => st.setVoice(id)}
                aria-pressed={voice === id}
                className={`rounded-md px-3 py-1 text-xs font-bold transition ${voice === id ? 'bg-indigo-500/40 text-white' : 'text-slate-400 hover:text-slate-200'}`}
              >
                {S[kind]}
              </button>
            ))}
          </span>
          <button onClick={() => st.speak('test', S.sample, lang, { now: true })} disabled={model === 'error'} className="btn-ghost px-3 py-1 text-xs">
            ▶ {S.test}
          </button>
          {model === 'loading' && <span className="fa-num text-[11px] text-slate-400">{S.loading} {pct}%</span>}
          {model === 'error' && <span className="text-[11px] text-red-300">{S.failed}</span>}
        </div>
      )}
    </div>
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

/** The first sentence or two of a text: the spoken gist. */
export function gist(text, maxSentences = 2, maxChars = 230) {
  const parts = String(text || '').replace(/\s+/g, ' ').match(/[^.!?]+[.!?]+/g) || [String(text || '')];
  let out = '';
  for (const p of parts.slice(0, maxSentences)) {
    if (out && (out + p).length > maxChars) break;
    out += p;
  }
  return out.trim();
}

/**
 * Game review: when the voice is on, stepping to a move says a short line
 * ("Bishop c4. A mistake. Knight c3 was better.") plus the gist of the coach's
 * explanation if there is one; a fresh explanation is read (its gist) when it
 * finishes. Stepping quickly only speaks where you stop.
 */
export function useReviewVoice({ ply, move, explanation, active, qualityWord }) {
  const { lang } = useI18n();
  const ok = useVoiceAvailable();
  const enabled = useVoiceStore((s) => s.enabled);
  const on = ok && enabled && active;
  const wasStreaming = useRef(false);

  useEffect(() => {
    if (on) useVoiceStore.getState().warmUp();
  }, [on]);

  // A short line when you arrive on a move.
  useEffect(() => {
    if (!on || !move) return undefined;
    const timer = setTimeout(() => {
      let line = `${move.san}. ${qualityWord}.`;
      if (!move.isBest && move.bestSan && ['inaccuracy', 'mistake', 'blunder'].includes(move.quality)) line += ` ${move.bestSan} was better.`;
      if (explanation?.text && !explanation.streaming && !explanation.error) line += ` ${gist(explanation.text, 1)}`;
      useVoiceStore.getState().speak(`review:${ply}`, line, lang, { now: true });
    }, 450);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, ply, move?.san]);

  // A new explanation just finished: read its gist.
  useEffect(() => {
    const streaming = !!explanation?.streaming;
    if (wasStreaming.current && !streaming && on && explanation?.text && !explanation.error) {
      useVoiceStore.getState().speak(`review-exp:${ply}`, gist(explanation.text), lang, { now: true });
    }
    wasStreaming.current = streaming;
  }, [explanation?.streaming, explanation?.text, explanation?.error, on, ply, lang]);

  useEffect(() => () => useVoiceStore.getState().stop(), []);
}
