// Coach text -> what the voice says: markdown and emoji removed, chess
// notation spoken as words ("Nxe5+" -> "knight takes e5, check").
const MAX_CHARS = 1500;

const PIECE = { K: 'king', Q: 'queen', R: 'rook', B: 'bishop', N: 'knight' };

/** One SAN move in words: "Nbxd7+" -> "knight b takes d7, check". */
export function sanWords(san) {
  const m = san.match(/^(O-O(?:-O)?|0-0(?:-0)?)([+#])?$/);
  if (m) return (m[1].length > 3 ? 'castles queenside' : 'castles') + (m[2] === '#' ? ', checkmate' : m[2] ? ', check' : '');
  const p = san.match(/^([KQRBN])?([a-h])?([1-8])?(x)?([a-h][1-8])(?:=?([QRBN]))?([+#])?$/);
  if (!p) return san;
  const [, piece, file, rank, x, to, promo, chk] = p;
  let w = piece ? PIECE[piece] : '';
  const from = (file || '') + (rank || '');
  if (piece && from) w += ` ${from}`;
  if (!piece && x) w = file || '';
  if (x) w += ' takes';
  w = `${w} ${to}`.trim();
  if (promo) w += `, promoting to a ${PIECE[promo]}`;
  if (chk === '#') w += ', checkmate';
  else if (chk === '+') w += ', check';
  return w;
}

/** Coach text -> what the voice should say. */
export function speakable(text) {
  let s = String(text || '')
    .replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s*#+\s*(.+?)\s*$/gm, '$1.') // markdown headings (a "#" after a move is mate)
    .replace(/[*_`>~]+/g, '')
    .replace(/\[(.*?)\]\((.*?)\)/g, '$1')
    .replace(/\p{Extended_Pictographic}\uFE0F?/gu, '')
    // "castling O-O" -> "castling" / "castling queenside"
    .replace(/\b(castl\w*)\s*\(?(O-O-O|0-0-0)\)?/gi, '$1 queenside')
    .replace(/\b(castl\w*)\s*\(?(O-O|0-0)\)?/gi, '$1')
    // move numbers: "12. Nf3" / "12... Nc6"
    .replace(/\b\d+\s*(?:\.{3}|…|\.)\s*(?=[KQRBNOa-h0])/g, '')
    // evaluations: "+1.2" / "-0.5" / "(+3)"
    .replace(/(^|[\s(])\+(\d+(?:\.\d+)?)/g, '$1plus $2')
    .replace(/(^|[\s(])[-−](\d+(?:\.\d+)?)(?=\b)/g, '$1minus $2');
  // SAN moves (a bare square like "e4" already reads well). Each move becomes
  // ⟦words⟧ so that moves in a row can be separated by a short pause.
  s = s.replace(
    /(?<![\w-])(O-O-O|O-O|0-0-0|0-0|[KQRBN][a-h]?[1-8]?x?[a-h][1-8](?:=?[QRBN])?[+#]?|[a-h]x[a-h][1-8](?:=?[QRBN])?[+#]?|[a-h][18]=[QRBN][+#]?|[a-h][1-8][+#])(?![\w-])/g,
    (mv) => `⟦${sanWords(mv)}⟧`
  );
  // Bare pawn moves next to other moves are part of the same line.
  for (let i = 0; i < 3; i++) {
    s = s.replace(/(?<![\w-⟦])([a-h][1-8])(?=\s+⟦)/g, '⟦$1⟧').replace(/⟧\s+([a-h][1-8])(?![\w-⟧])/g, '⟧ ⟦$1⟧');
  }
  s = s
    .replace(/⟧\s+⟦/g, ', ')
    .replace(/[⟦⟧]/g, '')
    .replace(/,\s*([.!?;:,])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
  if (s.length > MAX_CHARS) s = s.slice(0, s.lastIndexOf('.', MAX_CHARS) + 1 || MAX_CHARS);
  return s;
}

/**
 * Split text into pieces the voice makes one after another. The first piece
 * is kept short (a clause), so speech starts quickly; the device then makes
 * the rest faster than it plays.
 */
export function chunks(text, max = 220, firstMax = 80) {
  const sentences = text.match(/[^.!?;]+[.!?;]*\s*/g) || [text];
  const out = [];
  let cur = '';
  for (const p of sentences) {
    const limit = out.length ? max : firstMax;
    if ((cur + p).length > limit && cur) {
      out.push(cur.trim());
      cur = '';
    }
    cur += p;
  }
  if (cur.trim()) out.push(cur.trim());
  // A long first sentence: start at its first comma.
  if (out[0] && out[0].length > firstMax) {
    const at = out[0].indexOf(', ', 25);
    if (at > 0 && at < firstMax + 40) out.splice(0, 1, out[0].slice(0, at + 1), out[0].slice(at + 2));
  }
  return out;
}
