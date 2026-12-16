// Text that mixes Persian with chess notation and English words (the
// professor's explanations). Two things make it read correctly:
//  - the direction comes from the script most of the text is written in, not
//    from its first letter (a Persian sentence that starts with "Nb8" is still
//    right-to-left);
//  - each run of Latin text (moves such as "15...Nb8", lines such as
//    "h6 h4 Qd7 Bc5", squares, English words) is isolated as one left-to-right
//    unit, so its pieces keep their order inside the Persian sentence.
import { createElement } from 'react';

const RTL_CHARS = /[֐-ࣿיִ-﷿ﹰ-﻿]/g;
const LTR_CHARS = /[A-Za-zÀ-ɏ]/g;

/** 'rtl' when right-to-left letters outnumber Latin ones, else 'ltr'. */
export function dirOf(text) {
  const s = String(text || '');
  const r = (s.match(RTL_CHARS) || []).length;
  const l = (s.match(LTR_CHARS) || []).length;
  return r > l ? 'rtl' : 'ltr';
}

// One Latin token: starts with a Latin letter or digit, may hold move symbols.
const TOKEN = String.raw`[A-Za-z0-9À-ɏ][A-Za-z0-9À-ɏ+#=!?.…\-–×/:']*`;
const RUN = new RegExp(`${TOKEN}(?:[ \\u00A0]+${TOKEN})*`, 'g');

/** Inline pieces of an RTL text with Latin runs isolated. */
function isolateLatin(text, keyBase) {
  const out = [];
  let last = 0;
  let k = 0;
  for (const m of text.matchAll(RUN)) {
    let run = m[0];
    // Sentence punctuation after the last word belongs to the Persian sentence.
    const trail = run.match(/[.,;:]+$/);
    if (trail && !/\d\.{3}$/.test(run)) run = run.slice(0, -trail[0].length);
    if (!/[A-Za-zÀ-ɏ]/.test(run)) continue; // plain numbers flow fine
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push(
      <bdi key={`${keyBase}-${k++}`} dir="ltr">
        {run}
      </bdi>
    );
    last = m.index + run.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** The text's content, ready to place inside an element with dir={dirOf(text)}. */
export function BidiContent({ text }) {
  const s = String(text ?? '');
  if (dirOf(s) !== 'rtl') return s;
  return isolateLatin(s, 'b');
}

/**
 * A block of AI text. `as` is the element (p, div, span), extra children (a
 * typing cursor, a label) follow the text.
 */
export default function AiText({ as = 'p', text, className = '', children, ...rest }) {
  return createElement(
    as,
    { ...rest, dir: dirOf(text), className: `ai-text ${className}` },
    <BidiContent key="t" text={text} />,
    children
  );
}
