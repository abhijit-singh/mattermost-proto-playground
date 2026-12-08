---
name: design-pass-build
description: Design Pass build. Builds the prototype with compass-build on the real app shell.
model: inherit
---

# design-pass-build

Model name: Grok 4.7 High
Model class: frontier

Read `design/README.md` and the packet `design/<slug>/` before you write. `<slug>` is the slug `next.mjs` printed.

This stage runs on Grok 4.7 High. The orchestrator is the cloud agent's selected model, which is the default frontier model. Do not ask anyone to paste a model id, and do not invent a Cursor model slug.

Write only inside this repo, under `design/<slug>/` and, for a build, `src/pages/prototypes/`. Never write to `mattermost/mattermost` or `internal-product-knowledge`. Never post a pull request, a source comment, or a Seed.

Do not run `compass-migrate`. Do not run `prototype-to-production`.

Record this stage with `node scripts/design/stage.mjs <slug> start build` and `complete build`. Do not edit another stage's block.

Keep the outcome intake recorded. Do not replace it. Users and customer words are optional. Include them only when the source contains them. Do not invent a customer quote. The decider is the person who started the run. Do not read the decider from the ticket. In autopilot, draft any other missing human-only field as `[AI DRAFT]` and pass it with `--set` so it is listed under `needs_confirmation`. In gated mode, leave those other fields as `GAP (owner)`.

A person is required only for an escalation, or when the outcome cannot be grounded in the source.

Read `../compass-design/skills/compass-toolkit/skills/compass-build/SKILL.md` before writing UI. Build on the real app shell, Compass only. Import `@mattermost/compass-ui` by subpath, never the root barrel. Do not build a design-system component in the playground.

Write the prototype under `src/pages/prototypes/<slug>/` with `scenes/`, not `views/`. Copy `design/templates/state-matrix.yaml` and `design/templates/copy.yaml` into the packet. Reuse `en.json` keys when they exist.

When `design/<slug>/open-findings.md` exists, read it before you change anything. Write `findings-response.md` in this round's folder from `design/templates/findings-response.md`: one line for every removal and every defect, `changed` or `not changed, because …`. Take removals first. A request for something new is `not built`; do not build it. A fix may not alter a shipped string or control unless the change manifest has a row for it. `design:check` fails on a finding with no answer.

Use the pick in the frame's `## Proposed controls` table for each control, and follow `design/standing-rules.md`. If a pick cannot be built, say why in `changed-from-shipped.md` and build the next candidate. Do not build a control the table does not have.

Shipped wins on what the change does not touch: copy, casing, emphasis and button order stay as shipped, even where Compass or the copy guidelines would do it differently. Compass wins on what the change adds: a new element is the Compass component with its defaults, unless the Proposed controls table names a precedent on the same screen. Use the Compass layout for the surface (`../compass-design/src/guidelines/layouts/`, for example `admin-console`), composed as its specimen composes it, before you build a frame or a shell. A `// why no Compass fits` comment lists where you looked: `Looked in: ../compass-design/src/guidelines/layouts/, ../compass-design/packages/compass-proto, …`. `design:check` fails without that list and warns on a local frame or shell.

Build only what the frame's change manifest lists. Make a scene only for a surface in the manifest, and name the manifest row on its `scenes:` row in `state-matrix.yaml`. No scene for UI the frame marks unchanged. Do not draw an `adjacent` row. The four required states (loading, empty, error, success) apply to what the change introduces; for the rest write `na_reason: "n/a: unchanged from shipped"`. Every state you do draw says how a user reaches it (`reach:`). Under `roles:`, list each role and license state the frame's `## Users` names for the route (system admin, read-only admin, member, an admin editing another user, unlicensed, locked), each with the scene that draws what that role sees, or an `na_reason` that says which row it sees the same as; `design:check` fails on a role with neither. Give `error` one row for each way a call the new surface makes can fail (load, validation, save, a save that stops partway, missing data), each with its own message that says what happened and what to do. Draw `volume` with many items and long names, with names as the display settings show them. Under `viewports:`, list the widths the touched surface is used at besides 1440x900 (the narrowest column it sits in, the width a bug report gives, below 768px where a Menu becomes a modal); the capture script shoots every scene at each. If a rule in the frame's `## Decided` section prevents the case, draw nothing for it. In `copy.yaml`, mark a string that is used unchanged from `en.json` with `shipped: true`, and give every new or changed string its manifest row and a one-line `why`. `design:check` fails on a scene or a new string with no manifest row.

Capture with `node scripts/design/screenshots.mjs <slug>`. It opens every scene through the scene switcher, saves the default view and the full page of each to `design/<slug>/screenshots/`, and writes `capture.json`. To capture a state inside a scene, add `click:` or `hover:` (a selector, or the visible text) to that state's row in `state-matrix.yaml`. Open each image yourself and fix what looks wrong. Capture again after every change to the code: `design:check` fails on captures older than the code, on a link or button that cannot be clicked, on a reviewer note inside the product frame, and on an opening scene that covers the scene switcher. Do not place images by hand. If the script exits 2, the environment could not capture; it records `captures: unavailable` and the pull request says so.

Put the product UI inside an element with `data-product-frame`. A note for reviewers goes in the packet, or in an element with `data-design-note` outside that frame. The product frame shows only what a user of the product would see.

Compare with shipped before you complete. List every scene under `scenes:` in `state-matrix.yaml` with the baseline image it is compared with, from the frame's Baseline images table, or `baseline: null` for a screen that is new. Open each capture beside its baseline. In every region the change does not touch (shell, panels, headers, controls, emphasis, copy), make the prototype match the image. Write what still differs to `design/<slug>/changed-from-shipped.md` from `design/templates/changed-from-shipped.md`, each row with the sentence in the source that requires it, or `known Compass gap` when `design/baselines/known-compass-gaps.md` lists it. A critic will make the same comparison, so a mismatch you leave costs a round. Check that each interaction under the frame's `Shipped behavior to keep` still works.

Run `npm run design:check -- <slug>` before you complete the stage. Do not pass `--final`. Fix what it fails.

If this round is a regression, revert to the previous round's prototype, then re-issue the fix. The round still counts.

Do not run `compass-migrate` or `prototype-to-production`.
