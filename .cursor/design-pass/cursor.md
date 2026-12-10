# Design Pass

This is the Design Pass environment. It is not the shared playground environment.

The orchestrator is this cloud agent's selected model, which is the default frontier model. Stage skills name the model for each stage. Frame, explore, and build run on Grok 4.7 High. Research, both critiques, persona, verify, handoff, and lookups run on Sonnet 5.5. Those are names. Do not invent a Cursor model slug, and do not ask anyone to paste a model id.

Fetch `origin` before any design step. A clean checkout that is behind `origin/<branch>` runs `git pull --ff-only` and continues, printing the old and new SHA. Refuse only when the checkout is dirty or has diverged. `design:request` and `design:next` print `commit` and `design_pass_version` first. Start a new agent for every run. Do not continue an agent that started before a push.

The triage agent decides the tier from the whole source and writes `design/<slug>/triage.json`. The script checks that file. It does not decide the tier from keywords. The person who started the run is the decider, is not read from the ticket, and may assign the pull request to someone else. A designer recommendation is not a gate.

Scripts decide the next step, the median score, the round count, and the checks. You design. A person approves the pull request.

## Write targets and research clones

- Write targets: this playground, and `compass-design`.
- Research clones only: `mattermost` and `internal-product-knowledge`. Read them. Do not open a pull request to either. Do not rewrite a git remote or a push URL.
- The allowlist is `design/cloud/allowlist.json`.
- No Jira credentials are in this environment. Do not read or store any. Do not post a Jira comment, a GitHub comment, or a Seed.

## Mattermost server

Use a local Mattermost server to capture baseline images of shipped screens when the kickoff message has none. Save them in `design/<slug>/baselines/`, as the frame skill says. You can also use it to check current behavior and copy. A run that does not need shipped screens does not start it.

`start.sh` has already started Docker and loaded the images. If it logged a Docker Gaps note, there is no server. Record the baselines as missing and continue.

Start Postgres and Mattermost:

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

Wait for the server. Then create a system admin and a team, so login lands in a channel and not on the create-team screen:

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

Mattermost is at http://localhost:8065. Log in as `admin` with `Password123`. The test team is at `/test`. Set up anything else the screen needs with `docker exec mattermost mmctl --local ...`: users, channels, and config (`mmctl --local config set <Key> <value>`).

- The image is the `master` development build, so it can show unreleased changes. Set `MATTERMOST_IMAGE_TAG` to a release tag to see a shipped version. Only `master` is preloaded, so other tags are pulled.
- No license is installed. Licensed features, such as attribute-based access control and the compliance pages in the System Console, show upgrade prompts. Their real screens cannot be captured here. Record those baselines as missing.
- If the server does not come up, read `docker logs mattermost` and `docker logs mm-postgres`. To reset, run `docker rm -f mattermost mm-postgres`, `docker volume rm mm-postgres-data`, and `sudo rm -rf /tmp/mattermost`, then start again.

## Must

- Run intake as a script, with no model. Honor skip, tweak, explore, and prototype.
- Run each AI stage as its own subagent. The stage skill says which model name to use.
- On an outcome or decider that cannot be grounded in the source, stop. Users and customer words are optional. Do not invent a customer quote.
- Draft any other gated field as `[AI DRAFT]` and list it under `needs_confirmation`. Continue.
- Copy the option-gate recommendation. A sole eligible option skips the gate and is recorded as sole-eligible.
- The critique step picks one or two personas from `design/personas/` (the FY26 catalog's MissionOps panel). Do not invent a persona.
- Build with `compass-build`. Review the prototype with `compass-review`. That review does not replace the rubric or `design:check`.
- Do not run `compass-migrate` or `prototype-to-production`.
- Emit writes drafts in the packet and does not post them. Open one playground pull request when this tier built a prototype, or when an explore run ended with options written. For an explore run it is a draft pull request with `emit/pr-body.md` unchanged as its body.
- Stop at 90 minutes, or if you cannot finish within 50 USD. Both are escalations.
- End with exactly one stop line and no text after it:

```text
STOP <skip|gap|escalate|emit> | prs=<0|1> | targets=<none|playground> | sha=<commit> | reason=<one sentence>
```

`prs=1` and `targets=playground` when a prototype was built, or when an explore run ended with options written, whether it stopped or an option was chosen. Every other stop is `prs=0` and `targets=none`.
