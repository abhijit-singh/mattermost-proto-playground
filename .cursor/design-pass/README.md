# Design Pass environment

This folder is a separate Cursor environment. It is not the shared playground environment in `.cursor/environment.json`. Do not merge these files into that one.

Point the Design Pass environment at `.cursor/design-pass/environment.json`.

- Write targets: this playground, and `compass-design` (`repositoryDependencies`).
- Research clones only: `mattermost` (`git clone --filter=blob:none`) and `internal-product-knowledge`. The install script does not rewrite their push URLs. A failed clone is a Gaps note.
- Chromium libraries: `npx playwright@1.64.1 install-deps chromium` in this folder's Dockerfile. The browser build: `npx playwright install chromium` in `install.sh`, using the `playwright` devDependency (keep the two versions equal). `scripts/design/screenshots.mjs` uses it to capture scenes.
- Mattermost server: this folder's Dockerfile installs Docker and carries the Mattermost and Postgres images as archives. `start.sh` runs `.cursor/scripts/mattermost-server.sh`, which serves `http://localhost:8065` with a system admin, a member and one team. The address and the logins are in `cursor.md` and `scripts/design/server.json`; `design:test` checks that the three agree. The shared `.cursor/scripts/cloud-agent-start.sh` and the shared image do not start a server.
- No license and no other secret is in the repo. To run a licensed server, add `MM_LICENSE` as a secret on this environment; without it the server runs on Mattermost Entry. `DOCKERHUB_USERNAME` and `DOCKERHUB_TOKEN` are optional, for an authenticated pull when the image archive is missing.
- Allowlist: `design/cloud/allowlist.json`.
- No Jira credentials.
