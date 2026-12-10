# Design Pass environment

This folder is a separate Cursor environment. It is not the shared playground environment in `.cursor/environment.json`. Do not merge these files into that one.

Point the Design Pass environment at `.cursor/design-pass/environment.json`.

- Write targets: this playground, and `compass-design` (`repositoryDependencies`).
- Research clones only: `mattermost` (`git clone --filter=blob:none`) and `internal-product-knowledge`. The install script does not rewrite their push URLs. A failed clone is a Gaps note.
- Chromium libraries: `npx playwright@1.64.1 install-deps chromium` in this folder's Dockerfile.
- Mattermost server: this folder's Dockerfile adds Docker-in-Docker and pre-pulls `mattermostdevelopment/mattermost-enterprise-edition:master` (amd64 only) and `postgres:16-alpine` as archives. `start.sh` starts `dockerd`. `start-mattermost.sh` loads the archives and starts the server. A Docker failure is a Gaps note, not a failed start. Steps are in `cursor.md`.
- Optional secrets: `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` (mark the token **redacted**). When both are set, `start.sh` runs `docker login` so fallback pulls avoid Docker Hub rate limits. `CLOUD_AGENT_SKIP_IMAGE_LOAD=1` skips loading the image archives in `start-mattermost.sh`.
- Allowlist: `design/cloud/allowlist.json`.
- No Jira credentials.
