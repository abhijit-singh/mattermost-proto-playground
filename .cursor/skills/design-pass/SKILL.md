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

## Intake when there is no packet

If `design/<slug>/request.yaml` does not exist, run intake first:

1. Start the `design-pass-triage` subagent with the slug and the source from the user message. It writes the full source to a file and writes `design/<slug>/triage.json`. If the message has no source, ask for it.
2. In this chat, run `npm run design:request -- <source> --slug <slug> --source-file <file>`, adding any mode, tier, size, or compliance flags the user gave.
3. Commit, as in "After each step", then start the loop.

## The loop

Repeat until a step ends the run:

1. Run `npm run design:next -- <slug> --json` once for this step. It saves `request.yaml` while it plans, so never run it again to re-read output.
2. Read the output:
   - A non-zero exit (2) means the checkout is dirty, has diverged, or could not fast-forward. There is no JSON. Print the `STOP` line from stderr and end the run.
   - Otherwise stdout starts with `commit:` and `design_pass_version:` lines. A checkout that was behind prints them again after it fast-forwards. Use the last JSON object in stdout. A stop step also prints a `STOP` line after the JSON.
3. Act on `kind`, below.
4. Commit, as in "After each step".

## Act on `kind`

- `script`: run the `command` in this chat. Do not start a stage subagent. Continue the loop.
- `agent`: start only the subagent named in `agent`. It is a file in `.cursor/agents/`. Pass it the slug and every JSON field that is present: `sample`, `persona`, `round`, `attempt`, `reason`. The stage writing happens inside that subagent. This chat does not write the stage artifact and does not follow that stage's skill. Continue the loop when it returns.
- `parallel`: start every entry in `steps` as its own subagent, all in parallel. Each one gets its own fresh context and the fields of its own entry. They do not read each other's output. Do not merge their files in this step. Merges are later `script` steps (`loop.mjs`). Continue the loop when all of them return.
- `wait`: print `next`, `reason`, and `recommended`. End the run. A person picks the option, then runs `/design-pass <slug>` again.
- `stop`: follow `prs` and `reason`, then end the run with the `STOP` line.
  - `prs: 1`: open that one playground pull request with `emit/pr-body.md` unchanged as its body. Open it as a draft when `reason` says draft. If this branch already has an open pull request, open nothing. Leave it unmerged. Do not post the source comment or the Seed.
  - `prs: 0`: open nothing.
  - End your reply with the `STOP` line that `design:next` printed, exactly as printed, with no text after it.

## After each step

Commit every file the step changed before the next `design:next`. `next.mjs` refuses a checkout with uncommitted changes once the branch exists on `origin`. Use one commit per step, with a message such as `Design Pass <slug>: <next>`.

A step writes only under `design/<slug>/`, `src/pages/prototypes/`, and `src/manifests/prototypes.ts`. If a step changed any other file, do not commit it. Print the file list and end the run.

## Models

`modelName` values are display names, such as Grok 4.7 High or Sonnet 5.5. The stage agent files say `model: inherit`. Do not invent a Cursor model slug, and do not ask anyone to paste one.

## Where writing happens

Write only in this repo, under `design/<slug>/` and, for a build, `src/pages/prototypes/` and its manifest entry. A stage subagent writes its stage artifact. A `script` step runs in this chat and writes the packet from here, as `loop.mjs` and `design:emit` do.

Never write to `mattermost/mattermost` or `internal-product-knowledge`. Do not run `compass-migrate` or `prototype-to-production`. The only pull request is the one a `stop` step asks for with `prs: 1`. Never post a source comment or a Seed.
