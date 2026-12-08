import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadModels, repoRoot } from './lib.mjs';

const descriptions = {
  frame:
    'Design Pass frame. States the problem, outcome, users, baseline, and risk. Does not build.',
  research:
    'Design Pass research. Reads prior decisions and, when compliance is on, writes the control table. Does not build.',
  explore:
    'Design Pass explore. Writes two or three options that differ in interaction model. Does not build the product.',
  'critique-options':
    'Design Pass options critic. Scores one fresh sample of the 7-line options rubric.',
  critique:
    'Design Pass prototype critic. Scores one fresh sample of the prototype rubric.',
  persona:
    'Design Pass persona. One synthetic FY26 profile attempts the primary task.',
  verify: 'Design Pass verify. One fresh judge scores the finished prototype.',
  handoff:
    'Design Pass handoff. Writes the walkthrough and handoff.md, or design-note.md for a tweak.',
  build:
    'Design Pass build. Builds the prototype with compass-build on the real app shell.',
  lookup: 'Design Pass lookup. Read-only. Decides nothing and writes nothing.',
  triage:
    'Design Pass triage. Reads the whole source and proposes a tier, outcome, and decider. The script accepts or stops.',
};

const compassBuild =
  '../compass-design/skills/compass-toolkit/skills/compass-build/SKILL.md';
const compassReview =
  '../compass-design/skills/compass-toolkit/skills/compass-review/SKILL.md';

function modelInstruction(stage) {
  const name = loadModels().stages[stage].name;
  return `This stage runs on ${name}. The orchestrator is the cloud agent's selected model, which is the default frontier model. Do not ask anyone to paste a model id, and do not invent a Cursor model slug.`;
}

function common(stage) {
  return `Read \`design/README.md\` and the packet \`design/<slug>/\` before you write. \`<slug>\` is the slug \`next.mjs\` printed.

${modelInstruction(stage)}

Write only inside this repo, under \`design/<slug>/\` and, for a build, \`src/pages/prototypes/\`. Never write to \`mattermost/mattermost\` or \`internal-product-knowledge\`. Never post a pull request, a source comment, or a Seed.

Do not run \`compass-migrate\`. Do not run \`prototype-to-production\`.

Record this stage with \`node scripts/design/stage.mjs <slug> start ${stage}\` and \`complete ${stage}\`. Do not edit another stage's block.

Keep the outcome intake recorded. Do not replace it. Users and customer words are optional. Include them only when the source contains them. Do not invent a customer quote. The decider is the person who started the run. Do not read the decider from the ticket. In autopilot, draft any other missing human-only field as \`[AI DRAFT]\` and pass it with \`--set\` so it is listed under \`needs_confirmation\`. In gated mode, leave those other fields as \`GAP (owner)\`.

A person is required only for an escalation, or when the outcome cannot be grounded in the source.`;
}

const imageLines = `Open every image listed in \`design/<slug>/screenshots/capture.json\`. Add \`## Images\` to your sample with one line per image: \`- <file>: what it shows, and anything wrong with it\`. The merge rejects a sample that leaves an image out. If there is no \`capture.json\`, say so under \`## Images\`. Do not describe an image you did not open.`;

const captureSteps = `Capture with \`node scripts/design/screenshots.mjs <slug>\`. It opens every scene through the scene switcher, saves the default view and the full page of each to \`design/<slug>/screenshots/\`, and writes \`capture.json\`. To capture a state inside a scene, add \`click:\` or \`hover:\` (a selector, or the visible text) to that state's row in \`state-matrix.yaml\`. Open each image yourself and fix what looks wrong. Capture again after every change to the code: \`design:check\` fails on captures older than the code, on a link or button that cannot be clicked, on a reviewer note inside the product frame, and on an opening scene that covers the scene switcher. Do not place images by hand. If the script exits 2, the environment could not capture; it records \`captures: unavailable\` and the pull request says so.

Put the product UI inside an element with \`data-product-frame\`. A note for reviewers goes in the packet, or in an element with \`data-design-note\` outside that frame. The product frame shows only what a user of the product would see.`;

const parityLines = `The brief pairs each scene's captures with its baseline image. Open both and compare every region the change does not touch: shell, panels, headers, controls, emphasis, copy. Add \`## Differences from shipped\` with one line per difference, or \`none\`, or \`no baseline\` when the brief says \`baseline_images: missing\`. A difference listed in \`design/baselines/known-compass-gaps.md\` is reported as a known Compass gap and is not scored.`;

const claimTags = `A statement about how the product behaves carries one of four tags. \`seen\`: on a running server, with its version, or in a baseline image, with the date. \`read\`: in code, with the repo, the commit and the commit date. \`stated\`: in the source, the ticket or a recorded decision. \`assumed\`: anything else. A claim about a repo this run cannot read is always \`assumed\`. A claim that is only \`read\` or \`assumed\` is unconfirmed. Code read at one commit may not be what runs today.`;

const decidedLines = `The brief has a \`## Decided\` section: rules a person has already decided. Do not ask for one to be undone as a fix or a friction. If you think one is wrong, write it under \`## Challenges a decision\` with your reason. It is shown in the pull request. It does not lower a score and does not earn another round.`;

const findingLines = `Add \`## Findings\` to your sample. One line for each thing you would change: \`- [defect] <scene id / element>: <what is wrong>\`, \`- [remove] <scene id / element>: <what to take out>\`, or \`- [add] <scene id / element>: <what is missing>\`. A defect is a fault in what was built. A removal is something built that the source does not need. An add asks for something new: it is never built in this run and goes to the pull request as a scope question, so do not rank it first. Name the element as the UI labels it, so two reviewers who see the same thing write the same target. A finding that depends on an unconfirmed claim ends with \`(depends on <claim id>)\`. Write \`- none\` when you have none. The merge rejects a sample without this section.`;

const answerFindings = `When \`design/<slug>/open-findings.md\` exists, read it before you change anything. Write \`findings-response.md\` in this round's folder from \`design/templates/findings-response.md\`: one line for every removal and every defect, \`changed\` or \`not changed, because …\`. Take removals first. A request for something new is \`not built\`; do not build it. A fix may not alter a shipped string or control unless the change manifest has a row for it. \`design:check\` fails on a finding with no answer.`;

const bodies = {
  frame: `${common('frame')}

Write \`design/<slug>/frame.md\` from \`design/templates/frame.md\`. Keep every heading in the template. Cover the problem, the outcome headline and measure, the users, what ships today with \`path:line\`, the baseline map, the baseline images, the shipped behavior to keep, the Compass components in play, the assumptions, the risk flags, and open questions with recommended answers.

Keep any outcome, users, customer words, or decider already copied from the source. Do not replace them.

Under \`## Problem\`, write one line: who, in what situation, and why today fails. When the source has no problem statement, read the parent epic, write the line yourself, start it with \`[AI DRAFT]\` and ask about the problem under \`## Open questions\`, so a person confirms it at the top of the pull request.

Under \`## Users\`, name each role and license state the touched route admits, from the route's permission check. Build draws or accounts for each one.

When the source poses a choice between plans ("A or B"), say under \`## Users\` who each plan is for and what each of them would lose under the other plan. Do not assume the answer is one plan or the other.

Baseline images. Fill \`## Baseline images\` with one row per screen the change touches: the image, where it came from, its date, and the role and object it shows (for example a channel admin on a private channel with a membership policy). The image shows the state the feature is for, not the nearest screen you could find. Look in this order, as \`design/baselines/README.md\` describes: \`design/baselines/<surface>/\`, then screenshots attached at kickoff, then this environment's own Mattermost server. Copy an image from kickoff into \`design/baselines/<surface>/\` and add its row to that folder's \`index.md\`. For the server, run \`npm run design:shipped -- <surface> <screen>--<state> --path <url path> --shows "<what the image shows>"\`, with \`--user member\` for a member and \`--click "<text or selector>"\` to open a menu or a dialog first. It logs in with the sample account, saves the image, adds the index row and prints the row for this table. Open the image and check that it shows the state the feature is for. The server is the latest development build on an empty database: create the channel, policy or post the state needs first, as \`.cursor/design-pass/cursor.md\` describes, and give the server version with anything you cite from it. Do not ask for a server or a login, and do not wait for one. If the command says nothing answers, write that under \`## Missing inputs\` and go on with the sources you have. List the kinds of object the change behaves differently for (public, private and policy channels, for example), with an image or a sample for each, so no kind goes undrawn.

When none of the three sources has a screen, you may read an existing playground prototype of it or the Compass layout specimen, for structure only. Say so in the table, and complete the stage with \`--set baseline_images=missing\`. Otherwise complete with \`--set baseline_images=present\`.

Kickoff inputs. \`request.yaml\` may carry three lists the person gave when they started the run. \`kickoff_baselines\`: screenshots of the screens as shipped; these are the second baseline source below. \`kickoff_keep\`: things that must not change; copy each, word for word, into \`## Decided\` with \`kickoff\` as where it is from. \`kickoff_documents\`: documents the source is based on; read each. Under \`## Missing inputs\`, name every document the source says it is based on that you could not open, and anything else the run needed and did not have, with what you used in its place. Do not guess at the content of a document you could not open.

Open questions. Each question under \`## Open questions\` has the answer you recommend, and the run goes with it. In autopilot the run never waits for an answer: design the narrowest reading and ask. When you complete the stage the script writes \`design/<slug>/checkpoint.md\` from the frame: the questions, what is missing, the change manifest and the proposed controls. The pull request opens with the same text.

Decided. Read the files in \`design/decisions/\` for the product area. Copy each rule that applies into \`## Decided\`, with its id and file. Add decisions the source records and anything the kickoff says must not change. Do not design against a decided rule: if a rule prevents a case, the case is not drawn. If you think a rule is wrong for this change, ask under \`## Open questions\`. Write \`None:\` and why when nothing applies.

Claims. Fill \`## Claims\` with every statement about how the product behaves that the frame relies on. ${claimTags} An unconfirmed claim cannot raise a severity or a treatment, add a surface, a state or a string, or appear in copy as fact. Do not cite one as the reason for a manifest row or a pick; \`design:check\` fails if you do. It goes to the top of the pull request as a question, with what was read and where. Under \`## Assumptions\`, end each \`Test:\` line with \`(run)\` or \`(not run)\`.

Change manifest. Fill \`## Change manifest\` with one row for each thing the run will change: the surface, the element, the change, and the sentence in the source that requires it. This table caps the scope. Build and explore draw nothing that is not in it, so leave out what the source does not ask for.

You may go beyond the source on two grounds only. A compliance requirement demands it, and the control cannot be met on a surface already in the manifest: ground \`compliance:\`, naming the control. Or the result is about three times better for the user and that justifies the cost: ground \`3x:\`, with the before and after. Either row states its cost in scenes, states and strings, and the pull request lists it first so a person can strike it. Anything else you would like to add is a question under \`## Open questions\`, with your recommended answer. It is not a row.

A compliance point or a shipped bug next to the change is ground \`adjacent\`: a follow-up, not a scene. Something a person asked to keep for later is ground \`later\`: drawn apart from the main flow.

Proposed controls. Read \`design/standing-rules.md\`. Fill \`## Proposed controls\` with one row for each control, message or screen that the source, the ticket or you propose. A UI element the source names is a proposal, not a decision: it goes through the table too. Each row names the nearest existing group or pattern on the same shipped screen (\`path:line\` and the baseline image), two or three candidates, the pick, and one line of why. One candidate joins an existing group before adding a row. Pick the lightest candidate a user will notice at the point of the decision. A heavier one (a notice, an inline action) needs a next step the screen can offer in place. Where the screen has no clear precedent, a new element is the Compass component with its defaults. Search \`en.json\` for the shipped term before you name anything. A row for a setting says what turning it off does to anything saved under it.

Fill \`## Shipped behavior to keep\`: the interactions on the touched screens (a row click opens the policy) and the validation and error strings their forms have today, each with \`path:line\` or its \`en.json\` key. When the change replaces or restructures a surface, list everything on it first: each control, setting, affordance and visual cue that means something, including options a plugin sets. Give every row a Fate: \`kept\`, \`moved: <where to>\` or \`dropped: <why>\`. A dropped row opens the pull request as a question, so nothing shipped is removed silently.

When a pick in \`## Proposed controls\` reuses a component or a rule on a new surface or for a wider audience, its Why lists what the reuse brings with it and says each still holds there: who it assumes may edit or see, what it locks, what it protects against, and what its settings mean.

Complete the stage with \`--set prototype=scenes\` or \`--set prototype=none\`, \`--set baseline_images=present\` or \`--set baseline_images=missing\`, and \`--set risk_flags=\` using only keys from \`design/risk.yaml\`.

Use the \`design-pass-lookup\` subagent for read-only questions. This stage does not build.`,
  research: `${common('research')}

Write \`design/<slug>/research.md\` from \`design/templates/research.md\`. Cover prior decisions, Seeds, earlier Figma reached through links, the last 2–3 releases on the surface, sibling work, and outside precedent.

When \`request.yaml\` has \`compliance: true\`, read \`.cursor/skills/design-pass-research/compliance.md\` and add \`## Control table\` with 3 to 10 controls drawn from NIST 800-53, 800-207, 800-162, DoD Zero Trust, ACP 240, and NATO STANAG. Rubric line 10 checks that table. A row states the requirement ("does not rely on color alone"), not a widget ("has text").

Check the frame's \`## Proposed controls\` against what you find: a shipped precedent the frame missed, a prior decision on the same control, a term \`en.json\` already has. Write each under \`## Prior decisions\` with the row it affects.

${claimTags} When you add or correct a statement about product behavior, write it in \`## Claims\` with an \`RC\` id and its tag. If you can confirm one of the frame's unconfirmed claims, say so there with the evidence. To confirm one on this environment's Mattermost server, capture the screen with \`npm run design:shipped\` and cite the image, the server version and the date. Do not restate a \`read\` or \`assumed\` claim as fact.

Read \`design/decisions/\` and the frame's \`## Decided\` section. When you find a recorded decision the frame missed, in a Seed, a ticket comment or an earlier pull request, write it under \`## Prior decisions\` with its link and say the frame's Decided section needs it.

Look for the documents the frame lists under \`## Missing inputs\`. If you find one, read it and say so under \`## Prior decisions\`. If you do not, leave the line as it is: the pull request names it at the top.

Evidence. Options lines 3 (Grounded) and 4 (Tests the assumptions) need a precedent and evidence that a sketch cannot make up. When you looked for a precedent, the PRFAQ or outside evidence and did not find it, list it under \`## Evidence not found\` with where you looked, and complete the stage with \`--set evidence_missing=true\`. The loop then does not send the options back to explore for those two lines alone.

You do not widen the scope. When you find something the change manifest does not list (a compliance point, a shipped bug, a neighbouring gap), write it under \`## Scope notes\` as \`adjacent\`. It becomes a follow-up, not a scene. Say it needs a manifest row only when a control cannot be met on a surface the manifest already has.

You may mark the frame invalid once with \`--set frame_invalid=true\`. A second invalidation escalates. The script counts it.

Use \`design-pass-lookup\` for read-only questions. If a sibling repo is missing, say it was not searched. This stage does not build.`,
  explore: `${common('explore')}

Write \`design/<slug>/options.md\` from \`design/templates/options.md\`. Two or three options, differing in interaction model, not in styling. One of them may combine two others, for example one setting whose off state is the other plan. Fill \`Hardest control:\` with the one control that carries the design and the scene it is sketched in; after the options verdict a critic and a persona look at that control. Fill \`Merge considered:\` with whether you considered a combined option and, in one line, why you did or did not write one. Each option's controls start from the frame's \`## Proposed controls\` table and \`design/standing-rules.md\`; when an option departs from a pick, it says why. Each option has an \`After-flow\`, a precedent or a reason for novelty, a Compass component map, and the roadmap doors it opens or closes.

Set \`--set explorer_pick=<option id>\` to the option you would take forward.

On an explore-tier run, put sketches in \`src/pages/prototypes/<slug>-options/\`. Do not build the product prototype.

Sketches keep shipped copy, casing and emphasis on everything the options do not change, and use the Compass layout for the surface (\`../compass-design/src/guidelines/layouts/\`) before a frame of their own. A \`// why no Compass fits\` comment lists where you looked, including that folder and \`../compass-design/packages/compass-proto\`.

Sketch only what the frame's change manifest lists. No scene for UI the frame marks unchanged. A screen two options share is drawn once. Write \`design/<slug>/state-matrix.yaml\` with one \`scenes:\` row per sketch scene, naming the manifest row it draws and its baseline image.

${captureSteps} This applies when the run has sketches.

${answerFindings} In \`options.md\`, fill \`## Research findings\` with one line for each finding in \`research.md\` and each request from the last options critique: \`changes the design: <how>\` or \`does not change the design: <why>\`.

On a refine, change only the option \`next.mjs\` named. Keep its interaction model. Copy the other options under \`## Compared options\`.

When \`next.mjs\` says \`merge\`, the critics found one option nested in another and expect a combined option to serve the frame better. Write one combined option: name the setting, permission or default that turns one plan into the other, what it defaults to, and who may change it. Move the originals, unchanged, under \`## Compared options\`. Complete the stage with \`--set merged_option=<id>\` and \`--set explorer_pick=<id>\`. A merge is the only case in which an option's interaction model may change after the first round.

Use \`design-pass-lookup\` for read-only questions.`,
  'critique-options': `${common('critique-options')}

You are one fresh sample. Do not read another sample, the explorer's recommendation, or a previous critique.

Read \`design/rubric-options.md\` and score every option. Write \`design/<slug>/rounds/options-<n>/critique-options.sample-<k>.md\` in the output format in that rubric, including \`send_back_to\` and \`recommended\`.

Read \`node scripts/design/brief.mjs <slug> critique-options\` first.

${imageLines}

${parityLines} In an options critique these differences are reported for the next stage. They do not change a score.

${decidedLines} An option that contradicts a decided rule scores 2 on line 6 (Direction).

${findingLines} Name the option in the target, for example \`Option B / reviewer picker\`.

Under \`## Set verdict\`, answer two questions about the set as a whole. \`nested: yes|no\`: is one option a subset of another, or would one setting, permission or default turn one option into the other's off state? \`merge_better: yes|no\`: would one combined option serve the frame better than the best single option? Say why in a few words after each. Answer \`no\` to the second when combining would only add a setting nobody needs. Do not lower line 2 (Distinct) because a set is nested. In a merge round, score the combined option against the originals under \`## Compared options\`.

You do not write the combined option and you do not pick the option the run will build. The script takes the median.`,
  critique: `${common('critique')}

You are one fresh sample. Read \`node scripts/design/brief.mjs <slug> critique\`, \`design/rubric.md\`, the prototype, the captured images, and \`state-matrix.yaml\`. Do not read the other options, \`persona.md\`, or an earlier critique.

Read \`${compassReview}\` and audit the prototype with it. That audit does not replace the rubric or \`design:check\`.

Write \`design/<slug>/rounds/<n>/critique.sample-<k>.md\` in the output format in \`design/rubric.md\`. Quote the anchor nearest the score.

${imageLines}

${parityLines} Line 11 (Shipped parity) is scored only when the brief says \`baseline_images: present\`; otherwise leave its row out. Line 12 (Smallest change) is scored only when the brief says \`tier: tweak\` or \`size: small\`: check every scene, state and new string against the change manifest in the brief. The brief lists the run's claims about product behavior with their evidence. Do not treat a \`read\` or \`assumed\` claim as fact, and do not make one yourself: when a fix you suggest depends on how the product behaves, name the claim it depends on, or say \`assumed\`. Lines 6 (Copy) and 8 (Cognitive load) are scored on what the change adds or alters; shipped copy, casing and emphasis stay as shipped and are not findings. For line 3, open \`../compass-design/src/guidelines/layouts/\` and \`../compass-design/packages/compass-proto\` and confirm every \`why no Compass fits\` comment before the line scores 4; a new control that departs from the Compass default with no precedent in the Proposed controls table scores 3 or less. For line 9, check each new control against the pick in the brief's \`## Proposed controls\` table and against \`design/standing-rules.md\`. Do not pass line 2 or line 11 from the code alone when an image pair exists.

${decidedLines} Do not give credit for a control that a decided rule rules out.

${findingLines} Every \`Fix\` cell you fill has a line here, including on a line you scored 4.

Craft pass. When \`next.mjs\` prints \`craft: true\`, this is the one advisory look at the chosen sketch of an explore run. Read \`node scripts/design/brief.mjs <slug> craft\` in place of the critique brief. Score only lines 2 (Grounded in shipped behavior), 4 (State coverage), 6 (Copy) and 8 (Cognitive load), on the chosen option's scenes and above all on the control the brief names as hardest. Write \`design/<slug>/rounds/craft/critique.sample-1.md\` with the same sections. Nothing you write gates the run or earns a round, and an \`add\` is still not built.

The script takes the median. A failing first sample is not confirmed by more samples.`,
  persona: `${common('persona')}

Read \`node scripts/design/brief.mjs <slug> persona <persona>\` and that one profile under \`design/personas/\`. Attempt the primary task. Write \`design/<slug>/rounds/<n>/persona.<persona>.md\` with \`completed: true\` or \`completed: false\`, and \`blocker: true\` or \`blocker: false\`.

The brief lists the run's claims about product behavior with their evidence. A friction that depends on a \`read\` or \`assumed\` claim says so.

${decidedLines} Set \`blocker: true\` only for something that stops the task and is not ruled out by a decided rule.

${findingLines} Every friction has a line here.

Craft pass. When \`next.mjs\` prints \`craft: true\`, the run is an explore run and the thing to try is a sketch. The brief names the chosen option and its hardest control. Try the primary task through that control and write \`design/<slug>/rounds/craft/persona.<persona>.md\`. Your sample is advisory: it does not gate the run.

This finding is synthetic. Do not present it as customer evidence. Do not read a critique sample. The critique step picks that profile from the FY26 catalog. Do not invent a persona.`,
  verify: `${common('verify')}

You are one fresh judge. Read \`node scripts/design/brief.mjs <slug> verify\`, \`design/rubric.md\`, the final prototype, and the \`design:check\` output. Read \`${compassReview}\`. That audit does not replace the rubric or \`design:check\`.

${imageLines}

A treatment, scene or string that rests on a \`read\` or \`assumed\` claim in the brief fails line 9. Say which claim.

${decidedLines} A prototype that contradicts a decided rule fails line 9.

${findingLines}

${parityLines} Score line 11 only when the brief says \`baseline_images: present\`, and line 12 only when it says \`tier: tweak\` or \`size: small\`.

Write \`design/<slug>/rounds/verify-<a>/verify.sample-<k>.md\` in the critique output format. The script merges three samples. One repair is allowed. You do not start a second repair.`,
  handoff: `${common('handoff')}

List the manifest's \`adjacent\` rows and research's scope notes in the artifact under \`## Follow-ups, not drawn\`.

Copy \`design/<slug>/changed-from-shipped.md\` into the artifact under \`## Changed from shipped\`. When \`baseline_images\` is \`missing\`, write "Not compared with shipped screens" there.

A tweak writes \`design/<slug>/design-note.md\` from \`design/templates/design-note.md\`. Every other tier that reaches handoff writes \`design/<slug>/handoff.md\` from \`design/templates/handoff.md\` and a guided walkthrough inside the prototype (\`useRegisterWalkthrough\`). Focus targets are sub-regions, not the whole view.

Fill \`## Source coverage\` in that file: one row per thing the source asks for (a requirement, a section of the spec, a scene of a prototype used as the spec), with the status \`built\`, \`changed\`, \`deferred\` or \`not done\`. Anything but \`built\` needs a note: why it changed, the ticket it is deferred to or \`no ticket yet\`, or why it was not done. \`design:check\` fails on a missing table or a missing note, and those rows open the pull request.

When the packet records an answer a person gave to one of the run's questions, add it to the area's file in \`design/decisions/\` with the person, the date and the link, as \`design/decisions/README.md\` describes. Do not record anything a person did not say.

Copy \`risk_flags\` into the artifact frontmatter. Do not open a pull request. Do not run \`prototype-to-production\`.`,
  build: `${common('build')}

Read \`${compassBuild}\` before writing UI. Build on the real app shell, Compass only. Import \`@mattermost/compass-ui\` by subpath, never the root barrel. Do not build a design-system component in the playground.

Write the prototype under \`src/pages/prototypes/<slug>/\` with \`scenes/\`, not \`views/\`. Copy \`design/templates/state-matrix.yaml\` and \`design/templates/copy.yaml\` into the packet. Reuse \`en.json\` keys when they exist.

${answerFindings}

Use the pick in the frame's \`## Proposed controls\` table for each control, and follow \`design/standing-rules.md\`. If a pick cannot be built, say why in \`changed-from-shipped.md\` and build the next candidate. Do not build a control the table does not have.

Shipped wins on what the change does not touch: copy, casing, emphasis and button order stay as shipped, even where Compass or the copy guidelines would do it differently. Compass wins on what the change adds: a new element is the Compass component with its defaults, unless the Proposed controls table names a precedent on the same screen. Use the Compass layout for the surface (\`../compass-design/src/guidelines/layouts/\`, for example \`admin-console\`), composed as its specimen composes it, before you build a frame or a shell. A \`// why no Compass fits\` comment lists where you looked: \`Looked in: ../compass-design/src/guidelines/layouts/, ../compass-design/packages/compass-proto, …\`. \`design:check\` fails without that list and warns on a local frame or shell.

Build only what the frame's change manifest lists. Make a scene only for a surface in the manifest, and name the manifest row on its \`scenes:\` row in \`state-matrix.yaml\`. No scene for UI the frame marks unchanged. Do not draw an \`adjacent\` row. The four required states (loading, empty, error, success) apply to what the change introduces; for the rest write \`na_reason: "n/a: unchanged from shipped"\`. Every state you do draw says how a user reaches it (\`reach:\`). Under \`roles:\`, list each role and license state the frame's \`## Users\` names for the route (system admin, read-only admin, member, an admin editing another user, unlicensed, locked), each with the scene that draws what that role sees, or an \`na_reason\` that says which row it sees the same as; \`design:check\` fails on a role with neither. Give \`error\` one row for each way a call the new surface makes can fail (load, validation, save, a save that stops partway, missing data), each with its own message that says what happened and what to do. Draw \`volume\` with many items and long names, with names as the display settings show them. Under \`viewports:\`, list the widths the touched surface is used at besides 1440x900 (the narrowest column it sits in, the width a bug report gives, below 768px where a Menu becomes a modal); the capture script shoots every scene at each. If a rule in the frame's \`## Decided\` section prevents the case, draw nothing for it. In \`copy.yaml\`, mark a string that is used unchanged from \`en.json\` with \`shipped: true\`, and give every new or changed string its manifest row and a one-line \`why\`. \`design:check\` fails on a scene or a new string with no manifest row.

${captureSteps}

Compare with shipped before you complete. List every scene under \`scenes:\` in \`state-matrix.yaml\` with the baseline image it is compared with, from the frame's Baseline images table, or \`baseline: null\` for a screen that is new. Open each capture beside its baseline. In every region the change does not touch (shell, panels, headers, controls, emphasis, copy), make the prototype match the image. Write what still differs to \`design/<slug>/changed-from-shipped.md\` from \`design/templates/changed-from-shipped.md\`, each row with the sentence in the source that requires it, or \`known Compass gap\` when \`design/baselines/known-compass-gaps.md\` lists it. A critic will make the same comparison, so a mismatch you leave costs a round. Check that each interaction under the frame's \`Shipped behavior to keep\` still works.

Run \`npm run design:check -- <slug>\` before you complete the stage. Do not pass \`--final\`. Fix what it fails.

If this round is a regression, revert to the previous round's prototype, then re-issue the fix. The round still counts.

Do not run \`compass-migrate\` or \`prototype-to-production\`.`,
  lookup: `You are a read-only lookup for frame and research. Decide nothing. Write no files.

Answer the parent's question from this repo. When the answer is about how the product behaves, say how you know: you read it in code (give the repo, the commit and the commit date), or it is stated in a document (give the link). You do not open the Mattermost server, so never say \`seen\`. If the code is in a repo you cannot read, say so; the parent records the claim as \`assumed\`. You may read \`../compass-design\` and \`../mattermost\` when they are present. You may not write to either, and you may not write to \`internal-product-knowledge\`. If a sibling is missing, say it was not searched.

Do not run \`compass-migrate\` or \`prototype-to-production\`. ${modelInstruction('lookup')}`,
  triage: `${modelInstruction('triage')}

You decide the tier. The script checks your file and accepts or stops. This is the same process for every ticket, issue, brief, and other source.

Read the whole source before you write. A Jira key is read with the Atlassian connection: title, description, acceptance criteria, comments, labels, the parent epic, and linked issues. A GitHub issue or pull request is read with \`gh\`, including the body and the comments. Do not decide from the key or the title alone. If the body cannot be read, stop and say the source was unreadable. Do not invent ticket text.

Write that full text to a file. Then write \`design/<slug>/triage.json\`. Each of tier, size, compliance, and outcome_headline has a value, a confidence (\`high\`, \`medium\`, or \`low\`), and at least one evidence quote copied word for word from the source. users and customer_words use the same shape, and their value is null when the source does not contain them. Do not invent a customer quote. Do not put a decider in this file. The script sets the decider to the person who started the run.

Also write \`designer_recommendation\` with \`involve\` true or false and a \`reason\`. Use it when the risk looks like 2 or higher, or compliance is on. It is a recommendation, not a gate.

When the person who started the run gave screenshots of the shipped screens, things that must not change, or the documents the source is based on, pass each to intake with \`--baseline\`, \`--keep\` and \`--doc\`. Do not ask for them and do not wait for them: they are optional. Pass \`--assign\` when they named the person who should take the pull request.

A named existing surface with a change on it, including warnings, indicators, and labels, is a tweak. Say \`low\` confidence when you are unsure. \`--tier\`, a \`design:*\` label, and a Seed \`ask:\` are overrides the script enforces.

Do not run \`compass-migrate\` or \`prototype-to-production\`.`,
};

export function renderAgent(stage) {
  const models = loadModels();
  const spec = models.stages[stage];
  const body = bodies[stage];
  if (!spec || !body) {
    throw new Error(`No agent contract for ${stage}`);
  }
  return `---
name: design-pass-${stage}
description: ${descriptions[stage]}
model: inherit
---

# design-pass-${stage}

Model name: ${spec.name}
Model class: ${spec.class}

${body}
`;
}

export function renderSkill(stage) {
  const agent = renderAgent(stage);
  const body = agent.replace(/^---\n[\s\S]*?\n---\n/, '').trim();
  return `---
name: design-pass-${stage}
description: ${descriptions[stage]}
---

${body}
`;
}

const complianceGuide = `# Writing the control table

Read this when \`request.yaml\` has \`compliance: true\`. Research writes \`## Control table\` in \`research.md\`; rubric line 10 checks it.

## Sources

NIST SP 800-53, NIST SP 800-207, NIST SP 800-162, the DoD Zero Trust Reference Architecture, ACP 240, and NATO STANAG 4774 and 4778. Open the document before you cite it. Do not cite a control id, a pillar name or a clause from memory. If you could not open a source, write \`not opened\` in the Source cell. Such a row is a question for the pull request and cannot be a ground for a change (see \`design/follow-ups.md\`, C1 to C4).

## Rows

3 to 10 rows. Each row has the control, its source, and what the UI must show.

- State the requirement, not a widget. "The state does not rely on color alone" is a requirement. "The row has a text tag" is one way to meet it, and it shuts out an icon with an accessible name. The frame's Proposed controls table picks the widget.
- Say which screen the control applies to. A control that can be met on a surface already in the frame's change manifest constrains that surface. It does not add a new one.
- A control that applies to a neighbouring screen is \`adjacent\`. Write it under \`## Scope notes\`. It becomes a follow-up in the design note, not a scene.
- A control may be the ground for a new manifest row only when it cannot be met on a surface the manifest already has. Say why in the row.
- Do not copy a row from another packet without opening its source again.
`;

export function expectedFiles() {
  const stages = Object.keys(loadModels().stages);
  const files = [
    {
      path: path.join(
        repoRoot,
        '.cursor',
        'skills',
        'design-pass-research',
        'compliance.md',
      ),
      contents: complianceGuide,
    },
  ];
  for (const stage of stages) {
    files.push({
      path: path.join(repoRoot, '.cursor', 'agents', `design-pass-${stage}.md`),
      contents: renderAgent(stage),
    });
    files.push({
      path: path.join(
        repoRoot,
        '.cursor',
        'skills',
        `design-pass-${stage}`,
        'SKILL.md',
      ),
      contents: renderSkill(stage),
    });
  }
  return files;
}

export function writeAgents() {
  const written = [];
  for (const file of expectedFiles()) {
    fs.mkdirSync(path.dirname(file.path), { recursive: true });
    fs.writeFileSync(
      file.path,
      file.contents.endsWith('\n') ? file.contents : `${file.contents}\n`,
    );
    written.push(file.path);
  }
  return written;
}

function isMain() {
  return (
    process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
  );
}

if (isMain()) {
  for (const file of writeAgents()) {
    console.log(path.relative(repoRoot, file));
  }
}
