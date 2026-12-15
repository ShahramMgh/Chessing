// Elo rating updates.
// K-factor follows FIDE practice: 40 while a player is new (< 30 games),
// 20 below 2400, 10 at 2400+. Ratings are kept as integers, floor 100.

export const START_RATING = 1200;

export function kFactor(rating, gamesPlayed) {
  if (gamesPlayed < 30) return 40;
  if (rating < 2400) return 20;
  return 10;
}

/** Expected score of A against B (0..1). */
export function expectedScore(ratingA, ratingB) {
  return 1 / (1 + 10 ** ((ratingB - ratingA) / 400));
}

/**
 * New ratings after a game.
 * @param {{rating:number, games:number}} white
 * @param {{rating:number, games:number}} black
 * @param {number} whiteScore 1 = white won, 0.5 = draw, 0 = black won
 */
export function rate(white, black, whiteScore) {
  const ew = expectedScore(white.rating, black.rating);
  const nw = white.rating + kFactor(white.rating, white.games) * (whiteScore - ew);
  const nb = black.rating + kFactor(black.rating, black.games) * (1 - whiteScore - (1 - ew));
  return { white: Math.max(100, Math.round(nw)), black: Math.max(100, Math.round(nb)) };
}
