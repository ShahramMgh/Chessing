import { create } from 'zustand';
import { speakable, chunks } from '../voice/speakable.js';

// The coach's voice: notes read aloud by Kokoro, a natural neural voice that
// runs in the player's own browser (free; English only for now). Natural or
// nothing: if the voice cannot load or run here, the coach stays silent. There
// is no robotic browser fallback.
//
// The voice is made sentence by sentence in a Web Worker, so the first
// sentence plays while the next ones are still being made. One <audio> element
// plays them in order. Phones only allow sound after a tap, so turning the
// voice on (a tap) unlocks it.
const KEY = 'cm_voice_v2';
export const VOICE_LANGS = ['en'];
export const SPOKEN_KINDS = new Set(['move', 'plan', 'opening', 'answer']);
export const VOICES = { af_heart: 'female', am_michael: 'male' };
const SPEED = 1.15; // a little brisker than the default

const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

const supported =
  typeof window !== 'undefined' && typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined' && typeof Audio !== 'undefined';

function loadPrefs() {
  try {
    return { enabled: false, voice: 'af_heart', ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return { enabled: false, voice: 'af_heart' };
  }
}

let worker = null;
let audio = null;
let seq = 0;
const jobs = new Map(); // job id -> note id (jobs still wanted)
const playlist = []; // [{ job, noteId, url }]
let playing = false;

export const useVoiceStore = create((set, get) => {
  const savePrefs = () => {
    const { enabled, voice } = get();
    try {
      localStorage.setItem(KEY, JSON.stringify({ enabled, voice }));
    } catch {
      /* ignore */
    }
  };

  const ensureWorker = () => {
    if (worker || !supported) return worker;
    worker = new Worker(new URL('../voice/kokoroWorker.js', import.meta.url), { type: 'module' });
    worker.onmessage = (e) => {
      const m = e.data;
      if (m.type === 'progress') set({ model: 'loading', pct: m.pct });
      else if (m.type === 'ready') set({ model: 'ready', pct: 100 });
      else if (m.type === 'error') {
        console.warn('[voice] unavailable:', m.message);
        // Natural or nothing: go quiet.
        get().stop();
        set({ model: 'error' });
      } else if (m.type === 'audio') {
        if (!jobs.has(m.id)) return;
        const url = URL.createObjectURL(new Blob([m.wav], { type: 'audio/wav' }));
        playlist.push({ job: m.id, noteId: jobs.get(m.id), url, last: m.last });
        playNext();
      } else if (m.type === 'done') {
        if (!playlist.some((p) => p.job === m.id) && !playing && get().loadingId === jobs.get(m.id)) set({ loadingId: null });
      }
    };
    worker.onerror = () => {
      get().stop();
      set({ model: 'error' });
    };
    return worker;
  };

  const el = () => {
    if (!audio) audio = new Audio();
    return audio;
  };

  const playNext = () => {
    if (playing) return;
    const item = playlist.shift();
    if (!item) return;
    playing = true;
    const a = el();
    a.src = item.url;
    a.onended = () => {
      URL.revokeObjectURL(item.url);
      playing = false;
      if (item.last) jobs.delete(item.job);
      set({ speakingId: playlist[0]?.noteId ?? (jobs.size ? get().speakingId : null) });
      if (!playlist.length && !jobs.size) set({ speakingId: null, loadingId: null });
      playNext();
    };
    set({ speakingId: item.noteId, loadingId: null });
    a.play().catch(() => {
      playing = false;
      set({ speakingId: null });
    });
  };

  return {
    ...loadPrefs(),
    supported,
    model: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
    pct: 0,
    speakingId: null,
    loadingId: null,

    setEnabled(on) {
      set({ enabled: on });
      savePrefs();
      if (on) {
        // Called from a tap: unlock sound on phones, start loading the voice.
        const a = el();
        a.src = SILENCE;
        a.play().catch(() => {});
        if (get().model === 'error') set({ model: 'idle' });
        ensureWorker()?.postMessage({ type: 'load' });
      } else get().stop();
    },

    setVoice(voice) {
      if (!VOICES[voice]) return;
      set({ voice });
      savePrefs();
    },

    /** Start downloading the voice early (when it is on). */
    warmUp() {
      if (get().enabled && get().model === 'idle') ensureWorker()?.postMessage({ type: 'load' });
    },

    /** Read a text. `now` interrupts whatever is playing (a tap on ▶). */
    speak(noteId, text, lang, { now = false } = {}) {
      if (!supported || !VOICE_LANGS.includes(lang) || get().model === 'error') return;
      const parts = chunks(speakable(text));
      if (!parts.length) return;
      if (now) get().stop();
      const id = ++seq;
      jobs.set(id, noteId);
      if (!playing) set({ loadingId: noteId });
      ensureWorker()?.postMessage({ type: 'speak', id, chunks: parts, voice: get().voice, speed: SPEED });
    },

    stop() {
      jobs.clear();
      for (const p of playlist.splice(0)) URL.revokeObjectURL(p.url);
      worker?.postMessage({ type: 'cancel', id: '*' });
      if (audio) {
        audio.onended = null;
        audio.pause();
      }
      playing = false;
      set({ speakingId: null, loadingId: null });
    },
  };
});
