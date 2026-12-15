#!/usr/bin/env bash
# ChessMentor auto-deploy. Cron runs it every minute on the VPS:
#   * * * * * $HOME/chessmentor/repo/deploy/deploy.sh >> $HOME/chessmentor/deploy-cron.err 2>&1
# It does nothing unless GitHub's main has a new commit; then it backs up the
# database, rebuilds the image and restarts the container.
#   deploy.sh          deploy if main changed
#   deploy.sh --force  deploy now
#
# Everything is inside main(): this script git-pulls ITSELF, and bash reads
# scripts lazily, so the whole body must be parsed before the pull rewrites it.
set -euo pipefail

main() {
  local home="$HOME/chessmentor"
  exec 9>/tmp/chessmentor-deploy.lock
  flock -n 9 || exit 0
  cd "$home/repo"

  git fetch -q origin main
  if [ "${1:-}" != "--force" ] && [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ]; then
    exit 0
  fi

  echo "$(date -u +%FT%TZ) deploying $(git rev-parse --short origin/main)" >> "$home/deploy.log"

  # Consistent snapshot first (VACUUM INTO, safe with WAL), keep the last 20.
  mkdir -p "$home/backups"
  docker exec chessmentor node --disable-warning=ExperimentalWarning -e '
    const { DatabaseSync } = require("node:sqlite");
    const s = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
    new DatabaseSync("/app/data/chessmentor.db").exec(`VACUUM INTO '"'"'/app/data/backups/deploy-${s}.sqlite'"'"'`);
  ' 2>/dev/null || true
  { ls -1t "$home"/backups/deploy-*.sqlite 2>/dev/null || true; } | tail -n +21 | xargs -r rm -f

  git reset -q --hard origin/main
  docker compose -f deploy/docker-compose.yml -p chessmentor up -d --build >> "$home/deploy.log" 2>&1

  local i
  for i in $(seq 1 40); do
    if docker exec chessmentor wget -qO- http://127.0.0.1:3001/api/health >/dev/null 2>&1; then
      echo "$(date -u +%FT%TZ) healthy $(git rev-parse --short HEAD)" >> "$home/deploy.log"
      docker image prune -f >/dev/null 2>&1 || true
      return 0
    fi
    sleep 2
  done
  echo "$(date -u +%FT%TZ) NOT healthy after 80s: docker logs chessmentor --tail 50" >> "$home/deploy.log"
  return 1
}

main "$@"
