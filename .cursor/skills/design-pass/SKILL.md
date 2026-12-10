---
name: design-pass
description: Run a Design Pass for a slug until it stops or waits for a person. Scripts stay in this chat. Each AI stage runs in its own design-pass-<stage> subagent.
disable-model-invocation: true
---

# design-pass

This chat is the orchestrator. One `/design-pass <slug>` call runs `design:next` steps one after another until a step is `stop` or `wait`. `next.mjs` picks every step. This chat never picks a stage.

This file is hand-written. `npm run design:sync-skills` generates the `design-pass-<stage>` skills and agents only and does not touch this file.

## Before you act

1. Read `design/README.md`, sections "Run it" and "Never".
2. Take the slug from the user message. If there is no slug, ask for it. Do not invent one.

## Commit

Every script and every stage writes files, and `design:next` and `design:request` refuse a checkout with uncommitted changes once the branch exists on `origin`. So commit before every `design:next`, before `design:request`, and before the run ends, whichever way it ends.

- Commit every changed file, one commit each time, with a message such as `Design Pass <slug>: <next>`. A `stop` step has no `next`; use its `stop` value.
- If nothing changed, skip the commit and go on.
- Changes belong only under `design/<slug>/`, `src/pages/prototypes/`, and `src/manifests/prototypes.ts`. If any other file changed, do not commit it. Print the file list and end the run.

## Intake when there is no packet

If `design/<slug>/request.yaml` does not exist, run intake first:

1. Start the `design-pass-triage` subagent with the slug and the source from the user message. It writes the full source to a file and writes `design/<slug>/triage.json`. If the message has no source, ask for it.
2. Commit the triage files.
3. In this chat, run `npm run design:request -- <source> --slug <slug> --source-file <file>`, adding any mode, tier, size, or compliance flags the user gave.
4. If it exits non-zero or prints a `STOP` line, commit the packet if it wrote one, print the `STOP` line or the error, and end the run. Do not start the loop.
5. Otherwise commit the packet and start the loop.

## The loop

Repeat until a step ends the run:

1. Run `npm run design:next -- <slug> --json` once for this step. It saves `request.yaml` while it plans, so never run it again to re-read output.
2. Read the output:
   - A non-zero exit (2) means the checkout is dirty, has diverged, or could not fast-forward. There is no JSON. Print the `STOP` line from stderr. If its reason says the checkout is dirty, commit as in "Commit", then end the run. The next `/design-pass` starts clean. If it diverged or the fast-forward failed, end the run without a commit.
   - Otherwise stdout starts with `commit:` and `design_pass_version:` lines. A checkout that was behind prints them again after it fast-forwards. Use the last JSON object in stdout. A stop step also prints a `STOP` line after the JSON.
3. Compare this step's JSON object with the previous step's, every field: `kind`, `next`, `agent`, `sample`, `persona`, `round`, `attempt`, `reason`, and any other field. Compare `steps` entry by entry the same way. A field missing from both counts as equal. If the two objects are identical, the previous step did not finish. Commit, print the changed files, and end the run with `STOP escalate | prs=0 | targets=none | sha=<last commit: line> | reason=<next> returned without completing.` A step that moved on differs in at least one field, such as the second critique batch (samples 2 and 3 after sample 1) or a build with a new `round`.
4. Commit. `wait` and `stop` steps change `request.yaml` too, so this comes before acting on them.
5. Act on `kind`, below.

## Act on `kind`

- `script`: run the `command` in this chat. Do not start a stage subagent. A non-zero exit still writes results: `design:check --final` writes `check.md` and `check_ok`, then exits 1, and the next `design:next` turns that into a `stop`. Commit and continue the loop.
- `agent`: start only the subagent named in `agent`. It is a file in `.cursor/agents/`. Pass it the slug and every JSON field that is present: `sample`, `persona`, `round`, `attempt`, `reason`. The stage writing happens inside that subagent. This chat does not write the stage artifact and does not follow that stage's skill. When it returns, commit and continue the loop.
- `parallel`: start every entry in `steps` as its own subagent, all in parallel. Each one gets its own fresh context and the fields of its own entry. They do not read each other's output. Do not merge their files in this step. Merges are later `script` steps (`loop.mjs`). When all of them return, commit and continue the loop.
- `wait`: print `next`, `reason`, and `recommended`. End the run. A person picks the option, then runs `/design-pass <slug>` again.
- `stop`: follow `prs` and `reason`, then end the run with the `STOP` line.
  - `prs: 1`: push the branch, so the pull request includes the stop commit. Then open that one playground pull request with `emit/pr-body.md` unchanged as its body. Open it as a draft when `reason` says draft. If this branch already has an open pull request, open nothing. Leave it unmerged. Do not post the source comment or the Seed.
  - `prs: 0`: open nothing.
  - End your reply with the `STOP` line that `design:next` printed, exactly as printed, with no text after it.

## Models

`modelName` values are display names, such as Grok 4.7 High or Sonnet 5.5. The stage agent files say `model: inherit`. Do not invent a Cursor model slug, and do not ask anyone to paste one.

## Where writing happens

Write only in this repo, under `design/<slug>/` and, for a build, `src/pages/prototypes/` and its manifest entry. A stage subagent writes its stage artifact. A `script` step runs in this chat and writes the packet from here, as `loop.mjs` and `design:emit` do.

Never write to `mattermost/mattermost` or `internal-product-knowledge`. Do not run `compass-migrate` or `prototype-to-production`. The only pull request is the one a `stop` step asks for with `prs: 1`. Never post a source comment or a Seed.
