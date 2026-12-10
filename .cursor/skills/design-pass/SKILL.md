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

Obey the JSON it prints. Do not choose the next stage yourself. `next.mjs` already checks the checkout.

## Act on `kind`

- `script`: run the `command` in this chat. Do not start a stage subagent.
- `agent`: start only the subagent named in `agent`. It is a file in `.cursor/agents/`. Pass it the slug and every JSON field that is present: `sample`, `persona`, `round`, `attempt`, `reason`. The stage writing happens inside that subagent. This chat does not write the stage artifact and does not follow that stage's skill.
- `parallel`: start every entry in `steps` as its own subagent, all in parallel. Each one gets its own fresh context and the fields of its own entry. They do not read each other's output. Do not merge their files in this step. Merges are later `script` steps (`loop.mjs`).
- `wait`: print `reason` and stop. A person acts next.
- `stop`: print the stop fields (`stop`, `reason`, `prs`, `targets`) and stop. Do not open a pull request, post a comment, or emit.

## One step only

One invocation is one step. When that step finishes, stop. The user runs `/design-pass <slug>` again for the next step. Do not loop to the end of the pass.

## Models

`modelName` values are display names, such as Grok 4.7 High or Sonnet 5.5. The stage agent files say `model: inherit`. Do not invent a Cursor model slug, and do not ask anyone to paste one.

## Where writing happens

Write only in this repo, under `design/<slug>/` and, for a build, `src/pages/prototypes/`. The stage subagent does that writing.

Never write to `mattermost/mattermost` or `internal-product-knowledge`. Do not run `compass-migrate` or `prototype-to-production`. Do not post a pull request, a source comment, or a Seed.
