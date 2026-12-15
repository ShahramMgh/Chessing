// Generates the bot portraits in client/public/bots/<id>.svg.
// Flat, original illustrations built from reusable parts (face, hair, clothes,
// accessories) and a per-bot spec, so the set is consistent but every bot is
// recognisable. Deterministic: same specs -> same files.
// Run from the repo root: node scripts/make-bot-avatars.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const OUT = new URL('../client/public/bots/', import.meta.url);
mkdirSync(OUT, { recursive: true });

// ---------- colour helpers ----------
const SKIN = { s1: '#fbe0cf', s2: '#f3c9a5', s3: '#e3ab7a', s4: '#c98a58', s5: '#9a6038', s6: '#6b4127' };
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const f = (v) => Math.max(0, Math.min(255, Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
}

// ---------- parts ----------
// Head: ellipse cx 64 cy 58 rx 21 ry 25 (top 33, bottom 83, sides 43/85).
const HAIR = {
  none: { back: '', front: '' },
  short: {
    back: '',
    front: (c) => `<path d="M42 58C40 36 52 28 65 28C79 28 89 37 86 58C84 47 77 41 64 41C53 41 45 47 42 58Z" fill="${c}"/>`,
  },
  side: {
    back: '',
    front: (c) => `<path d="M42 60C39 37 52 27 66 28C80 29 89 39 86 60C84 50 80 44 74 42C66 47 52 46 46 46C44 50 43 55 42 60Z" fill="${c}"/>`,
  },
  spiky: {
    back: '',
    front: (c) => `<path d="M42 58L40 40L47 43L46 30L55 37L58 25L65 34L71 24L75 36L83 29L82 42L88 41L86 58C83 48 76 43 64 43C53 43 45 48 42 58Z" fill="${c}"/>`,
  },
  curly: {
    back: (c) => `<g fill="${c}"><circle cx="45" cy="47" r="10"/><circle cx="52" cy="35" r="11"/><circle cx="64" cy="30" r="12"/><circle cx="76" cy="35" r="11"/><circle cx="83" cy="47" r="10"/></g>`,
    front: (c) => `<g fill="${c}"><circle cx="52" cy="40" r="7"/><circle cx="62" cy="37" r="7"/><circle cx="72" cy="39" r="7"/><circle cx="80" cy="45" r="5"/><circle cx="46" cy="47" r="5"/></g>`,
  },
  afro: {
    back: (c) => `<ellipse cx="64" cy="44" rx="33" ry="27" fill="${c}"/>`,
    front: (c) => `<path d="M43 52C45 42 54 38 64 38C74 38 83 42 85 52C80 47 72 45 64 45C56 45 48 47 43 52Z" fill="${c}"/>`,
  },
  long: {
    back: (c) => `<path d="M39 54C37 32 50 25 64 25C79 25 92 32 89 54L93 102C82 108 46 108 35 102Z" fill="${c}"/>`,
    front: (c) => `<path d="M42 60C40 37 52 29 65 29C78 29 88 37 86 60C83 49 78 42 70 40C64 46 52 48 44 49C43 53 42 56 42 60Z" fill="${c}"/>`,
  },
  wavy: {
    back: (c) => `<path d="M38 56C35 32 50 24 64 24C80 24 93 33 90 56C94 66 88 72 92 82C94 92 84 100 76 98L52 98C42 100 33 92 36 82C40 72 33 66 38 56Z" fill="${c}"/>`,
    front: (c) => `<path d="M42 60C40 37 52 28 65 28C79 28 88 38 86 60C82 48 74 42 64 44C56 42 48 48 42 60Z" fill="${c}"/>`,
  },
  bob: {
    back: (c) => `<path d="M39 54C37 32 50 25 64 25C79 25 91 32 89 54L90 82C84 86 79 83 78 80L50 80C49 83 44 86 38 82Z" fill="${c}"/>`,
    front: (c) => `<path d="M42 56C42 37 52 30 64 30C76 30 86 37 86 56L86 49C76 44 52 44 42 49Z" fill="${c}"/>`,
  },
  bun: {
    back: (c) => `<circle cx="64" cy="25" r="10" fill="${c}"/>`,
    front: (c) => `<path d="M42 58C40 37 52 30 64 30C77 30 88 37 86 58C83 46 76 40 64 40C52 40 45 46 42 58Z" fill="${c}"/>`,
  },
  ponytail: {
    back: (c) => `<path d="M82 40C98 44 100 70 92 86C90 74 88 60 80 52Z" fill="${c}"/>`,
    front: (c) => `<path d="M42 58C40 37 52 29 65 29C78 29 88 37 86 58C83 46 76 40 64 40C52 40 45 46 42 58Z" fill="${c}"/>`,
  },
  receding: {
    back: '',
    front: (c) => `<path d="M42 62C40 50 42 44 46 40C46 48 47 54 48 60ZM86 62C88 50 86 44 82 40C82 48 81 54 80 60Z" fill="${c}"/>`,
  },
  slick: {
    back: '',
    front: (c) => `<path d="M42 56C40 36 52 27 66 27C80 27 89 36 86 56C84 46 78 38 66 37C56 37 46 44 42 56Z" fill="${c}"/><path d="M52 34C60 30 72 30 80 36" stroke="${shade(c, 0.25)}" stroke-width="1.6" fill="none"/>`,
  },
  braids: {
    back: (c) => `<path d="M40 52C34 70 36 96 42 106L50 106C46 90 46 70 48 54ZM88 52C94 70 92 96 86 106L78 106C82 90 82 70 80 54Z" fill="${c}"/><g fill="${shade(c, 0.3)}"><rect x="41" y="100" width="9" height="4" rx="2"/><rect x="78" y="100" width="9" height="4" rx="2"/></g>`,
    front: (c) => `<path d="M42 58C40 37 52 29 64 29C77 29 88 37 86 58C83 46 74 40 64 38C54 40 45 46 42 58Z" fill="${c}"/><path d="M64 30V39" stroke="${shade(c, 0.25)}" stroke-width="1.4"/>`,
  },
  pigtails: {
    back: (c) => `<g fill="${c}"><ellipse cx="34" cy="56" rx="8" ry="11"/><ellipse cx="94" cy="56" rx="8" ry="11"/></g><g fill="${shade(c, 0.35)}"><circle cx="40" cy="50" r="2.6"/><circle cx="88" cy="50" r="2.6"/></g>`,
    front: (c) => `<path d="M42 58C40 37 52 29 65 29C78 29 88 37 86 58C83 46 76 40 64 40C52 40 45 46 42 58Z" fill="${c}"/>`,
  },
  mohawk: {
    back: '',
    front: (c) => `<path d="M43 54C42 40 52 33 64 33C76 33 86 40 85 54C82 46 76 42 64 42C52 42 46 46 43 54Z" fill="${c}" opacity=".45"/><path d="M58 42C56 30 60 17 64 13C68 17 72 30 70 42Z" fill="${c}"/>`,
  },
  buzz: {
    back: '',
    front: (c) => `<path d="M42 56C41 38 52 31 64 31C76 31 87 38 86 56C84 46 77 40 64 40C52 40 44 46 42 56Z" fill="${c}" opacity=".8"/>`,
  },
  topknot: {
    back: (c) => `<ellipse cx="64" cy="27" rx="8" ry="7" fill="${c}"/>`,
    front: (c) => `<path d="M42 58C41 38 52 31 64 31C76 31 87 38 86 58C84 50 80 46 76 45L52 45C48 46 44 50 42 58Z" fill="${c}"/>`,
  },
};

const CLOTH = {
  tee: (c, a, skin) => `<path d="M54 92C57 100 71 100 74 92Z" fill="${skin}"/>`,
  vneck: (c, a, skin) => `<path d="M55 91L64 104L73 91Z" fill="${skin}"/>`,
  shirt: (c, a) => `<path d="M52 91L64 100L58 108ZM76 91L64 100L70 108Z" fill="${a}"/>`,
  suit: (c, a) =>
    `<path d="M54 92L64 128L74 92Z" fill="#f4f4f5"/><path d="M62 98L66 98L67 116L64 121L61 116Z" fill="${a}"/><path d="M52 92L64 124L46 110ZM76 92L64 124L82 110Z" fill="${shade(c, -0.25)}"/>`,
  hoodie: (c, a) =>
    `<path d="M44 96C46 86 82 86 84 96C76 104 52 104 44 96Z" fill="${shade(c, -0.22)}"/><path d="M58 102L57 116M70 102L71 116" stroke="${a}" stroke-width="2" stroke-linecap="round"/>`,
  sweater: (c, a) => `<path d="M52 91C56 100 72 100 76 91L78 93C73 104 55 104 50 93Z" fill="${a}"/>`,
  stripes: (c, a, skin) =>
    `<path d="M54 92C57 100 71 100 74 92Z" fill="${skin}"/><g stroke="${a}" stroke-width="3.2"><path d="M22 110H106M17 119H111M14 127H114"/></g>`,
  jersey: (c, a, skin) =>
    `<path d="M55 91L64 101L73 91Z" fill="${skin}"/><path d="M54 91L64 101L74 91L76 93L64 105L52 93Z" fill="${a}"/><path d="M30 104L38 128M98 104L90 128" stroke="${a}" stroke-width="4"/>`,
  jacket: (c, a) =>
    `<path d="M56 92L64 128L72 92Z" fill="${a}"/><path d="M54 92L62 128L44 128L40 108ZM74 92L66 128L84 128L88 108Z" fill="${shade(c, -0.18)}"/>`,
  robe: (c, a) => `<path d="M50 92L64 128L78 92L74 92L64 116L54 92Z" fill="${a}"/>`,
};

const MOUTH = {
  smile: '<path d="M57 70Q64 76 71 70" stroke="#5a2d22" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  grin: '<path d="M56 69Q64 79 72 69Z" fill="#5a2d22"/><path d="M58 70Q64 72 70 70L69 71.6Q64 73 59 71.6Z" fill="#fff"/>',
  neutral: '<path d="M58 71H70" stroke="#5a2d22" stroke-width="2.2" stroke-linecap="round"/>',
  smirk: '<path d="M58 72Q66 73 71 68" stroke="#5a2d22" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
  open: '<ellipse cx="64" cy="71.5" rx="4.2" ry="3.6" fill="#5a2d22"/><ellipse cx="64" cy="73" rx="2.4" ry="1.4" fill="#e66b6b"/>',
  calm: '<path d="M59 71Q64 73.5 69 71" stroke="#5a2d22" stroke-width="2" fill="none" stroke-linecap="round"/>',
  frown: '<path d="M58 73Q64 69 70 73" stroke="#5a2d22" stroke-width="2.2" fill="none" stroke-linecap="round"/>',
};

function eyes(kind, color = '#2b1d16') {
  const pair = (fn) => fn(56) + fn(72);
  if (kind === 'happy') return pair((x) => `<path d="M${x - 3.5} 59Q${x} 54.5 ${x + 3.5} 59" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  if (kind === 'sleepy') return pair((x) => `<path d="M${x - 3.5} 58Q${x} 61 ${x + 3.5} 58" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  if (kind === 'wink') return `<ellipse cx="56" cy="58" rx="2.6" ry="3.2" fill="${color}"/><circle cx="57" cy="57" r=".9" fill="#fff"/><path d="M68.5 58Q72 55 75.5 58" stroke="${color}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  const big = kind === 'wide';
  return pair(
    (x) =>
      `${big ? `<ellipse cx="${x}" cy="58" rx="4.2" ry="4.6" fill="#fff"/>` : ''}<ellipse cx="${x}" cy="58" rx="${big ? 2.8 : 2.6}" ry="${big ? 3.2 : 3.2}" fill="${color}"/><circle cx="${x + 1}" cy="57" r=".9" fill="#fff"/>`
  );
}

function brows(kind, c) {
  const p = {
    flat: ['M51 51H60', 'M68 51H77'],
    raised: ['M51 50Q55.5 46 60 49', 'M68 49Q72.5 46 77 50'],
    angry: ['M51 49L60 52', 'M68 52L77 49'],
    worried: ['M51 51L60 48', 'M68 48L77 51'],
    arched: ['M51 51Q55.5 47 60 50', 'M68 50Q72.5 47 77 51'],
  }[kind || 'flat'];
  return p.map((d) => `<path d="${d}" stroke="${c}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`).join('');
}

const GLASSES = {
  round: (c) => `<g stroke="${c}" stroke-width="1.8" fill="#ffffff22"><circle cx="56" cy="58" r="6"/><circle cx="72" cy="58" r="6"/></g><path d="M62 58H66M50 57L43 55M78 57L85 55" stroke="${c}" stroke-width="1.8"/>`,
  square: (c) => `<g stroke="${c}" stroke-width="2" fill="#ffffff22"><rect x="49" y="53" width="13" height="10" rx="2.5"/><rect x="66" y="53" width="13" height="10" rx="2.5"/></g><path d="M62 57H66M49 56L43 55M79 56L85 55" stroke="${c}" stroke-width="2"/>`,
  shades: (c) => `<path d="M48 54H62L61 61C60 64 51 64 50 61ZM66 54H80L79 61C78 64 69 64 67 61Z" fill="${c}"/><path d="M62 56H66M48 55L43 54M80 55L85 54" stroke="${c}" stroke-width="2"/>`,
  monocle: (c) => `<circle cx="72" cy="58" r="6.4" stroke="${c}" stroke-width="1.8" fill="#ffffff22"/><path d="M77 62Q82 76 78 92" stroke="${c}" stroke-width="1" fill="none"/>`,
};

const HAT = {
  beret: (c) => `<path d="M40 44C40 30 56 24 70 26C84 28 92 36 86 44C76 38 52 38 40 44Z" fill="${c}"/><circle cx="68" cy="25" r="2.4" fill="${c}"/>`,
  cap: (c) => `<path d="M42 48C42 32 52 26 64 26C76 26 86 32 86 48Z" fill="${c}"/><path d="M40 47H96C96 51 88 52 84 51L42 51Z" fill="${shade(c, -0.25)}"/>`,
  capback: (c) => `<path d="M42 48C42 32 52 26 64 26C76 26 86 32 86 48Z" fill="${c}"/><path d="M42 47L32 49C32 52 38 53 44 51Z" fill="${shade(c, -0.25)}"/><rect x="60" y="40" width="8" height="5" rx="1" fill="${shade(c, 0.35)}"/>`,
  beanie: (c) => `<path d="M41 50C40 31 52 24 64 24C76 24 88 31 87 50Z" fill="${c}"/><rect x="40" y="44" width="48" height="8" rx="3" fill="${shade(c, -0.2)}"/><circle cx="64" cy="22" r="4.5" fill="${shade(c, 0.3)}"/>`,
  fedora: (c) => `<path d="M48 40C47 28 56 24 64 26C72 24 81 28 80 40Z" fill="${c}"/><rect x="47" y="35" width="34" height="5" fill="${shade(c, -0.35)}"/><ellipse cx="64" cy="41" rx="27" ry="4.5" fill="${shade(c, -0.15)}"/>`,
  tophat: (c) => `<rect x="49" y="10" width="30" height="28" rx="2" fill="${c}"/><rect x="49" y="31" width="30" height="5" fill="#9b1c1c"/><ellipse cx="64" cy="39" rx="25" ry="4" fill="${c}"/>`,
  kufi: (c) => `<path d="M46 40C46 30 54 26 64 26C74 26 82 30 82 40Z" fill="${c}"/><path d="M47 36H81" stroke="${shade(c, 0.3)}" stroke-width="1.4"/>`,
  headband: (c) => `<path d="M42 48C50 42 78 42 86 48L86 53C78 47 50 47 42 53Z" fill="${c}"/>`,
};

function scarf(c) {
  return {
    back: `<path d="M35 62C34 32 50 23 64 23C78 23 94 32 93 62L98 106C82 114 46 114 30 106Z" fill="${c}"/>`,
    front: `<path d="M42 58C42 38 52 31 64 31C76 31 86 38 86 58C83 45 75 40 64 40C53 40 45 45 42 58Z" fill="${shade(c, -0.12)}"/><path d="M43 70C46 86 56 92 64 92C72 92 82 86 85 70C86 84 80 98 64 98C48 98 42 84 43 70Z" fill="${c}"/>`,
  };
}

// ---------- a human portrait ----------
function person(s) {
  const skin = SKIN[s.skin] || s.skin;
  const skinShade = shade(skin, -0.12);
  const hair = HAIR[s.hair || 'none'];
  const hc = s.hairColor || '#2b1d16';
  const sc = s.scarf ? scarf(s.scarf) : null;
  const parts = [];
  // background
  parts.push(`<rect width="128" height="128" fill="${s.bg}"/>`);
  parts.push(`<circle cx="64" cy="64" r="54" fill="${shade(s.bg, 0.12)}"/>`);
  if (s.pattern === 'squares')
    parts.push(`<g fill="${shade(s.bg, -0.1)}" opacity=".55"><rect x="8" y="8" width="14" height="14"/><rect x="106" y="8" width="14" height="14"/><rect x="8" y="36" width="14" height="14"/><rect x="106" y="36" width="14" height="14"/></g>`);
  // hair/scarf behind
  if (sc) parts.push(sc.back);
  else if (hair.back) parts.push(hair.back(hc));
  // body
  parts.push(`<path d="M10 128C12 104 34 91 64 91C94 91 116 104 118 128Z" fill="${s.cloth}"/>`);
  parts.push(`<path d="M56 74H72V93C68 97 60 97 56 93Z" fill="${skinShade}"/>`);
  parts.push(CLOTH[s.clothType || 'tee'](s.cloth, s.accent || shade(s.cloth, 0.3), skinShade));
  // ears + head
  if (!sc) parts.push(`<circle cx="43" cy="60" r="5" fill="${skinShade}"/><circle cx="85" cy="60" r="5" fill="${skinShade}"/>`);
  if (s.earrings && !sc) parts.push(`<circle cx="43" cy="67" r="2.2" fill="${s.earrings}"/><circle cx="85" cy="67" r="2.2" fill="${s.earrings}"/>`);
  parts.push(`<ellipse cx="64" cy="58" rx="21" ry="25" fill="${skin}"/>`);
  if (s.beard) parts.push(`<path d="M43 60C43 84 54 93 64 93C74 93 85 84 85 60C83 72 77 77 64 77C51 77 45 72 43 60Z" fill="${s.beard}"/>`);
  if (s.stubble) parts.push(`<path d="M45 66C47 82 56 88 64 88C72 88 81 82 83 66C78 76 72 78 64 78C56 78 50 76 45 66Z" fill="${s.stubble}" opacity=".35"/>`);
  if (s.goatee) parts.push(`<path d="M58 75C59 83 69 83 70 75C67 77 61 77 58 75Z" fill="${s.goatee}"/>`);
  // face
  if (s.blush !== false) parts.push(`<circle cx="50" cy="67" r="3.6" fill="#f08a8a" opacity=".3"/><circle cx="78" cy="67" r="3.6" fill="#f08a8a" opacity=".3"/>`);
  if (s.freckles) parts.push(`<g fill="${shade(skin, -0.3)}" opacity=".7"><circle cx="51" cy="64" r=".9"/><circle cx="54" cy="66" r=".9"/><circle cx="49" cy="66.5" r=".9"/><circle cx="77" cy="64" r=".9"/><circle cx="74" cy="66" r=".9"/><circle cx="79" cy="66.5" r=".9"/></g>`);
  if (s.wrinkles) parts.push(`<path d="M46 55L49 56M82 55L79 56M54 44H62M66 44H74" stroke="${shade(skin, -0.25)}" stroke-width="1.2" stroke-linecap="round"/>`);
  parts.push(eyes(s.eyes, s.eyeColor));
  parts.push(brows(s.brows, s.browColor || (s.hair === 'none' || s.hair === 'receding' ? shade(hc, 0.1) : hc)));
  parts.push(`<path d="M64 59Q61.5 65 64.5 66.5" stroke="${shade(skin, -0.28)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`);
  if (s.mustache) parts.push(`<path d="M55 69C58 64.5 70 64.5 73 69C69 67.5 59 67.5 55 69Z" fill="${s.mustache}"/>`);
  parts.push(MOUTH[s.mouth || 'smile']);
  // hair front / scarf front / hat
  if (sc) parts.push(sc.front);
  else if (hair.front) parts.push(hair.front(hc));
  if (s.glasses) parts.push(GLASSES[s.glasses](s.glassesColor || '#1f2937'));
  if (s.hat) parts.push(HAT[s.hat](s.hatColor));
  if (s.headphones)
    parts.push(`<path d="M39 60C37 20 91 20 89 60" stroke="${s.headphones}" stroke-width="4" fill="none"/><rect x="35" y="54" width="9" height="15" rx="4" fill="${s.headphones}"/><rect x="84" y="54" width="9" height="15" rx="4" fill="${s.headphones}"/>`);
  if (s.pin) parts.push(`<circle cx="88" cy="110" r="5" fill="${s.pin}"/><path d="M86 108H90L89 112H87Z" fill="${shade(s.pin, -0.4)}"/>`);
  return wrap(parts.join(''));
}

// ---------- machines ----------
function robot(s) {
  const m = s.metal;
  if (s.round)
    return wrap(
      `<rect width="128" height="128" fill="${s.bg}"/><circle cx="64" cy="64" r="54" fill="${shade(s.bg, 0.12)}"/>` +
        `<path d="M14 128C16 106 36 94 64 94C92 94 112 106 114 128Z" fill="${shade(m, -0.4)}"/><path d="M40 112H88" stroke="${s.glow}" stroke-width="2" opacity=".7"/>` +
        `<rect x="57" y="82" width="14" height="14" fill="${shade(m, -0.5)}"/>` +
        `<path d="M48 30L42 16M80 30L86 16" stroke="${shade(m, -0.3)}" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="15" r="3.5" fill="${s.glow}"/><circle cx="86" cy="15" r="3.5" fill="${s.glow}"/>` +
        `<circle cx="64" cy="56" r="30" fill="${m}"/><path d="M38 46C44 30 84 30 90 46" stroke="${shade(m, 0.3)}" stroke-width="5" fill="none" stroke-linecap="round"/>` +
        `<rect x="40" y="48" width="48" height="16" rx="8" fill="#0b1020"/><rect x="46" y="53" width="36" height="6" rx="3" fill="${s.glow}"/>` +
        `<path d="M54 74Q64 79 74 74" stroke="${shade(m, -0.45)}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
    );
  return wrap(
    `<rect width="128" height="128" fill="${s.bg}"/><circle cx="64" cy="64" r="54" fill="${shade(s.bg, 0.12)}"/>` +
      `<path d="M14 128C16 106 36 94 64 94C92 94 112 106 114 128Z" fill="${shade(m, -0.35)}"/><rect x="56" y="80" width="16" height="16" fill="${shade(m, -0.45)}"/>` +
      `<path d="M64 26V14" stroke="${shade(m, -0.3)}" stroke-width="3"/><circle cx="64" cy="12" r="4.5" fill="${s.glow}"/>` +
      `<rect x="34" y="52" width="6" height="18" rx="2" fill="${shade(m, -0.3)}"/><rect x="88" y="52" width="6" height="18" rx="2" fill="${shade(m, -0.3)}"/>` +
      `<rect x="38" y="26" width="52" height="58" rx="14" fill="${m}"/><rect x="38" y="26" width="52" height="12" rx="6" fill="${shade(m, 0.2)}"/>` +
      `<rect x="44" y="44" width="40" height="20" rx="10" fill="#0b1020"/>` +
      `<rect x="50" y="51" width="11" height="6" rx="3" fill="${s.glow}"/><rect x="67" y="51" width="11" height="6" rx="3" fill="${s.glow}"/>` +
      `<g fill="${shade(m, -0.4)}"><rect x="52" y="71" width="4" height="5" rx="1"/><rect x="58" y="71" width="4" height="5" rx="1"/><rect x="64" y="71" width="4" height="5" rx="1"/><rect x="70" y="71" width="4" height="5" rx="1"/></g>` +
      `<circle cx="64" cy="110" r="5" fill="${s.glow}" opacity=".85"/>`
  );
}
function orb(s) {
  return wrap(
    `<rect width="128" height="128" fill="${s.bg}"/>` +
      `<circle cx="64" cy="64" r="50" fill="none" stroke="${s.glow}" stroke-opacity=".25" stroke-width="2"/>` +
      `<circle cx="64" cy="64" r="40" fill="none" stroke="${s.glow}" stroke-opacity=".45" stroke-width="2" stroke-dasharray="6 5"/>` +
      `<ellipse cx="64" cy="64" rx="52" ry="16" fill="none" stroke="${s.glow2}" stroke-opacity=".6" stroke-width="2" transform="rotate(-24 64 64)"/>` +
      `<circle cx="64" cy="64" r="28" fill="${shade(s.glow, -0.55)}"/><circle cx="64" cy="64" r="22" fill="${shade(s.glow, -0.2)}"/>` +
      `<circle cx="64" cy="64" r="12" fill="#0b1020"/><circle cx="64" cy="64" r="6" fill="${s.glow}"/><circle cx="60" cy="59" r="3" fill="#fff" opacity=".85"/>` +
      `<path d="M64 10V18M64 110V118M10 64H18M110 64H118" stroke="${s.glow}" stroke-width="3" stroke-linecap="round"/>`
  );
}

const wrap = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128">${inner}</svg>\n`;

// ---------- per-bot specs ----------
const H = { black: '#1f1712', brown: '#5b3a24', chestnut: '#7a4224', auburn: '#9c3d1f', ginger: '#d0662c', blonde: '#e3b75a', platinum: '#efe2b8', grey: '#9ca3af', white: '#e5e7eb', blue: '#3b5bdb', pink: '#e86fa0' };
const SPECS = {
  lou: { bg: '#ffd166', skin: 's1', hair: 'bob', hairColor: H.blonde, eyes: 'wide', brows: 'raised', mouth: 'open', freckles: true, cloth: '#ef476f', clothType: 'tee', pin: '#06d6a0' },
  hamid: { bg: '#a7c4a0', skin: 's3', hair: 'receding', hairColor: H.grey, eyes: 'happy', brows: 'flat', mouth: 'smile', mustache: '#cfd2d6', wrinkles: true, cloth: '#7c5c3b', clothType: 'sweater', accent: '#a07c55', hat: 'fedora', hatColor: '#4b5563' },
  pip: { bg: '#8ee3c8', skin: 's2', hair: 'short', hairColor: H.ginger, eyes: 'wide', brows: 'raised', mouth: 'grin', freckles: true, cloth: '#4361ee', clothType: 'tee', hat: 'capback', hatColor: '#f72585' },
  zoe: { bg: '#cdb4db', skin: 's4', hair: 'ponytail', hairColor: H.black, eyes: 'wink', brows: 'arched', mouth: 'smirk', cloth: '#ffafcc', clothType: 'hoodie', accent: '#fff', earrings: '#ffd166' },
  lila: { bg: '#ff9f68', skin: 's2', hair: 'wavy', hairColor: H.auburn, eyes: 'happy', brows: 'arched', mouth: 'grin', cloth: '#2a9d8f', clothType: 'vneck', earrings: '#ffd166' },
  bruno: { bg: '#2ec27e', skin: 's4', hair: 'curly', hairColor: H.black, eyes: 'wide', brows: 'raised', mouth: 'grin', mustache: '#1f1712', cloth: '#ffd60a', clothType: 'jersey', accent: '#1d7a46' },
  kofi: { bg: '#f4a261', skin: 's5', hair: 'short', hairColor: H.black, eyes: 'normal', brows: 'raised', mouth: 'grin', cloth: '#264653', clothType: 'tee', headphones: '#e9c46a', goatee: '#1f1712' },
  nora: { bg: '#a8dadc', skin: 's1', hair: 'bun', hairColor: H.platinum, eyes: 'normal', brows: 'flat', mouth: 'calm', glasses: 'round', glassesColor: '#1d3557', cloth: '#457b9d', clothType: 'sweater', accent: '#f1faee' },
  ines: { bg: '#bde0fe', skin: 's3', hair: 'long', hairColor: H.brown, eyes: 'normal', brows: 'arched', mouth: 'smile', cloth: '#1d3557', clothType: 'shirt', accent: '#f8f9fa', earrings: '#e5e7eb' },
  arash: { bg: '#e63946', skin: 's3', hair: 'spiky', hairColor: H.black, eyes: 'normal', brows: 'angry', mouth: 'grin', stubble: '#1f1712', cloth: '#2b2d42', clothType: 'jacket', accent: '#edf2f4' },
  giorgio: { bg: '#9d6b53', skin: 's2', hair: 'slick', hairColor: H.brown, eyes: 'normal', brows: 'raised', mouth: 'smile', mustache: '#3b2416', cloth: '#1b1b1b', clothType: 'suit', accent: '#b91c1c', hat: 'tophat', hatColor: '#111827', pattern: 'squares' },
  mahsa: { bg: '#90e0ef', skin: 's2', hair: 'none', scarf: '#7b2cbf', eyes: 'wide', brows: 'raised', mouth: 'smile', glasses: 'square', glassesColor: '#111827', cloth: '#5a189a', clothType: 'tee' },
  camille: { bg: '#89c2d9', skin: 's1', hair: 'bob', hairColor: H.chestnut, eyes: 'normal', brows: 'arched', mouth: 'calm', cloth: '#f8f9fa', clothType: 'stripes', accent: '#1d4ed8', hat: 'beret', hatColor: '#b91c1c' },
  jake: { bg: '#ffbe0b', skin: 's2', hair: 'short', hairColor: H.blonde, eyes: 'wink', brows: 'raised', mouth: 'smirk', glasses: 'shades', glassesColor: '#111', cloth: '#3a86ff', clothType: 'shirt', accent: '#ffffff', hat: 'cap', hatColor: '#fb5607' },
  yuki: { bg: '#d8e2dc', skin: 's2', hair: 'side', hairColor: H.black, eyes: 'sleepy', brows: 'flat', mouth: 'calm', cloth: '#495057', clothType: 'sweater', accent: '#adb5bd' },
  kaveh: { bg: '#7b2cbf', skin: 's3', hair: 'slick', hairColor: H.black, eyes: 'wink', brows: 'angry', mouth: 'smirk', goatee: '#1f1712', cloth: '#212529', clothType: 'hoodie', accent: '#c77dff' },
  omar: { bg: '#e9c46a', skin: 's4', hair: 'short', hairColor: H.black, eyes: 'sleepy', brows: 'flat', mouth: 'calm', beard: '#1f1712', cloth: '#f1f1f1', clothType: 'robe', accent: '#bc8a5f' },
  elena: { bg: '#ff70a6', skin: 's2', hair: 'long', hairColor: H.black, eyes: 'wide', brows: 'angry', mouth: 'grin', earrings: '#ffd166', cloth: '#d00000', clothType: 'vneck' },
  rostam: { bg: '#bc4749', skin: 's3', hair: 'short', hairColor: H.black, eyes: 'normal', brows: 'angry', mouth: 'neutral', beard: '#1f1712', mustache: '#1f1712', cloth: '#386641', clothType: 'jacket', accent: '#f2e8cf', hat: 'headband', hatColor: '#f2e8cf' },
  sofia: { bg: '#52b788', skin: 's2', hair: 'bun', hairColor: H.brown, eyes: 'sleepy', brows: 'flat', mouth: 'smirk', glasses: 'square', glassesColor: '#7f1d1d', cloth: '#1b4332', clothType: 'shirt', accent: '#d8f3dc' },
  amelie: { bg: '#b8c0ff', skin: 's1', hair: 'topknot', hairColor: H.pink, eyes: 'normal', brows: 'arched', mouth: 'smile', cloth: '#3f37c9', clothType: 'jacket', accent: '#f72585', earrings: '#4cc9f0' },
  viktor: { bg: '#4361ee', skin: 's1', hair: 'spiky', hairColor: H.platinum, eyes: 'wide', brows: 'angry', mouth: 'grin', cloth: '#111827', clothType: 'hoodie', accent: '#fde047', headphones: '#fde047' },
  hugo: { bg: '#adb5bd', skin: 's1', hair: 'receding', hairColor: H.white, eyes: 'normal', brows: 'flat', mouth: 'calm', beard: '#e5e7eb', glasses: 'monocle', glassesColor: '#b08d57', cloth: '#343a40', clothType: 'suit', accent: '#6c757d', wrinkles: true },
  shirin: { bg: '#f28482', skin: 's3', hair: 'none', scarf: '#2a9d8f', eyes: 'normal', brows: 'arched', mouth: 'smile', cloth: '#264653', clothType: 'tee', earrings: '#ffd166' },
  nadia: { bg: '#ffd60a', skin: 's1', hair: 'long', hairColor: H.blonde, eyes: 'normal', brows: 'angry', mouth: 'smirk', cloth: '#0057b7', clothType: 'jacket', accent: '#ffd60a' },
  theo: { bg: '#219ebc', skin: 's2', hair: 'side', hairColor: H.chestnut, eyes: 'normal', brows: 'flat', mouth: 'calm', glasses: 'round', glassesColor: '#023047', cloth: '#023047', clothType: 'sweater', accent: '#8ecae6' },
  darius: { bg: '#d4a017', skin: 's4', hair: 'short', hairColor: H.black, eyes: 'normal', brows: 'angry', mouth: 'neutral', beard: '#1f1712', cloth: '#7f1d1d', clothType: 'suit', accent: '#fbbf24', pattern: 'squares' },
  babak: { bg: '#6d597a', skin: 's3', hair: 'receding', hairColor: H.grey, eyes: 'sleepy', brows: 'flat', mouth: 'smile', beard: '#9ca3af', glasses: 'square', glassesColor: '#1f2937', cloth: '#355070', clothType: 'jacket', accent: '#eaac8b', wrinkles: true },
  tilda: { bg: '#f9c6d0', skin: 's1', hair: 'bun', hairColor: H.white, eyes: 'happy', brows: 'flat', mouth: 'smile', glasses: 'round', glassesColor: '#9d174d', wrinkles: true, cloth: '#c9184a', clothType: 'sweater', accent: '#ffccd5' },
  nico: { bg: '#80ed99', skin: 's3', hair: 'short', hairColor: H.black, eyes: 'wide', brows: 'raised', mouth: 'grin', cloth: '#ffffff', clothType: 'jersey', accent: '#0096c7', hat: 'headband', hatColor: '#e63946' },
  farid: { bg: '#e9d8a6', skin: 's3', hair: 'receding', hairColor: H.black, eyes: 'happy', brows: 'raised', mouth: 'grin', mustache: '#1f1712', cloth: '#005f73', clothType: 'shirt', accent: '#94d2bd', hat: 'kufi', hatColor: '#ae2012' },
  maya: { bg: '#ffadad', skin: 's4', hair: 'braids', hairColor: H.black, eyes: 'wide', brows: 'raised', mouth: 'open', earrings: '#ffd166', cloth: '#ffd6a5', clothType: 'tee', pin: '#9b5de5' },
  sami: { bg: '#a2d2ff', skin: 's1', hair: 'side', hairColor: H.platinum, eyes: 'sleepy', brows: 'worried', mouth: 'calm', cloth: '#3d5a80', clothType: 'hoodie', accent: '#e0fbfc' },
  bea: { bg: '#ffc8dd', skin: 's2', hair: 'pigtails', hairColor: H.ginger, eyes: 'wink', brows: 'raised', mouth: 'smirk', freckles: true, cloth: '#7209b7', clothType: 'jacket', accent: '#f72585' },
  tomas: { bg: '#48cae4', skin: 's3', hair: 'curly', hairColor: H.grey, eyes: 'happy', brows: 'flat', mouth: 'smile', beard: '#9ca3af', cloth: '#023e8a', clothType: 'sweater', accent: '#caf0f8', hat: 'beanie', hatColor: '#1d3557' },
  aisha: { bg: '#ffb703', skin: 's6', hair: 'afro', hairColor: H.black, eyes: 'normal', brows: 'arched', mouth: 'smile', glasses: 'square', glassesColor: '#111827', earrings: '#ffd166', cloth: '#219ebc', clothType: 'shirt', accent: '#ffffff' },
  leo: { bg: '#cdb4db', skin: 's2', hair: 'wavy', hairColor: H.brown, eyes: 'sleepy', brows: 'raised', mouth: 'smirk', stubble: '#3b2416', cloth: '#283618', clothType: 'jacket', accent: '#dda15e', hat: 'beret', hatColor: '#111827' },
  parisa: { bg: '#caffbf', skin: 's2', hair: 'none', scarf: '#3a5a40', eyes: 'normal', brows: 'arched', mouth: 'calm', glasses: 'round', glassesColor: '#1f2937', cloth: '#588157', clothType: 'jacket', accent: '#dad7cd' },
  dmitri: { bg: '#d6ccc2', skin: 's1', hair: 'short', hairColor: H.brown, eyes: 'normal', brows: 'flat', mouth: 'neutral', beard: '#5b3a24', glasses: 'square', glassesColor: '#1f2937', cloth: '#6b705c', clothType: 'sweater', accent: '#a5a58d' },
  lucia: { bg: '#ff595e', skin: 's3', hair: 'wavy', hairColor: H.black, eyes: 'wide', brows: 'arched', mouth: 'grin', earrings: '#ffd166', cloth: '#ffca3a', clothType: 'vneck', pin: '#ff006e' },
  minjun: { bg: '#4cc9f0', skin: 's2', hair: 'side', hairColor: H.blue, eyes: 'normal', brows: 'raised', mouth: 'smirk', headphones: '#111827', cloth: '#14213d', clothType: 'hoodie', accent: '#fca311' },
  ingrid: { bg: '#e0e1dd', skin: 's1', hair: 'braids', hairColor: H.blonde, eyes: 'normal', brows: 'flat', mouth: 'smile', cloth: '#1b263b', clothType: 'sweater', accent: '#e0e1dd' },
  selin: { bg: '#9d4edd', skin: 's3', hair: 'long', hairColor: H.chestnut, eyes: 'wink', brows: 'arched', mouth: 'smile', earrings: '#e5e7eb', cloth: '#240046', clothType: 'vneck' },
  oskar: { bg: '#90a955', skin: 's1', hair: 'buzz', hairColor: H.blonde, eyes: 'normal', brows: 'flat', mouth: 'neutral', stubble: '#7a5a2a', glasses: 'square', glassesColor: '#111827', cloth: '#31572c', clothType: 'shirt', accent: '#ecf39e' },
  amara: { bg: '#06d6a0', skin: 's5', hair: 'bun', hairColor: H.black, eyes: 'normal', brows: 'arched', mouth: 'calm', earrings: '#ffd166', cloth: '#073b4c', clothType: 'jacket', accent: '#ffd166' },
  bogdan: { bg: '#d00000', skin: 's1', hair: 'mohawk', hairColor: H.black, eyes: 'normal', brows: 'angry', mouth: 'grin', beard: '#1f1712', cloth: '#370617', clothType: 'jacket', accent: '#ffba08' },
  isabel: { bg: '#fcbf49', skin: 's3', hair: 'bob', hairColor: H.black, eyes: 'normal', brows: 'arched', mouth: 'smirk', glasses: 'shades', glassesColor: '#111', cloth: '#003049', clothType: 'suit', accent: '#d62828' },
  navid: { bg: '#3a0ca3', skin: 's3', hair: 'side', hairColor: H.black, eyes: 'happy', brows: 'raised', mouth: 'smile', stubble: '#1f1712', glasses: 'round', glassesColor: '#d4a017', cloth: '#f72585', clothType: 'tee', hat: 'beanie', hatColor: '#4361ee' },
  grace: { bg: '#a3b18a', skin: 's1', hair: 'ponytail', hairColor: H.auburn, eyes: 'normal', brows: 'flat', mouth: 'calm', glasses: 'round', glassesColor: '#344e41', cloth: '#344e41', clothType: 'suit', accent: '#dad7cd' },
  marcus: { bg: '#577590', skin: 's5', hair: 'buzz', hairColor: H.black, eyes: 'happy', brows: 'flat', mouth: 'smile', beard: '#9ca3af', cloth: '#264653', clothType: 'jacket', accent: '#e9c46a' },
  talia: { bg: '#ef476f', skin: 's2', hair: 'curly', hairColor: H.black, eyes: 'normal', brows: 'angry', mouth: 'grin', earrings: '#e5e7eb', cloth: '#118ab2', clothType: 'jacket', accent: '#ffd166' },
  nova: { robot: true, round: true, bg: '#2e1065', metal: '#c4b5fd', glow: '#22d3ee' },
  atlas: { robot: true, bg: '#1e293b', metal: '#94a3b8', glow: '#38bdf8' },
  omega: { orb: true, bg: '#0b0f1a', glow: '#f43f5e', glow2: '#a78bfa' },
};

let total = 0;
for (const [id, spec] of Object.entries(SPECS)) {
  const svg = spec.robot ? robot(spec) : spec.orb ? orb(spec) : person(spec);
  writeFileSync(new URL(`${id}.svg`, OUT), svg);
  total += svg.length;
  if (svg.length > 6000) console.warn(`${id}.svg is ${svg.length} bytes`);
}
console.log(`wrote ${Object.keys(SPECS).length} avatars (${Math.round(total / 1024)} KB total)`);
