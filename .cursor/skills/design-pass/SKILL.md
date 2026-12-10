---
name: design-pass
description: Run the next Design Pass step for a slug. Scripts stay in this chat. Each AI stage runs in its own design-pass-<stage> subagent.
disable-model-invocation: true
---

# design-pass

This chat is the orchestrator. One `/design-pass <slug>` call runs exactly one `design:next` step, then stops.

This file is hand-written. `npm run design:sync-skills` generates the `design-pass-<stage>` skills and agents only and does not touch this file.

## Before you act

1. Read `design/README.md`, sections "Run it" and "Never".
2. Take the slug from the user message. If there is no slug, ask for it. Do not invent one.

## Get the step

Run this once:

```sh
npm run design:next -- <slug> --json
```

Run it only once per invocation. It saves `request.yaml` while it plans, so a second run can advance a round counter or apply the option choice.

Read the output this way:

- A non-zero exit (2) means the checkout is dirty, has diverged, or could not fast-forward. There is no JSON. Print the `STOP` line from stderr and stop.
- Otherwise stdout starts with `commit:` and `design_pass_version:` lines. A checkout that was behind prints them again after it fast-forwards. Use the last JSON object in stdout. A stop step also prints a `STOP` line after the JSON.

Obey that JSON. Do not choose the next stage yourself. `next.mjs` already checks the checkout.

## Act on `kind`

- `script`: run the `command` in this chat. Do not start a stage subagent.
- `agent`: start only the subagent named in `agent`. It is a file in `.cursor/agents/`. Pass it the slug and every JSON field that is present: `sample`, `persona`, `round`, `attempt`, `reason`. The stage writing happens inside that subagent. This chat does not write the stage artifact and does not follow that stage's skill.
- `parallel`: start every entry in `steps` as its own subagent, all in parallel. Each one gets its own fresh context and the fields of its own entry. They do not read each other's output. Do not merge their files in this step. Merges are later `script` steps (`loop.mjs`).
- `wait`: print `next`, `reason`, and `recommended`, then stop. A person picks the option next.
- `stop`: follow `prs` and `reason`, then end with the `STOP` line.
  - `prs: 1`: open that one playground pull request with `emit/pr-body.md` unchanged as its body. Open it as a draft when `reason` says draft. If this branch already has an open pull request, open nothing. Leave it unmerged. Do not post the source comment or the Seed.
  - `prs: 0`: open nothing.
  - End your reply with the `STOP` line that `design:next` printed, exactly as printed, with no text after it.

## One step only

One invocation is one step. When that step finishes, stop. The user runs `/design-pass <slug>` again for the next step. Do not loop to the end of the pass.

## Models

`modelName` values are display names, such as Grok 4.7 High or Sonnet 5.5. The stage agent files say `model: inherit`. Do not invent a Cursor model slug, and do not ask anyone to paste one.

## Where writing happens

Write only in this repo, under `design/<slug>/` and, for a build, `src/pages/prototypes/`. A stage subagent writes its stage artifact. A `script` step runs in this chat and writes the packet from here, as `loop.mjs` and `design:emit` do.

Never write to `mattermost/mattermost` or `internal-product-knowledge`. Do not run `compass-migrate` or `prototype-to-production`. The only pull request is the one a `stop` step asks for with `prs: 1`. Never post a source comment or a Seed.
