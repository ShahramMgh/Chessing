# ChessMentor production image: builds the React client, then runs the Express
# server, which serves the built client and the API on port 3001.
# Node 22 is required for the built-in node:sqlite module.

# --- 1. Build the client ---
FROM node:22-alpine AS client
WORKDIR /app/client
COPY client/package.json client/package-lock.json ./
# postinstall copies the Stockfish WASM build into public/ with this script.
COPY scripts/copy-stockfish.js /app/scripts/copy-stockfish.js
RUN npm ci
COPY client/ ./
RUN npm run build

# --- 2. Server ---
FROM node:22-alpine
WORKDIR /app/server
COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev
COPY server/ ./
# The server reuses the client's opening book (pure JS) to name openings.
COPY client/src/analysis/openings.js /app/client/src/analysis/openings.js
# ...and the bot roster (pure data) to show bot opponents in profiles.
COPY client/src/bots/roster.js /app/client/src/bots/roster.js
COPY --from=client /app/client/dist /app/client/dist

# SQLite database lives in /app/data, mounted as a volume so it survives rebuilds.
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node
ENV NODE_ENV=production PORT=3001 DB_PATH=/app/data/chessmentor.db
EXPOSE 3001
HEALTHCHECK --interval=30s --timeout=5s CMD wget -qO- http://127.0.0.1:3001/api/health >/dev/null || exit 1
CMD ["node", "--disable-warning=ExperimentalWarning", "index.js"]
