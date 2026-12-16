// How each move grade looks on the boards and in the lists: symbol, colour and
// name (en/fr/fa). Grades come from gradeMove() in moveQuality.js.
import { useI18n } from '../lib/useI18n.js';

export const GRADE_STYLE = {
  brilliant: { symbol: '!!', color: '#14b8a6' },
  great: { symbol: '!', color: '#3b82f6' },
  best: { symbol: '★', color: '#16a34a' },
  excellent: { symbol: '👍', color: '#22c55e' },
  good: { symbol: '✓', color: '#65a30d' },
  book: { symbol: '📖', color: '#a8865c' },
  inaccuracy: { symbol: '?!', color: '#ca8a04' },
  mistake: { symbol: '?', color: '#ea580c' },
  miss: { symbol: '✗', color: '#e11d48' },
  blunder: { symbol: '??', color: '#dc2626' },
};

const NAMES = {
  en: { brilliant: 'Brilliant', great: 'Great move', best: 'Best', excellent: 'Excellent', good: 'Good', book: 'Book', inaccuracy: 'Inaccuracy', mistake: 'Mistake', miss: 'Miss', blunder: 'Blunder' },
  fr: { brilliant: 'Brillant', great: 'Très fort', best: 'Meilleur', excellent: 'Excellent', good: 'Bon', book: 'Théorie', inaccuracy: 'Imprécision', mistake: 'Erreur', miss: 'Occasion manquée', blunder: 'Gaffe' },
  fa: { brilliant: 'درخشان', great: 'حرکت عالی', best: 'بهترین', excellent: 'بسیار خوب', good: 'خوب', book: 'تئوری', inaccuracy: 'بی‌دقتی', mistake: 'اشتباه', miss: 'فرصت ازدست‌رفته', blunder: 'خطای بزرگ' },
};

const HINTS = {
  en: {
    brilliant: 'A real sacrifice that works.',
    great: 'The only good move: every other move was much worse.',
    best: 'The engine’s first choice.',
    excellent: 'Almost as good as the best move.',
    good: 'A solid move, a little below the best.',
    book: 'Known opening theory.',
    inaccuracy: 'A small slip.',
    mistake: 'Gives away a good part of the advantage.',
    miss: 'The opponent had just made an error, and this move let the chance go.',
    blunder: 'A big error that changes the game.',
  },
  fr: {
    brilliant: 'Un vrai sacrifice qui fonctionne.',
    great: 'Le seul bon coup : tous les autres étaient bien pires.',
    best: 'Le premier choix du moteur.',
    excellent: 'Presque aussi bon que le meilleur coup.',
    good: 'Un coup solide, un peu en dessous du meilleur.',
    book: 'Théorie d’ouverture connue.',
    inaccuracy: 'Un petit écart.',
    mistake: 'Laisse filer une bonne part de l’avantage.',
    miss: 'L’adversaire venait de se tromper, et ce coup laisse passer l’occasion.',
    blunder: 'Une grosse erreur qui change la partie.',
  },
  fa: {
    brilliant: 'یک قربانی واقعی که جواب می‌دهد.',
    great: 'تنها حرکت خوب: همه‌ی حرکت‌های دیگر خیلی بدتر بودند.',
    best: 'انتخاب اول موتور.',
    excellent: 'تقریباً به خوبیِ بهترین حرکت.',
    good: 'حرکتی محکم، کمی پایین‌تر از بهترین.',
    book: 'تئوری شناخته‌شده‌ی گشایش.',
    inaccuracy: 'یک لغزش کوچک.',
    mistake: 'بخش خوبی از برتری را از دست می‌دهد.',
    miss: 'حریف همین الان اشتباه کرده بود و این حرکت فرصت را از دست داد.',
    blunder: 'خطایی بزرگ که بازی را عوض می‌کند.',
  },
};

/** Grade of a move object, falling back to its base quality (older saved analyses). */
export function gradeOfMove(m) {
  if (!m) return null;
  if (m.grade) return m.grade;
  if (m.quality === 'good') return m.isBest ? 'best' : 'good';
  return m.quality || null;
}

export function useGrades() {
  const { lang } = useI18n();
  const names = NAMES[lang] || NAMES.en;
  const hints = HINTS[lang] || HINTS.en;
  return { name: (g) => names[g] || g, hint: (g) => hints[g] || '' };
}
