#!/usr/bin/env bash
# Cursor Cloud Agent start hook. Keep it fast: the dev server is started on demand
# (see .cursor/cursor.md), not here.

set -Eeuo pipefail

log() { printf '[cloud-agent-start] %s\n' "$*" >&2; }

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$repo_root"

# Design Pass checkouts fetch and fast-forward a clean branch that is behind
# origin/<branch>. They refuse only when the checkout is dirty or diverged.
# Playground main has no prove script.
if [ -f scripts/design/prove.mjs ]; then
  node scripts/design/prove.mjs
fi

# Cloud-only instructions; .cursor/AGENTS.md is gitignored so local IDE runs never see it.
if [ -f .cursor/cursor.md ]; then
  cp .cursor/cursor.md .cursor/AGENTS.md
  log "Materialized Cloud Agent instructions at .cursor/AGENTS.md"
fi

# Raising inotify limits needs a writable /proc/sys; some sandboxes refuse, which is non-fatal.
if [ -f /etc/sysctl.d/60-proto-playground-inotify.conf ]; then
  sudo sysctl -q -p /etc/sysctl.d/60-proto-playground-inotify.conf >/dev/null 2>&1 ||
    log "Could not raise inotify limits; watchers may hit ENOSPC (see .cursor/cursor.md)"
fi

# Docker-in-Docker for the local Mattermost server (see "Start Mattermost" in .cursor/cursor.md).
# Non-fatal: prototype work does not need Docker, so a Docker failure only logs a warning.
start_docker() {
  command -v dockerd >/dev/null 2>&1 || { log "dockerd not installed; skipping Docker"; return 0; }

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
    log "WARNING: Docker did not become ready in 60s; Mattermost cannot start. See /tmp/dockerd.log"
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
  docker pull -q "$ref" >/dev/null || log "WARNING: could not pull $ref"
}

start_docker

compass_dir="$(dirname "$repo_root")/compass-design"
if [ -d "$compass_dir/packages/compass-proto" ]; then
  log "compass-design at $compass_dir ($(git -C "$compass_dir" rev-parse --short HEAD 2>/dev/null || echo 'not a git checkout'))"
else
  log "WARNING: $compass_dir is missing; run: bash .cursor/scripts/cloud-agent-install.sh"
fi

log "inotify max_user_watches=$(cat /proc/sys/fs/inotify/max_user_watches 2>/dev/null || echo unknown)"
log "Start complete"
