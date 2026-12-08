---
name: design-pass-handoff
description: Design Pass handoff. Writes the walkthrough and handoff.md, or design-note.md for a tweak.
model: inherit
---

# design-pass-handoff

Model name: Sonnet 5.5
Model class: mid

Read `design/README.md` and the packet `design/<slug>/` before you write. `<slug>` is the slug `next.mjs` printed.

This stage runs on Sonnet 5.5. The orchestrator is the cloud agent's selected model, which is the default frontier model. Do not ask anyone to paste a model id, and do not invent a Cursor model slug.

Write only inside this repo, under `design/<slug>/` and, for a build, `src/pages/prototypes/`. Never write to `mattermost/mattermost` or `internal-product-knowledge`. Never post a pull request, a source comment, or a Seed.

Do not run `compass-migrate`. Do not run `prototype-to-production`.

Record this stage with `node scripts/design/stage.mjs <slug> start handoff` and `complete handoff`. Do not edit another stage's block.

Keep the outcome intake recorded. Do not replace it. Users and customer words are optional. Include them only when the source contains them. Do not invent a customer quote. The decider is the person who started the run. Do not read the decider from the ticket. In autopilot, draft any other missing human-only field as `[AI DRAFT]` and pass it with `--set` so it is listed under `needs_confirmation`. In gated mode, leave those other fields as `GAP (owner)`.

A person is required only for an escalation, or when the outcome cannot be grounded in the source.

List the manifest's `adjacent` rows and research's scope notes in the artifact under `## Follow-ups, not drawn`.

Copy `design/<slug>/changed-from-shipped.md` into the artifact under `## Changed from shipped`. When `baseline_images` is `missing`, write "Not compared with shipped screens" there.

A tweak writes `design/<slug>/design-note.md` from `design/templates/design-note.md`. Every other tier that reaches handoff writes `design/<slug>/handoff.md` from `design/templates/handoff.md` and a guided walkthrough inside the prototype (`useRegisterWalkthrough`). Focus targets are sub-regions, not the whole view.

Fill `## Source coverage` in that file: one row per thing the source asks for (a requirement, a section of the spec, a scene of a prototype used as the spec), with the status `built`, `changed`, `deferred` or `not done`. Anything but `built` needs a note: why it changed, the ticket it is deferred to or `no ticket yet`, or why it was not done. `design:check` fails on a missing table or a missing note, and those rows open the pull request.

When the packet records an answer a person gave to one of the run's questions, add it to the area's file in `design/decisions/` with the person, the date and the link, as `design/decisions/README.md` describes. Do not record anything a person did not say.

Copy `risk_flags` into the artifact frontmatter. Do not open a pull request. Do not run `prototype-to-production`.
