// Synthesized sound effects via the Web Audio API: no audio files, no licences.
// Four packs (wood, classic, soft, arcade) chosen in Settings; 'off' is silent.
// The AudioContext is created lazily on first use; the first sound always follows
// a user gesture (a move or a click), which satisfies autoplay policies.
import { prefs } from '../store/prefsStore.js';

let ctx = null;
let noiseBuf = null;

function ac() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}

// A short enveloped tone (optionally gliding from freq -> freq2).
function blip({ freq = 320, freq2, dur = 0.08, type = 'triangle', gain = 0.12, delay = 0 }) {
  const c = ac();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (freq2) osc.frequency.exponentialRampToValueAtTime(Math.max(1, freq2), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.03);
}

// A filtered noise burst: the "knock" of a wooden piece landing on a board.
function knock({ freq = 900, q = 6, dur = 0.07, gain = 0.5, delay = 0 }) {
  const c = ac();
  if (!c) return;
  if (!noiseBuf) {
    noiseBuf = c.createBuffer(1, c.sampleRate * 0.3, c.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const t = c.currentTime + delay;
  const src = c.createBufferSource();
  src.buffer = noiseBuf;
  const bp = c.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  bp.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.003);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(bp).connect(g).connect(c.destination);
  src.start(t);
  src.stop(t + dur + 0.02);
}

const PACKS = {
  wood: {
    move: () => {
      knock({ freq: 1100, q: 4, dur: 0.06, gain: 0.55 });
      blip({ freq: 180, freq2: 120, dur: 0.05, type: 'sine', gain: 0.08 });
    },
    capture: () => {
      knock({ freq: 800, q: 3, dur: 0.08, gain: 0.6 });
      knock({ freq: 1400, q: 5, dur: 0.06, gain: 0.45, delay: 0.045 });
    },
    check: () => {
      knock({ freq: 1200, q: 4, dur: 0.06, gain: 0.5 });
      blip({ freq: 880, freq2: 990, dur: 0.12, type: 'sine', gain: 0.07, delay: 0.03 });
    },
    correct: () => {
      blip({ freq: 660, dur: 0.1, type: 'sine', gain: 0.1 });
      blip({ freq: 990, dur: 0.16, type: 'sine', gain: 0.1, delay: 0.08 });
    },
    wrong: () => blip({ freq: 220, freq2: 150, dur: 0.22, type: 'triangle', gain: 0.12 }),
  },
  classic: {
    move: () => blip({ freq: 300, freq2: 190, dur: 0.075, type: 'triangle', gain: 0.11 }),
    capture: () => {
      blip({ freq: 210, freq2: 90, dur: 0.11, type: 'sawtooth', gain: 0.13 });
      blip({ freq: 150, freq2: 70, dur: 0.13, type: 'triangle', gain: 0.08, delay: 0.02 });
    },
    check: () => blip({ freq: 720, freq2: 940, dur: 0.12, type: 'square', gain: 0.09 }),
    correct: () => {
      blip({ freq: 523, dur: 0.1, type: 'triangle', gain: 0.11 });
      blip({ freq: 784, dur: 0.15, type: 'triangle', gain: 0.11, delay: 0.09 });
    },
    wrong: () => blip({ freq: 200, freq2: 120, dur: 0.25, type: 'sawtooth', gain: 0.09 }),
  },
  soft: {
    move: () => blip({ freq: 420, freq2: 360, dur: 0.09, type: 'sine', gain: 0.09 }),
    capture: () => {
      blip({ freq: 330, freq2: 250, dur: 0.12, type: 'sine', gain: 0.1 });
      blip({ freq: 495, dur: 0.08, type: 'sine', gain: 0.05, delay: 0.04 });
    },
    check: () => blip({ freq: 660, freq2: 700, dur: 0.18, type: 'sine', gain: 0.08 }),
    correct: () => {
      blip({ freq: 587, dur: 0.14, type: 'sine', gain: 0.08 });
      blip({ freq: 880, dur: 0.2, type: 'sine', gain: 0.08, delay: 0.1 });
    },
    wrong: () => blip({ freq: 300, freq2: 240, dur: 0.24, type: 'sine', gain: 0.09 }),
  },
  arcade: {
    move: () => blip({ freq: 520, freq2: 780, dur: 0.06, type: 'square', gain: 0.06 }),
    capture: () => {
      blip({ freq: 900, freq2: 200, dur: 0.12, type: 'square', gain: 0.07 });
      blip({ freq: 300, freq2: 60, dur: 0.1, type: 'sawtooth', gain: 0.05, delay: 0.05 });
    },
    check: () => {
      blip({ freq: 990, dur: 0.06, type: 'square', gain: 0.06 });
      blip({ freq: 990, dur: 0.06, type: 'square', gain: 0.06, delay: 0.09 });
    },
    correct: () => [523, 659, 784, 1047].forEach((f, i) => blip({ freq: f, dur: 0.08, type: 'square', gain: 0.06, delay: i * 0.07 })),
    wrong: () => blip({ freq: 160, freq2: 80, dur: 0.3, type: 'square', gain: 0.07 }),
  },
};

const pack = () => PACKS[prefs().soundPack] || null;
const play = (name) => () => pack()?.[name]?.();

export const sfx = {
  move: play('move'),
  capture: play('capture'),
  check: play('check'),
  correct: play('correct'),
  wrong: play('wrong'),
  hint: () => pack() && blip({ freq: 620, freq2: 820, dur: 0.1, type: 'sine', gain: 0.09 }),
  gameEnd: () => {
    if (!pack()) return;
    blip({ freq: 523, dur: 0.16, type: 'sine', gain: 0.12 });
    blip({ freq: 392, dur: 0.22, type: 'sine', gain: 0.12, delay: 0.14 });
    blip({ freq: 659, dur: 0.26, type: 'sine', gain: 0.11, delay: 0.3 });
  },
  victory: () => {
    if (!pack()) return;
    [523, 659, 784, 1047].forEach((f, i) => blip({ freq: f, dur: 0.22, type: 'triangle', gain: 0.1, delay: i * 0.11 }));
  },
  /** Play a short sample of a pack (for the settings preview). */
  preview: (name) => {
    const p = PACKS[name];
    if (!p) return;
    p.move();
    setTimeout(() => p.capture(), 260);
    setTimeout(() => p.check(), 560);
  },
};
