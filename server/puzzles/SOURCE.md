# Puzzles

`puzzles.json.gz` is a curated subset (~14k) of the Lichess puzzle database
(database.lichess.org, released under CC0 / public domain): rating deviation <= 85,
popularity >= 88, at least 800 plays, about 650 puzzles per 100-point rating band
from 400 to 2999. Fields: id, fen (position before the opponent's first move),
moves (UCI; the first is the opponent's move, then the solver's line), rating, themes.
Every line was replayed with chess.js and checked to be legal.
