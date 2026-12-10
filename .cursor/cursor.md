# Cursor Cloud Agent Instructions

These instructions apply only to Cursor Cloud Agents. `.cursor/scripts/cloud-agent-start.sh` copies this file to `.cursor/AGENTS.md` (gitignored) at boot. The repo-root `AGENTS.md` and `src/pages/prototypes/AGENTS.md` still apply.

## Environment

- Image: `.cursor/Dockerfile` (Ubuntu 24.04, Node 24.11.1, npm 11, `gh`, Docker-in-Docker with preloaded Mattermost and Postgres images). The start hook starts `dockerd`; Mattermost itself starts only when a task needs it (see [Start Mattermost](#start-mattermost)).
- `cloud-agent-install.sh` sets up the same sibling layout as `.github/workflows/ci.yml`:

  ```text
  <parent>/
    compass-design/                 ← cloned by the install hook
    mattermost-proto-playground/    ← this repo
  ```

  It clones or fast-forwards `../compass-design` (default branch), runs `npm ci` there, builds `packages/compass-ui/dist` and `packages/compass-proto/dist` (`node scripts/ensure-compass-ui.mjs`), runs `npm ci` here, then checks everything with `node scripts/ensure-compass-packages.mjs`.

- `../compass-design` is required at exactly that path: `package.json` links `file:../compass-design/packages/compass-proto`, and `.agents/skills/compass-build` / `compass-review` are symlinks into it.
- Environment variables (set as Cloud Agent secrets):

  | Variable                                 | Effect                                                                           |
  | ---------------------------------------- | -------------------------------------------------------------------------------- |
  | `CLOUD_AGENT_COMPASS_DESIGN_REF`         | Branch, tag, or SHA of compass-design to check out (detached) instead of default |
  | `CLOUD_AGENT_SKIP_NPM_CI=1`              | Skip `npm ci` in both repos                                                      |
  | `CLOUD_AGENT_FORCE_NPM_CI=1`             | Run `npm ci` in both repos even when the lockfile is unchanged                   |
  | `CLOUD_AGENT_SKIP_PACKAGE_BUILD`         | Skip the compass-ui / compass-proto build and the playground package check       |
  | `CLOUD_AGENT_SKIP_IMAGE_LOAD=1`          | Skip loading the preloaded Mattermost / Postgres image archives at boot          |
  | `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN` | `docker login` at boot so fallback pulls avoid Docker Hub rate limits            |

- The install hook runs at Build time, not on every boot. If your branch changes `package-lock.json`, or you need a newer compass-design, rerun `bash .cursor/scripts/cloud-agent-install.sh` (idempotent).
- The dev server is not started at boot. Start it when the task needs it.

## Running the playground

| Surface | Command                            | URL                   |
| ------- | ---------------------------------- | --------------------- |
| Dev     | `npm run dev`                      | http://localhost:5173 |
| Preview | `npm run build && npm run preview` | http://localhost:4173 |

- The catalog is at `/`. Each prototype lives at the `path` in `src/manifests/prototypes.ts`, e.g. `/prototypes/video-calls`.
- Run servers in the background and wait for them before opening a browser:

  ```bash
  nohup npm run dev > /tmp/dev.log 2>&1 &
  timeout 120 bash -c 'until [ "$(curl -s --max-time 2 -o /dev/null -w "%{http_code}" http://localhost:5173/)" = 200 ]; do sleep 1; done' ||
    { echo "Dev server did not start:"; cat /tmp/dev.log; false; }
  ```

- `predev` / `prebuild` run `scripts/ensure-compass-packages.mjs`, which rebuilds compass-proto `dist/` in `../compass-design` when its source is newer.

## Start Mattermost

Run a real Mattermost server when a task needs the shipped product: capturing baseline screens to compare a prototype with, or checking current behavior and copy. Prototype-only work does not need it.

The start hook has already started Docker and loaded the images. Start Postgres and Mattermost:

```bash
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

timeout 120 bash -c 'until [ "$(docker inspect -f "{{.State.Health.Status}}" mm-postgres)" = healthy ]; do sleep 2; done'

mkdir -p /tmp/mattermost/{config,data,logs,plugins,client-plugins,bleve-indexes}
chmod -R 777 /tmp/mattermost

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
  -e MM_PLUGINSETTINGS_ENABLEMARKETPLACE=false \
  -v /tmp/mattermost/config:/mattermost/config \
  -v /tmp/mattermost/data:/mattermost/data \
  -v /tmp/mattermost/logs:/mattermost/logs \
  -v /tmp/mattermost/plugins:/mattermost/plugins \
  -v /tmp/mattermost/client-plugins:/mattermost/client/plugins \
  -v /tmp/mattermost/bleve-indexes:/mattermost/bleve-indexes \
  "$MM_IMAGE"
```

Wait for the server, then create a system admin and a team so login lands in a channel, not on the create-team screen:

```bash
timeout 180 bash -c 'until curl -fsS http://localhost:8065/api/v4/system/ping 2>/dev/null | jq -e ".status == \"OK\"" >/dev/null 2>&1; do sleep 2; done' ||
  { echo "Mattermost did not start:"; docker logs --tail 100 mattermost; false; }

docker exec mattermost mmctl --local user search "$MM_ADMIN_USERNAME" 2>/dev/null | grep -q "$MM_ADMIN_USERNAME" ||
  docker exec mattermost mmctl --local user create \
    --email admin@example.com \
    --username "$MM_ADMIN_USERNAME" \
    --password "$MM_ADMIN_PASSWORD" \
    --system-admin

docker exec mattermost mmctl --local team list 2>/dev/null | grep -qx test ||
  docker exec mattermost mmctl --local team create --name test --display-name "Test Team"
docker exec mattermost mmctl --local team users add test "$MM_ADMIN_USERNAME"
```

Mattermost is then at http://localhost:8065 (log in as `admin` / `Password123`, the test team is at `/test`). Use `mmctl --local` through `docker exec mattermost` for any other setup the screen needs: users, channels, config (`mmctl --local config set <Key> <value>`).

- The image is the `master` development build, so it shows unreleased changes. Set `MATTERMOST_IMAGE_TAG` to a release tag to see a shipped version; only `master` is preloaded, so other tags are pulled.
- No license is installed. Licensed features (for example attribute-based access control and the compliance pages in the System Console) show upgrade prompts instead of their real screens.
- Take screenshots of Mattermost the same way as the playground (see [Screenshots](#screenshots)).

## Screenshots

Use the `computerUse` subagent's Chrome desktop against http://localhost:5173. Open the prototype route, use the scene switcher in the top nav to reach the scene you changed, and screenshot that scene. Attach screenshots for every visual change; PRs here require them.

On the first page load after a fresh install, Vite discovers and pre-bundles dependencies, logs `optimized dependencies changed. reloading`, and the page can stay blank. Reload once before taking a screenshot.

## Changing compass-design

Prototype work stays in this repo. When a component belongs in Compass (see "Building new UI" in `AGENTS.md`), change it in `../compass-design` and open a separate PR there; `environment.json` lists it in `repositoryDependencies`, so git can push to it when you have access.

- Watch-build compass-proto while the playground dev server runs: `npm run dev:proto` in `../compass-design`. The playground full-reloads when `dist/index.{js,css}` changes.
- `@mattermost/compass-ui` comes from **npm** (`package.json`), not the sibling checkout. compass-ui source changes in `../compass-design` do not show up here until they are published and the version is bumped.
- Run `git -C ../compass-design status` before finishing so sibling edits are not left behind uncommitted.

## Verifying changes

Same steps as `.github/workflows/ci.yml`:

```bash
npm run lint
npm run format:check
npm run build          # tsc -b + vite build
```

## Troubleshooting

| Symptom                                                         | Fix                                                                                                                                                                                                   |
| --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `compass-design not found` or `node_modules link missing`       | `bash .cursor/scripts/cloud-agent-install.sh`. It clones `../compass-design` and reinstalls.                                                                                                          |
| `node_modules link does not match the ensure-script source`     | `COMPASS_DESIGN_PATH` points somewhere other than `../compass-design`. Unset it, or symlink `../compass-design` to it, then `CLOUD_AGENT_FORCE_NPM_CI=1 bash .cursor/scripts/cloud-agent-install.sh`. |
| `Cannot read properties of null (reading 'useRef')` in the page | Two copies of React. Keep `resolve.dedupe` in `vite.config.ts`; do not import React from `../compass-design/node_modules`.                                                                            |
| `[@mattermost/compass-ui] package is incomplete`                | `npm ci` here (or `CLOUD_AGENT_FORCE_NPM_CI=1` on the next install run).                                                                                                                              |
| Install warns that `../compass-design` has local changes        | The hook will not pull over your edits. Commit, stash, or discard them, then rerun the install hook.                                                                                                  |
| Import works on macOS but fails here                            | Linux is case-sensitive. Fix the import path casing — CI (ubuntu) fails the same way.                                                                                                                 |
| `ENOSPC: System limit for number of file watchers reached`      | `sudo sysctl -p /etc/sysctl.d/60-proto-playground-inotify.conf`, then restart the dev server.                                                                                                         |
| Docker is not running (`Cannot connect to the Docker daemon`)   | Check `/tmp/dockerd.log`, then rerun `bash .cursor/scripts/cloud-agent-start.sh`.                                                                                                                     |
| Mattermost is not reachable on 8065                             | `docker logs mattermost` and `docker logs mm-postgres`. To reset, `docker rm -f mattermost mm-postgres`, `docker volume rm mm-postgres-data`, and `sudo rm -rf /tmp/mattermost`, then start again.    |
| Port 5173 already in use                                        | `lsof -i :5173` and kill the old process. Vite silently moves to the next port otherwise.                                                                                                             |
