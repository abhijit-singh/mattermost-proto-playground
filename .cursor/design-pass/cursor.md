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

`start.sh` has already started Docker. It does not load the images. If it logged a Docker Gaps note, there is no server. Record the baselines as missing and continue.

Start the server:

```bash
bash .cursor/design-pass/start-mattermost.sh
```

Mattermost is at http://localhost:8065. Log in as `admin` with `Password123`. The test team is at `/test`. Set up anything else the screen needs with `docker exec mattermost mmctl --local ...`: users, channels, and config (`mmctl --local config set <Key> <value>`).

- The image is the `master` development build, so it can show unreleased changes. The preloaded archive is `master` from the last Design Pass environment build. Rebuild that environment to pick up a newer `master`. `MATTERMOST_IMAGE_TAG=release-11.7` gives the latest build of that release branch. To see an exact shipped version, set `MATTERMOST_IMAGE=mattermost/mattermost-enterprise-edition` and `MATTERMOST_IMAGE_TAG` to the version, such as `10.11.26`. Only `master` is preloaded, so other tags are pulled.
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
