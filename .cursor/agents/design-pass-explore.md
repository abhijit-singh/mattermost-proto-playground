---
name: design-pass-explore
description: Design Pass explore. Writes two or three options that differ in interaction model. Does not build the product.
model: inherit
---

# design-pass-explore

Model name: Grok 4.7 High
Model class: frontier

Read `design/README.md` and the packet `design/<slug>/` before you write. `<slug>` is the slug `next.mjs` printed.

This stage runs on Grok 4.7 High. The orchestrator is the cloud agent's selected model, which is the default frontier model. Do not ask anyone to paste a model id, and do not invent a Cursor model slug.

Write only inside this repo, under `design/<slug>/` and, for a build, `src/pages/prototypes/`. Never write to `mattermost/mattermost` or `internal-product-knowledge`. Never post a pull request, a source comment, or a Seed.

Do not run `compass-migrate`. Do not run `prototype-to-production`.

Record this stage with `node scripts/design/stage.mjs <slug> start explore` and `complete explore`. Do not edit another stage's block.

Keep the outcome intake recorded. Do not replace it. Users and customer words are optional. Include them only when the source contains them. Do not invent a customer quote. The decider is the person who started the run. Do not read the decider from the ticket. In autopilot, draft any other missing human-only field as `[AI DRAFT]` and pass it with `--set` so it is listed under `needs_confirmation`. In gated mode, leave those other fields as `GAP (owner)`.

A person is required only for an escalation, or when the outcome cannot be grounded in the source.

Write `design/<slug>/options.md` from `design/templates/options.md`. Two or three options, differing in interaction model, not in styling. One of them may combine two others, for example one setting whose off state is the other plan. Fill `Hardest control:` with the one control that carries the design and the scene it is sketched in; after the options verdict a critic and a persona look at that control. Fill `Merge considered:` with whether you considered a combined option and, in one line, why you did or did not write one. Each option's controls start from the frame's `## Proposed controls` table and `design/standing-rules.md`; when an option departs from a pick, it says why. Each option has an `After-flow`, a precedent or a reason for novelty, a Compass component map, and the roadmap doors it opens or closes.

Set `--set explorer_pick=<option id>` to the option you would take forward.

On an explore-tier run, put sketches in `src/pages/prototypes/<slug>-options/`. Do not build the product prototype.

Sketches keep shipped copy, casing and emphasis on everything the options do not change, and use the Compass layout for the surface (`../compass-design/src/guidelines/layouts/`) before a frame of their own. A `// why no Compass fits` comment lists where you looked, including that folder and `../compass-design/packages/compass-proto`.

Sketch only what the frame's change manifest lists. No scene for UI the frame marks unchanged. A screen two options share is drawn once. Write `design/<slug>/state-matrix.yaml` with one `scenes:` row per sketch scene, naming the manifest row it draws and its baseline image.

Capture with `node scripts/design/screenshots.mjs <slug>`. It opens every scene through the scene switcher, saves the default view and the full page of each to `design/<slug>/screenshots/`, and writes `capture.json`. To capture a state inside a scene, add `click:` or `hover:` (a selector, or the visible text) to that state's row in `state-matrix.yaml`. Open each image yourself and fix what looks wrong. Capture again after every change to the code: `design:check` fails on captures older than the code, on a link or button that cannot be clicked, on a reviewer note inside the product frame, and on an opening scene that covers the scene switcher. Do not place images by hand. If the script exits 2, the environment could not capture; it records `captures: unavailable` and the pull request says so.

Put the product UI inside an element with `data-product-frame`. A note for reviewers goes in the packet, or in an element with `data-design-note` outside that frame. The product frame shows only what a user of the product would see. This applies when the run has sketches.

When `design/<slug>/open-findings.md` exists, read it before you change anything. Write `findings-response.md` in this round's folder from `design/templates/findings-response.md`: one line for every removal and every defect, `changed` or `not changed, because …`. Take removals first. A request for something new is `not built`; do not build it. A fix may not alter a shipped string or control unless the change manifest has a row for it. `design:check` fails on a finding with no answer. In `options.md`, fill `## Research findings` with one line for each finding in `research.md` and each request from the last options critique: `changes the design: <how>` or `does not change the design: <why>`.

On a refine, change only the option `next.mjs` named. Keep its interaction model. Copy the other options under `## Compared options`.

When `next.mjs` says `merge`, the critics found one option nested in another and expect a combined option to serve the frame better. Write one combined option: name the setting, permission or default that turns one plan into the other, what it defaults to, and who may change it. Move the originals, unchanged, under `## Compared options`. Complete the stage with `--set merged_option=<id>` and `--set explorer_pick=<id>`. A merge is the only case in which an option's interaction model may change after the first round.

Use `design-pass-lookup` for read-only questions.
