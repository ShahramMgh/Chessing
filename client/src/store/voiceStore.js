import { create } from 'zustand';

// The coach's voice: notes read aloud by a natural neural voice from the
// server (English only for now). Natural or nothing: if the voice service is
// unavailable, the coach stays silent. There is no robotic browser fallback.
//
// One <audio> element plays the notes one after another. Phones only allow
// sound after a tap, so turning the voice on (a tap) unlocks it.
const KEY = 'cm_voice_v1';
export const VOICE_LANGS = ['en'];
export const SPOKEN_KINDS = new Set(['move', 'plan', 'opening', 'answer']);

const SILENCE =
  'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

let audio = null;
const urls = new Map(); // text -> object URL (replays cost nothing)
let queue = []; // [{ id, text }]
let busy = false;

function el() {
  if (!audio && typeof Audio !== 'undefined') {
    audio = new Audio();
    audio.preload = 'auto';
  }
  return audio;
}

async function fetchAudio(text, lang) {
  if (urls.has(text)) return urls.get(text);
  const r = await fetch('/api/tts', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, lang }),
  });
  if (!r.ok) throw new Error(`tts ${r.status}`);
  const url = URL.createObjectURL(await r.blob());
  urls.set(text, url);
  if (urls.size > 60) {
    const [old, u] = urls.entries().next().value;
    URL.revokeObjectURL(u);
    urls.delete(old);
  }
  return url;
}

export const useVoiceStore = create((set, get) => ({
  enabled: (() => {
    try {
      return localStorage.getItem(KEY) === 'on';
    } catch {
      return false;
    }
  })(),
  available: false, // the server has a voice
  speakingId: null,
  loadingId: null,
  failed: false,

  async check() {
    try {
      const r = await fetch('/api/tts/status');
      const j = await r.json();
      set({ available: !!j.enabled });
    } catch {
      set({ available: false });
    }
  },

  setEnabled(on) {
    try {
      localStorage.setItem(KEY, on ? 'on' : 'off');
    } catch {
      /* ignore */
    }
    set({ enabled: on, failed: false });
    if (on) {
      // Called from a tap: unlock audio for phones.
      const a = el();
      if (a) {
        a.src = SILENCE;
        a.play().catch(() => {});
      }
    } else get().stop();
  },

  /** Queue a note to be read. `now` interrupts whatever is playing (a tap on ▶). */
  speak(id, text, lang, { now = false } = {}) {
    if (!text?.trim() || !VOICE_LANGS.includes(lang)) return;
    if (now) {
      get().stop();
    }
    queue.push({ id, text, lang });
    get()._next();
  },

  stop() {
    queue = [];
    const a = el();
    if (a) {
      a.onended = null;
      a.pause();
    }
    busy = false;
    set({ speakingId: null, loadingId: null });
  },

  async _next() {
    if (busy) return;
    const item = queue.shift();
    if (!item) return;
    busy = true;
    set({ loadingId: item.id });
    try {
      const url = await fetchAudio(item.text, item.lang);
      if (get().loadingId !== item.id) return; // stopped meanwhile
      const a = el();
      a.src = url;
      a.onended = () => {
        busy = false;
        set({ speakingId: null });
        get()._next();
      };
      set({ loadingId: null, speakingId: item.id, failed: false });
      await a.play();
    } catch {
      // Natural or nothing: stay silent on any failure.
      busy = false;
      set({ loadingId: null, speakingId: null, failed: true });
      queue = [];
    }
  },
}));
