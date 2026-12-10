#!/usr/bin/env bash
# Design Pass start. The shared playground start still runs first for inotify and tool checks.
# This environment's rules replace the shared cloud instructions for this run only.

set -Eeuo pipefail

log() { printf '[design-pass-start] %s\n' "$*" >&2; }

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$repo_root"

if [ -f scripts/design/prove.mjs ]; then
  node scripts/design/prove.mjs
fi

bash .cursor/scripts/cloud-agent-start.sh

if [ -f .cursor/design-pass/cursor.md ]; then
  cp .cursor/design-pass/cursor.md .cursor/AGENTS.md
  log "Materialized Design Pass instructions at .cursor/AGENTS.md"
fi

# Docker-in-Docker for the local Mattermost server (see "Mattermost server" in cursor.md here).
# Non-fatal: a Docker failure logs a Gaps note, and the run continues without a server.
start_docker() {
  command -v dockerd >/dev/null 2>&1 || { log "Gaps: dockerd is not installed. No Mattermost server."; return 0; }

  # Ubuntu 24.04 blocks the unprivileged user namespaces fuse-overlayfs needs.
  if [ -f /proc/sys/kernel/apparmor_restrict_unprivileged_userns ]; then
    sudo sysctl -q -w kernel.apparmor_restrict_unprivileged_userns=0 >/dev/null 2>&1 || true
  fi

  if ! docker info >/dev/null 2>&1 && ! pgrep -x dockerd >/dev/null 2>&1; then
    sudo rm -f /var/run/docker.pid || true
    sudo sh -c 'nohup dockerd --host=unix:///var/run/docker.sock >/tmp/dockerd.log 2>&1 &' || true
  fi

  local ready=0
  for _ in $(seq 1 60); do
    if [ -S /var/run/docker.sock ]; then
      sudo chgrp docker /var/run/docker.sock 2>/dev/null || true
      sudo chmod g+rw /var/run/docker.sock 2>/dev/null || true
      sudo setfacl -m "u:$(id -un):rw" /var/run/docker.sock 2>/dev/null || true
    fi
    if docker info >/dev/null 2>&1; then
      ready=1
      break
    fi
    sleep 1
  done
  if [ "$ready" != 1 ]; then
    log "Gaps: Docker did not become ready in 60s. No Mattermost server. See /tmp/dockerd.log"
    return 0
  fi

  if [ -n "${DOCKERHUB_USERNAME:-}" ] && [ -n "${DOCKERHUB_TOKEN:-}" ]; then
    if printf '%s' "$DOCKERHUB_TOKEN" | docker login -u "$DOCKERHUB_USERNAME" --password-stdin >/tmp/docker-login.log 2>&1; then
      log "Docker Hub login succeeded"
    else
      log "Docker Hub login failed; see /tmp/docker-login.log"
    fi
  fi

  if [ "${CLOUD_AGENT_SKIP_IMAGE_LOAD:-}" != 1 ]; then
    load_image "${MATTERMOST_IMAGE:-mattermostdevelopment/mattermost-enterprise-edition}:${MATTERMOST_IMAGE_TAG:-master}" \
      /opt/cursor-prepulled/mattermost-enterprise-edition.tar
    load_image "${POSTGRES_IMAGE:-postgres}:${POSTGRES_IMAGE_TAG:-16-alpine}" /opt/cursor-prepulled/postgres.tar
  fi
  log "Docker ready"
}

load_image() {
  local ref="$1" archive="$2"
  docker image inspect "$ref" >/dev/null 2>&1 && return 0
  if [ -f "$archive" ]; then
    docker load -i "$archive" >/dev/null && log "Loaded $ref" && return 0
  fi
  log "No preloaded archive for $ref; pulling"
  docker pull -q "$ref" >/dev/null || log "Gaps: could not pull $ref"
}

start_docker

parent="$(dirname "$repo_root")"
for name in mattermost internal-product-knowledge; do
  if [ -d "$parent/$name/.git" ] || [ -f "$parent/$name/.git" ]; then
    log "$name research clone present. Push URL was not rewritten."
  else
    log "Gaps: $name research clone is missing."
  fi
done

log "Start complete"
