# Famous games: source

`classics.json.gz` is built by `scripts/build-classics.mjs` from the player
archives published at https://www.pgnmentor.com/files.html (Players section:
Fischer, Kasparov, Carlsen, Tal, Capablanca, Morphy, Anand, Karpov, Alekhine,
Botvinnik, Polgar J., Spassky), downloaded December 2026.

Only the game scores (moves) and a few headers (players, event, site, year,
round, result, ECO, ratings) are kept. Game scores are facts; no annotations,
comments or other text from the archives are included. The titles and the short
"why it's famous" notes were written for ChessMentor.

The selection (`scripts/classics-list.mjs`) is a list of hand-picked famous
games plus, for each player, decisive wins from World Championship and
Candidates matches and wins over world-class rivals in classical events.
Every game is replayed with chess.js and its result checked.

Rebuild:

    node scripts/build-classics.mjs <folder with the unzipped .pgn files>
