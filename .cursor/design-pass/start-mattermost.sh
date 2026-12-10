#!/usr/bin/env bash
# Start Postgres and Mattermost for a Design Pass baseline capture.
# .cursor/design-pass/start.sh has already started dockerd. This script loads
# the prepulled images and starts the containers. A run that does not need
# shipped screens does not run this script.

set -Eeuo pipefail

log() { printf '[start-mattermost] %s\n' "$*" >&2; }

repo_root="$(git rev-parse --show-toplevel 2>/dev/null || pwd)"
cd "$repo_root"

if ! docker info >/dev/null 2>&1; then
  log "Gaps: Docker is not running. No Mattermost server."
  tail -n 40 /tmp/dockerd.log >&2 || true
  exit 1
fi

load_image() {
  local ref="$1" archive="$2"
  if docker image inspect "$ref" >/dev/null 2>&1; then
    return 0
  fi
  if [ -f "$archive" ]; then
    docker load -i "$archive" >/dev/null || log "Gaps: could not load $archive"
    if docker image inspect "$ref" >/dev/null 2>&1; then
      log "Loaded $ref"
      return 0
    fi
  fi
  log "Pulling $ref"
  docker pull -q "$ref" >/dev/null || true
  if ! docker image inspect "$ref" >/dev/null 2>&1; then
    log "Gaps: $ref is not available"
    exit 1
  fi
}

if [ "${CLOUD_AGENT_SKIP_IMAGE_LOAD:-}" != 1 ]; then
  load_image "${MATTERMOST_IMAGE:-mattermostdevelopment/mattermost-enterprise-edition}:${MATTERMOST_IMAGE_TAG:-master}" \
    /opt/cursor-prepulled/mattermost-enterprise-edition.tar
  load_image "${POSTGRES_IMAGE:-postgres}:${POSTGRES_IMAGE_TAG:-16-alpine}" \
    /opt/cursor-prepulled/postgres.tar
fi

export MM_IMAGE="${MATTERMOST_IMAGE:-mattermostdevelopment/mattermost-enterprise-edition}:${MATTERMOST_IMAGE_TAG:-master}"
export MM_PLATFORM="${MATTERMOST_PLATFORM:-linux/amd64}"
export POSTGRES_IMAGE="${POSTGRES_IMAGE:-postgres}:${POSTGRES_IMAGE_TAG:-16-alpine}"
export MM_DB_USER=mmuser
export MM_DB_PASSWORD=mostest
export MM_DB_NAME=mattermost_test
export MM_ADMIN_USERNAME=admin
export MM_ADMIN_PASSWORD=Password123

docker network create mattermost-dev 2>/dev/null || true
docker rm -f mattermost mm-postgres 2>/dev/null || true

docker run -d \
  --name mm-postgres \
  --network mattermost-dev \
  -e POSTGRES_USER="$MM_DB_USER" \
  -e POSTGRES_PASSWORD="$MM_DB_PASSWORD" \
  -e POSTGRES_DB="$MM_DB_NAME" \
  --health-cmd='pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"' \
  --health-interval=5s \
  --health-timeout=5s \
  --health-retries=24 \
  -v mm-postgres-data:/var/lib/postgresql/data \
  "$POSTGRES_IMAGE"

timeout 120 bash -c 'until [ "$(docker inspect -f "{{.State.Health.Status}}" mm-postgres)" = healthy ]; do sleep 2; done' || {
  echo "Postgres did not become healthy:"
  docker logs --tail 100 mm-postgres || true
  exit 1
}

mkdir -p /tmp/mattermost/{config,data,logs,plugins,client-plugins,bleve-indexes}
# sudo: on a re-run, files Mattermost wrote are owned by its container user, not this one.
sudo chmod -R 777 /tmp/mattermost

docker run -d \
  --name mattermost \
  --platform "$MM_PLATFORM" \
  --network mattermost-dev \
  -p 8065:8065 \
  -e MM_SQLSETTINGS_DRIVERNAME=postgres \
  -e "MM_SQLSETTINGS_DATASOURCE=postgres://$MM_DB_USER:$MM_DB_PASSWORD@mm-postgres:5432/$MM_DB_NAME?sslmode=disable&connect_timeout=10" \
  -e MM_SERVICESETTINGS_SITEURL=http://localhost:8065 \
  -e MM_SERVICESETTINGS_ENABLEDEVELOPER=true \
  -e MM_SERVICESETTINGS_ENABLELOCALMODE=true \
  -e MM_SERVICESETTINGS_ENABLEONBOARDINGFLOW=false \
  -e MM_PLUGINSETTINGS_ENABLEMARKETPLACE=false \
  -v /tmp/mattermost/config:/mattermost/config \
  -v /tmp/mattermost/data:/mattermost/data \
  -v /tmp/mattermost/logs:/mattermost/logs \
  -v /tmp/mattermost/plugins:/mattermost/plugins \
  -v /tmp/mattermost/client-plugins:/mattermost/client/plugins \
  -v /tmp/mattermost/bleve-indexes:/mattermost/bleve-indexes \
  "$MM_IMAGE"

timeout 180 bash -c 'until curl -fsS http://localhost:8065/api/v4/system/ping 2>/dev/null | jq -e ".status == \"OK\"" >/dev/null 2>&1; do sleep 2; done' || {
  echo "Mattermost did not start:"
  docker logs --tail 100 mattermost || true
  exit 1
}

docker exec mattermost mmctl --local user search "$MM_ADMIN_USERNAME" 2>/dev/null | grep -q "$MM_ADMIN_USERNAME" ||
  docker exec mattermost mmctl --local user create \
    --email admin@example.com \
    --username "$MM_ADMIN_USERNAME" \
    --password "$MM_ADMIN_PASSWORD" \
    --system-admin

docker exec mattermost mmctl --local team list 2>/dev/null | grep -qx test ||
  docker exec mattermost mmctl --local team create --name test --display-name "Test Team"
docker exec mattermost mmctl --local team users add test "$MM_ADMIN_USERNAME"

log "Mattermost is at http://localhost:8065 (admin / Password123, team /test)"
