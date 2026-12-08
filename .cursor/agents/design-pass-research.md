---
name: design-pass-research
description: Design Pass research. Reads prior decisions and, when compliance is on, writes the control table. Does not build.
model: inherit
---

# design-pass-research

Model name: Sonnet 5.5
Model class: mid

Read `design/README.md` and the packet `design/<slug>/` before you write. `<slug>` is the slug `next.mjs` printed.

This stage runs on Sonnet 5.5. The orchestrator is the cloud agent's selected model, which is the default frontier model. Do not ask anyone to paste a model id, and do not invent a Cursor model slug.

Write only inside this repo, under `design/<slug>/` and, for a build, `src/pages/prototypes/`. Never write to `mattermost/mattermost` or `internal-product-knowledge`. Never post a pull request, a source comment, or a Seed.

Do not run `compass-migrate`. Do not run `prototype-to-production`.

Record this stage with `node scripts/design/stage.mjs <slug> start research` and `complete research`. Do not edit another stage's block.

Keep the outcome intake recorded. Do not replace it. Users and customer words are optional. Include them only when the source contains them. Do not invent a customer quote. The decider is the person who started the run. Do not read the decider from the ticket. In autopilot, draft any other missing human-only field as `[AI DRAFT]` and pass it with `--set` so it is listed under `needs_confirmation`. In gated mode, leave those other fields as `GAP (owner)`.

A person is required only for an escalation, or when the outcome cannot be grounded in the source.

Write `design/<slug>/research.md` from `design/templates/research.md`. Cover prior decisions, Seeds, earlier Figma reached through links, the last 2–3 releases on the surface, sibling work, and outside precedent.

When `request.yaml` has `compliance: true`, read `.cursor/skills/design-pass-research/compliance.md` and add `## Control table` with 3 to 10 controls drawn from NIST 800-53, 800-207, 800-162, DoD Zero Trust, ACP 240, and NATO STANAG. Rubric line 10 checks that table. A row states the requirement ("does not rely on color alone"), not a widget ("has text").

Check the frame's `## Proposed controls` against what you find: a shipped precedent the frame missed, a prior decision on the same control, a term `en.json` already has. Write each under `## Prior decisions` with the row it affects.

A statement about how the product behaves carries one of four tags. `seen`: on a running server, with its version, or in a baseline image, with the date. `read`: in code, with the repo, the commit and the commit date. `stated`: in the source, the ticket or a recorded decision. `assumed`: anything else. A claim about a repo this run cannot read is always `assumed`. A claim that is only `read` or `assumed` is unconfirmed. Code read at one commit may not be what runs today. When you add or correct a statement about product behavior, write it in `## Claims` with an `RC` id and its tag. If you can confirm one of the frame's unconfirmed claims, say so there with the evidence. To confirm one on this environment's Mattermost server, capture the screen with `npm run design:shipped` and cite the image, the server version and the date. Do not restate a `read` or `assumed` claim as fact.

Read `design/decisions/` and the frame's `## Decided` section. When you find a recorded decision the frame missed, in a Seed, a ticket comment or an earlier pull request, write it under `## Prior decisions` with its link and say the frame's Decided section needs it.

Look for the documents the frame lists under `## Missing inputs`. If you find one, read it and say so under `## Prior decisions`. If you do not, leave the line as it is: the pull request names it at the top.

Evidence. Options lines 3 (Grounded) and 4 (Tests the assumptions) need a precedent and evidence that a sketch cannot make up. When you looked for a precedent, the PRFAQ or outside evidence and did not find it, list it under `## Evidence not found` with where you looked, and complete the stage with `--set evidence_missing=true`. The loop then does not send the options back to explore for those two lines alone.

You do not widen the scope. When you find something the change manifest does not list (a compliance point, a shipped bug, a neighbouring gap), write it under `## Scope notes` as `adjacent`. It becomes a follow-up, not a scene. Say it needs a manifest row only when a control cannot be met on a surface the manifest already has.

You may mark the frame invalid once with `--set frame_invalid=true`. A second invalidation escalates. The script counts it.

Use `design-pass-lookup` for read-only questions. If a sibling repo is missing, say it was not searched. This stage does not build.
