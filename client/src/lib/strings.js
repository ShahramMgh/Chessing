// Per-feature translations: each feature keeps its own { en, fr, fa } dictionary
// next to its code instead of growing lib/i18n.js. Missing keys fall back to English.
import { useI18n } from './useI18n.js';

export function pick(dict, lang) {
  return lang === 'en' ? dict.en : { ...dict.en, ...(dict[lang] || {}) };
}

export function useStrings(dict) {
  const { lang } = useI18n();
  return pick(dict, lang);
}

/** "Hello {name}" + { name: 'Ana' } -> "Hello Ana". */
export const fmt = (s, vars = {}) => String(s).replace(/\{(\w+)\}/g, (_, k) => (k in vars ? vars[k] : `{${k}}`));
