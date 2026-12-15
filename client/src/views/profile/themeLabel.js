// Readable, localized name for a Lichess puzzle theme key ("backRankMate" -> "Back-rank mate").
import { themeText } from '../../puzzles/strings.js';

export function themeLabel(key, lang) {
  return themeText(key, lang)[0];
}
