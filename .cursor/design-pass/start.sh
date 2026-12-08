#!/usr/bin/env bash
# Design Pass start. The shared playground start still runs first for inotify and tool checks,
# and it is not changed: what only Design Pass needs is started here.
# This environment's rules replace the shared cloud instructions for this run only.

set -Eeuo pipefail

log() { printf '[design-pass-start] %s\n' "$*" >&2; }

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$repo_root"

if [ -f scripts/design/prove.mjs ]; then
  node scripts/design/prove.mjs
fi

bash .cursor/scripts/cloud-agent-start.sh

# The Mattermost server for shipped screens. Only this environment starts it. It comes up
# in the background, and a failure never fails the start: design:shipped starts it again.
if command -v docker >/dev/null 2>&1; then
  nohup bash .cursor/scripts/mattermost-server.sh >/tmp/mattermost-server.log 2>&1 &
  log "Mattermost server is starting at http://localhost:8065. Log: /tmp/mattermost-server.log"
else
  log "Gaps: Docker is missing, so no Mattermost server. Rebuild the image from .cursor/design-pass/Dockerfile."
fi

if [ -f .cursor/design-pass/cursor.md ]; then
  cp .cursor/design-pass/cursor.md .cursor/AGENTS.md
  log "Materialized Design Pass instructions at .cursor/AGENTS.md"
fi

parent="$(dirname "$repo_root")"
for name in mattermost internal-product-knowledge; do
  if [ -d "$parent/$name/.git" ] || [ -f "$parent/$name/.git" ]; then
    log "$name research clone present. Push URL was not rewritten."
  else
    log "Gaps: $name research clone is missing."
  fi
done

log "Start complete"
