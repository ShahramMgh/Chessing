// Kokoro, a natural neural voice, running in the player's own browser (free,
// nothing leaves the device). The model (~90 MB) is downloaded once from
// Hugging Face and then kept by the browser's cache.
//
// in : { type: 'load' } | { type: 'speak', id, chunks, voice } | { type: 'cancel', id }
// out: { type: 'progress', pct } | { type: 'ready' } | { type: 'error', message }
//      { type: 'audio', id, index, last, wav } | { type: 'done', id }
const MODEL = 'onnx-community/Kokoro-82M-v1.0-ONNX';
let tts = null;
let loading = null;
const cancelled = new Set();
let currentId = null;
const queue = [];
let busy = false;

function load() {
  if (loading) return loading;
  loading = (async () => {
    const { KokoroTTS } = await import('kokoro-js');
    const files = {};
    tts = await KokoroTTS.from_pretrained(MODEL, {
      dtype: 'q8',
      device: 'wasm',
      progress_callback: (p) => {
        if (p.status !== 'progress' || !p.total) return;
        files[p.file] = { loaded: p.loaded, total: p.total };
        const all = Object.values(files);
        const pct = Math.round((all.reduce((a, f) => a + f.loaded, 0) / all.reduce((a, f) => a + f.total, 0)) * 100);
        self.postMessage({ type: 'progress', pct });
      },
    });
    self.postMessage({ type: 'ready' });
  })().catch((err) => {
    loading = null;
    self.postMessage({ type: 'error', message: String(err?.message || err) });
    throw err;
  });
  return loading;
}

async function pump() {
  if (busy) return;
  busy = true;
  try {
    while (queue.length) {
      const job = queue.shift();
      if (cancelled.has(job.id)) continue;
      currentId = job.id;
      await load();
      for (let i = 0; i < job.chunks.length; i++) {
        if (cancelled.has(job.id)) break;
        const audio = await tts.generate(job.chunks[i], { voice: job.voice, speed: job.speed || 1 });
        if (cancelled.has(job.id)) break;
        const wav = audio.toWav();
        self.postMessage({ type: 'audio', id: job.id, index: i, last: i === job.chunks.length - 1, wav }, [wav]);
      }
      self.postMessage({ type: 'done', id: job.id });
    }
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err?.message || err) });
  } finally {
    busy = false;
  }
}

self.onmessage = (e) => {
  const m = e.data;
  if (m.type === 'load') load().catch(() => {});
  else if (m.type === 'speak') {
    queue.push(m);
    pump();
  } else if (m.type === 'cancel') {
    if (m.id === '*') {
      // Drop everything queued and stop the job being made.
      queue.length = 0;
      if (currentId != null) cancelled.add(currentId);
    } else cancelled.add(m.id);
  }
};
