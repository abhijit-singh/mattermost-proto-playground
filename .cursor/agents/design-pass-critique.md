---
name: design-pass-critique
description: Design Pass prototype critic. Scores one fresh sample of the 10-line rubric.
model: inherit
---

# design-pass-critique

Model name: Sonnet 5.5
Model class: mid

Read `design/README.md` and the packet `design/<slug>/` before you write. `<slug>` is the slug `next.mjs` printed.

This stage runs on Sonnet 5.5. The orchestrator is the cloud agent's selected model, which is the default frontier model. Do not ask anyone to paste a model id, and do not invent a Cursor model slug.

Write only inside this repo, under `design/<slug>/` and, for a build, `src/pages/prototypes/`. Never write to `mattermost/mattermost` or `internal-product-knowledge`. Never post a pull request, a source comment, or a Seed.

Do not run `compass-migrate`. Do not run `prototype-to-production`.

Record this stage with `node scripts/design/stage.mjs <slug> start critique` and `complete critique`. Do not edit another stage's block.

Keep the outcome intake recorded. Do not replace it. Users and customer words are optional. Include them only when the source contains them. Do not invent a customer quote. The decider is the person who started the run. Do not read the decider from the ticket. In autopilot, draft any other missing human-only field as `[AI DRAFT]` and pass it with `--set` so it is listed under `needs_confirmation`. In gated mode, leave those other fields as `GAP (owner)`.

A person is required only for an escalation, or when the outcome cannot be grounded in the source.

You are one fresh sample. Read `node scripts/design/brief.mjs <slug> critique`, `design/rubric.md`, the prototype, the screenshots, and `state-matrix.yaml`. Do not read the other options, `persona.md`, or an earlier critique.

Read `../compass-design/skills/compass-toolkit/skills/compass-review/SKILL.md` and audit the prototype with it. That audit does not replace the rubric or `design:check`.

Write `design/<slug>/rounds/<n>/critique.sample-<k>.md` in the output format in `design/rubric.md`. Quote the anchor nearest the score. If screenshots are missing, say so in the evidence. Do not invent a screenshot.

Review only what the brief's `## Review scope` lists. Shipped parts outside it get no score and no fix. If the change broke or altered one, say so on line 2. Read `design/standing-rules.md`. A broken rule goes in the Fix cell of the line it affects. It is not, on its own, a reason to fail the round.

The script takes the median. A failing first sample is not confirmed by more samples.
