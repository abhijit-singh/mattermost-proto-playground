#!/usr/bin/env bash
# Runs a local Mattermost server in Docker, for agents that need to look at shipped screens.
# Only the Design Pass environment calls this (.cursor/design-pass/start.sh). The shared
# cloud-agent-start.sh does not, and its image has no Docker.
# The sample accounts and the address are also in scripts/design/server.json.
#
#   bash .cursor/scripts/mattermost-server.sh [start|status|stop]
#
# start is safe to run again: a healthy server is left alone and only missing sample
# accounts are added. No secret is stored here. An Enterprise license is read from
# MM_LICENSE when the environment sets it, and is never printed. Without one the image
# applies Mattermost Entry by itself.

set -Eeuo pipefail

log() { printf '[mattermost-server] %s\n' "$*" >&2; }

MM_URL="${MM_URL:-http://localhost:8065}"
MM_PORT="${MM_URL##*:}"
MM_IMAGE="${MATTERMOST_IMAGE:-mattermostdevelopment/mattermost-enterprise-edition}:${MATTERMOST_IMAGE_TAG:-master}"
MM_PLATFORM="${MATTERMOST_PLATFORM:-linux/amd64}"
PG_IMAGE="${POSTGRES_IMAGE:-postgres}:${POSTGRES_IMAGE_TAG:-16-alpine}"
PREPULLED_DIR="${PREPULLED_DIR:-/opt/cursor-prepulled}"

# Sample accounts on a throwaway local server. These are not secrets.
MM_ADMIN_USERNAME="${MM_ADMIN_USERNAME:-admin}"
MM_ADMIN_PASSWORD="${MM_ADMIN_PASSWORD:-Password123}"
MM_MEMBER_USERNAME="${MM_MEMBER_USERNAME:-member}"
MM_MEMBER_PASSWORD="${MM_MEMBER_PASSWORD:-Password123}"
MM_TEAM="${MM_TEAM:-design-pass}"

MM_CONTAINER=design-pass-mattermost
PG_CONTAINER=design-pass-postgres
NETWORK=design-pass-mattermost
DB_USER=mmuser
DB_PASSWORD=mostest
DB_NAME=mattermost

ping_ok() {
  local body
  body="$(curl -fsS --max-time 5 "$MM_URL/api/v4/system/ping" 2>/dev/null || true)"
  [[ "$body" == *'"status":"OK"'* ]]
}

ensure_docker() {
  if ! command -v docker >/dev/null 2>&1; then
    log "Docker is not installed in this image. Only the Design Pass image has it."
    return 1
  fi
  if ! docker info >/dev/null 2>&1; then
    if ! pgrep -x dockerd >/dev/null 2>&1; then
      sudo rm -f /var/run/docker.pid
      sudo sh -c 'nohup dockerd --host=unix:///var/run/docker.sock >/tmp/dockerd.log 2>&1 &'
    fi
    for _ in $(seq 1 60); do
      if [ -S /var/run/docker.sock ]; then
        sudo setfacl -m "u:$(id -un):rw" /var/run/docker.sock 2>/dev/null ||
          sudo chmod a+rw /var/run/docker.sock 2>/dev/null || true
      fi
      docker info >/dev/null 2>&1 && break
      sleep 1
    done
  fi
  if ! docker info >/dev/null 2>&1; then
    log "Docker did not become ready within 60 seconds. See /tmp/dockerd.log."
    return 1
  fi
}

docker_login() {
  if [ -n "${DOCKERHUB_USERNAME:-}" ] && [ -n "${DOCKERHUB_TOKEN:-}" ]; then
    printf '%s' "$DOCKERHUB_TOKEN" |
      docker login -u "$DOCKERHUB_USERNAME" --password-stdin >/tmp/docker-login.log 2>&1 ||
      log "Docker Hub login failed. See /tmp/docker-login.log. Pulls are anonymous."
  fi
}

# ensure_image <image> <archive the Design Pass image carries> [platform]
ensure_image() {
  local image="$1" archive="$2" platform="${3:-}"
  if docker image inspect "$image" >/dev/null 2>&1; then
    return 0
  fi
  if [ -f "$archive" ] && docker load -q -i "$archive" >/dev/null; then
    return 0
  fi
  log "Pulling $image"
  docker pull -q ${platform:+--platform "$platform"} "$image" >/dev/null
}

running() {
  [ "$(docker inspect -f '{{.State.Running}}' "$1" 2>/dev/null)" = "true" ]
}

start_postgres() {
  if running "$PG_CONTAINER"; then
    return 0
  fi
  docker rm -f "$PG_CONTAINER" >/dev/null 2>&1 || true
  docker run -d --name "$PG_CONTAINER" --network "$NETWORK" \
    -e POSTGRES_USER="$DB_USER" -e POSTGRES_PASSWORD="$DB_PASSWORD" -e POSTGRES_DB="$DB_NAME" \
    --health-cmd='pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
    --health-interval=3s --health-timeout=5s --health-retries=40 \
    "$PG_IMAGE" >/dev/null
  for _ in $(seq 1 60); do
    [ "$(docker inspect -f '{{.State.Health.Status}}' "$PG_CONTAINER" 2>/dev/null)" = "healthy" ] && return 0
    sleep 2
  done
  log "Postgres did not become healthy. See: docker logs $PG_CONTAINER"
  return 1
}

licensed() {
  local body
  body="$(curl -fsS --max-time 5 "$MM_URL/api/v4/license/client?format=old" 2>/dev/null || true)"
  [[ "$body" == *'"IsLicensed":"true"'* ]]
}

# start_mattermost <use MM_LICENSE: yes|no> <MM_SERVICEENVIRONMENT, or empty for the image's own>
start_mattermost() {
  local use_license="$1" service_env="$2"
  docker rm -f "$MM_CONTAINER" >/dev/null 2>&1 || true
  # A bare "-e NAME" hands the value over from this shell, so it is never on a command line.
  local passthrough=()
  if [ "$use_license" = yes ]; then
    passthrough+=(-e MM_LICENSE)
  fi
  if [ -n "$service_env" ]; then
    passthrough+=(-e "MM_SERVICEENVIRONMENT=$service_env")
  fi
  local flag
  for flag in $(compgen -e | grep '^MM_FEATUREFLAGS_' || true); do
    passthrough+=(-e "$flag")
  done
  docker run -d --name "$MM_CONTAINER" --platform "$MM_PLATFORM" --network "$NETWORK" \
    -p "$MM_PORT:8065" \
    -e MM_SQLSETTINGS_DRIVERNAME=postgres \
    -e "MM_SQLSETTINGS_DATASOURCE=postgres://$DB_USER:$DB_PASSWORD@$PG_CONTAINER:5432/$DB_NAME?sslmode=disable&connect_timeout=10" \
    -e "MM_SERVICESETTINGS_SITEURL=$MM_URL" \
    -e MM_SERVICESETTINGS_ENABLELOCALMODE=true \
    -e MM_SERVICESETTINGS_ENABLEONBOARDINGFLOW=false \
    -e MM_SERVICESETTINGS_ENABLETUTORIAL=false \
    -e MM_EMAILSETTINGS_ENABLEPREVIEWMODEBANNER=false \
    -e MM_ANNOUNCEMENTSETTINGS_ADMINNOTICESENABLED=false \
    -e MM_ANNOUNCEMENTSETTINGS_USERNOTICESENABLED=false \
    -e MM_LOGSETTINGS_ENABLEDIAGNOSTICS=false \
    "${passthrough[@]}" \
    "$MM_IMAGE" >/dev/null
}

wait_for_server() {
  for _ in $(seq 1 120); do
    ping_ok && return 0
    if ! running "$MM_CONTAINER"; then
      break
    fi
    sleep 2
  done
  log "Mattermost did not answer at $MM_URL. See: docker logs $MM_CONTAINER"
  return 1
}

mmctl() { docker exec "$MM_CONTAINER" mmctl --local "$@"; }

ensure_user() {
  local username="$1" password="$2"
  shift 2
  local found
  found="$(mmctl user search "$username" 2>/dev/null || true)"
  if [[ "$found" == *"username: $username"* ]]; then
    return 0
  fi
  mmctl user create --email "$username@example.com" --username "$username" \
    --password "$password" --email-verified "$@" >/dev/null
}

seed() {
  ensure_user "$MM_ADMIN_USERNAME" "$MM_ADMIN_PASSWORD" --system-admin
  ensure_user "$MM_MEMBER_USERNAME" "$MM_MEMBER_PASSWORD"
  local teams
  teams="$(mmctl team list 2>/dev/null || true)"
  if ! grep -qx "$MM_TEAM" <<<"$teams"; then
    mmctl team create --name "$MM_TEAM" --display-name "Design Pass" >/dev/null
  fi
  mmctl team users add "$MM_TEAM" "$MM_ADMIN_USERNAME" "$MM_MEMBER_USERNAME" >/dev/null 2>&1 || true
}

license_name() {
  local sku
  sku="$(curl -fsS --max-time 5 "$MM_URL/api/v4/license/client?format=old" 2>/dev/null |
    grep -o '"SkuShortName":"[^"]*"' | cut -d'"' -f4 || true)"
  case "$sku" in
    "") echo "none" ;;
    entry) echo "Mattermost Entry, which the image applies when no license is given" ;;
    *) echo "$sku, from MM_LICENSE" ;;
  esac
}

report() {
  local version
  version="$(curl -fsS --max-time 5 "$MM_URL/api/v4/config/client?format=old" 2>/dev/null |
    grep -o '"Version":"[^"]*"' | cut -d'"' -f4 || true)"
  log "Mattermost ${version:-(version unknown)} is running at $MM_URL (image $MM_IMAGE)"
  log "License: $(license_name)"
  log "System admin: $MM_ADMIN_USERNAME / $MM_ADMIN_PASSWORD"
  log "Member: $MM_MEMBER_USERNAME / $MM_MEMBER_PASSWORD"
  log "Team: $MM_TEAM"
}

start() {
  if ping_ok && running "$MM_CONTAINER"; then
    seed
    report
    return 0
  fi
  ensure_docker
  docker_login
  ensure_image "$PG_IMAGE" "$PREPULLED_DIR/postgres.tar"
  ensure_image "$MM_IMAGE" "$PREPULLED_DIR/mattermost-enterprise-edition.tar" "$MM_PLATFORM"
  docker network inspect "$NETWORK" >/dev/null 2>&1 || docker network create "$NETWORK" >/dev/null
  start_postgres
  if [ -z "${MM_LICENSE:-}" ]; then
    log "MM_LICENSE is not set. The server runs on Mattermost Entry."
    start_mattermost no "${MM_SERVICEENVIRONMENT:-}"
    wait_for_server
  else
    # A server that rejects MM_LICENSE runs unlicensed, which is less than Entry. A license
    # signed with the test key needs MM_SERVICEENVIRONMENT=test and a production one needs
    # the image's own, so try the one the environment names, then the other, then no license.
    local attempts=("${MM_SERVICEENVIRONMENT:-test}")
    if [ -z "${MM_SERVICEENVIRONMENT:-}" ]; then
      attempts+=("")
    fi
    local service_env applied=no
    for service_env in "${attempts[@]}"; do
      start_mattermost yes "$service_env"
      wait_for_server
      if licensed; then
        applied=yes
        log "The license in MM_LICENSE is applied${service_env:+ (MM_SERVICEENVIRONMENT=$service_env)}."
        break
      fi
    done
    if [ "$applied" = no ]; then
      log "The server rejected the license in MM_LICENSE. Running on Mattermost Entry instead."
      start_mattermost no "${MM_SERVICEENVIRONMENT:-}"
      wait_for_server
    fi
  fi
  seed
  report
}

case "${1:-start}" in
  start)
    # One start at a time: the start hook and design:shipped may both call this.
    exec 9>/tmp/mattermost-server.lock
    flock 9
    start
    ;;
  status)
    if ping_ok; then
      report
    else
      log "Nothing answers at $MM_URL. Run: bash .cursor/scripts/mattermost-server.sh"
      exit 1
    fi
    ;;
  stop)
    docker rm -f "$MM_CONTAINER" "$PG_CONTAINER" >/dev/null 2>&1 || true
    log "Stopped. The server's data is gone; the next start is a fresh server."
    ;;
  *)
    log "usage: bash .cursor/scripts/mattermost-server.sh [start|status|stop]"
    exit 2
    ;;
esac
