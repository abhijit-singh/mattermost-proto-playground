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
    'Design Pass prototype critic. Scores one fresh sample of the 10-line rubric.',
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

const followRules = `Follow \`design/standing-rules.md\`.`;

const startsFrom = `Start each new control or message from its manifest row's Starts from.`;

const judgeRules = `Read \`design/standing-rules.md\`. A broken rule goes in the Fix cell of the line it affects. It is not, on its own, a reason to fail the round.`;

const openFindings = `If \`design/<slug>/open-findings.md\` exists, read it before you change anything. Each item is a reviewer's suggestion, not a task. Take it when it fits the frame and the chosen option and makes the design better; otherwise leave it.`;

const manifestAdds = `An \`add:\` you take must fit a surface already in the change manifest. Leave one that needs a new surface.`;

const reviewScope = `Review only what the brief's \`## Review scope\` lists. Shipped parts outside it get no score and no fix. If the change broke or altered one, say so on line 2.`;

const bodies = {
  frame: `${common('frame')}

Write \`design/<slug>/frame.md\` from \`design/templates/frame.md\`. Cover the problem, the outcome headline and measure, the users, what ships today with \`path:line\`, the baseline map, the Compass components in play, the assumptions, the risk flags, and open questions. Give each open question the answer the run goes with.

When the source poses a choice between plans ("A or B"), say under \`## Users\` who each plan is for and what each would lose under the other plan. Don't assume the answer is one plan or the other.

Fill \`## Baseline images\` with one row per screen the change touches, in the state the feature is for, not the nearest screen you could find. Save the images in \`design/<slug>/baselines/\`. If there is none, complete with \`--set baseline_images=missing\`; otherwise \`--set baseline_images=present\`. Under \`## Shipped behavior to keep\`, list the interactions and strings on those screens, each with \`path:line\` or its \`en.json\` key.

Under \`## Missing inputs\`, name each input the run needed and didn't have, and what you used in its place. Never guess what an unopened document says.

Keep any outcome, users, customer words, or decider already copied from the source. Do not replace them.

Fill \`## Change manifest\` with one row for each thing the run will change. It caps the scope: build and explore draw nothing else, so leave out what the source does not ask for. Go beyond the source only on a \`compliance:\` or \`3x:\` ground. Anything else you would add is an open question, not a row. A compliance point or shipped bug next to the change is an \`adjacent\` row, and it is not drawn. For a row that adds a control or message, fill Starts from with the nearest existing pattern on that screen (\`path:line\`), or \`none on this screen\`.

${followRules}

Complete the stage with \`--set prototype=scenes\` or \`--set prototype=none\`, and \`--set risk_flags=\` using only keys from \`design/risk.yaml\`.

Use the \`design-pass-lookup\` subagent for read-only questions. This stage does not build.`,
  research: `${common('research')}

Write \`design/<slug>/research.md\` from \`design/templates/research.md\`. Cover prior decisions, Seeds, earlier Figma reached through links, the last 2–3 releases on the surface, sibling work, and outside precedent.

Copy the lines under \`## Area decisions\` in \`design/standing-rules.md\` that apply to this surface into \`## Prior decisions\`. Note a shipped precedent the frame's Starts from missed.

When \`request.yaml\` has \`compliance: true\`, add \`## Control table\` with 3 to 10 controls drawn from NIST 800-53, 800-207, 800-162, DoD Zero Trust, ACP 240, and NATO STANAG. Rubric line 10 checks that table. A row states the requirement ("doesn't rely on color alone"), not a widget ("has a text tag"). A control that applies to a neighbouring screen is an \`adjacent\` manifest row, not a new scene.

You may mark the frame invalid once with \`--set frame_invalid=true\`. A second invalidation escalates. The script counts it.

Use \`design-pass-lookup\` for read-only questions. If a sibling repo is missing, say it was not searched. This stage does not build.`,
  explore: `${common('explore')}

Write \`design/<slug>/options.md\` from \`design/templates/options.md\`. Two or three options, differing in interaction model, not in styling. One of them may combine two others, for example one setting whose off state is the other plan. Each option has an \`After-flow\`, a precedent or a reason for novelty, a Compass component map, and the roadmap doors it opens or closes.

${followRules} ${startsFrom}

${openFindings} ${manifestAdds}

Set \`--set explorer_pick=<option id>\` to the option you would take forward.

On an explore-tier run, put sketches in \`src/pages/prototypes/<slug>-options/\`, only for surfaces in the frame's change manifest. Do not build the product prototype.

On a refine, change only the option \`next.mjs\` named. Keep its interaction model. Copy the other options under \`## Compared options\`.

Use \`design-pass-lookup\` for read-only questions.`,
  'critique-options': `${common('critique-options')}

You are one fresh sample. Do not read another sample, the explorer's recommendation, or a previous critique.

Read \`design/rubric-options.md\` and score every option. Write \`design/<slug>/rounds/options-<n>/critique-options.sample-<k>.md\` in the output format in that rubric, including \`send_back_to\` and \`recommended\`.

${judgeRules}

You do not merge and you do not pick the option the run will build. The script takes the median.`,
  critique: `${common('critique')}

You are one fresh sample. Read \`node scripts/design/brief.mjs <slug> critique\`, \`design/rubric.md\`, the prototype, the screenshots, and \`state-matrix.yaml\`. Do not read the other options, \`persona.md\`, or an earlier critique.

Read \`${compassReview}\` and audit the prototype with it. That audit does not replace the rubric or \`design:check\`.

Write \`design/<slug>/rounds/<n>/critique.sample-<k>.md\` in the output format in \`design/rubric.md\`. Quote the anchor nearest the score. If screenshots are missing, say so in the evidence. Do not invent a screenshot.

${reviewScope} ${judgeRules}

The script takes the median. A failing first sample is not confirmed by more samples.`,
  persona: `${common('persona')}

Read \`node scripts/design/brief.mjs <slug> persona <persona>\` and that one profile under \`design/personas/\`. Attempt the primary task. Write \`design/<slug>/rounds/<n>/persona.<persona>.md\` with \`completed: true\` or \`completed: false\`, and \`blocker: true\` or \`blocker: false\`.

This finding is synthetic. Do not present it as customer evidence. Do not read a critique sample. The critique step picks that profile from the FY26 catalog. Do not invent a persona.`,
  verify: `${common('verify')}

You are one fresh judge. Read \`node scripts/design/brief.mjs <slug> verify\`, \`design/rubric.md\`, the final prototype, and the \`design:check\` output. Read \`${compassReview}\`. That audit does not replace the rubric or \`design:check\`.

${reviewScope} ${judgeRules}

Write \`design/<slug>/rounds/verify-<a>/verify.sample-<k>.md\` in the critique output format. The script merges three samples. One repair is allowed. You do not start a second repair.`,
  handoff: `${common('handoff')}

A tweak writes \`design/<slug>/design-note.md\` from \`design/templates/design-note.md\`. Every other tier that reaches handoff writes \`design/<slug>/handoff.md\` from \`design/templates/handoff.md\` and a guided walkthrough inside the prototype (\`useRegisterWalkthrough\`). Focus targets are sub-regions, not the whole view.

Copy \`risk_flags\` into the artifact frontmatter. Do not open a pull request. Do not run \`prototype-to-production\`.`,
  build: `${common('build')}

Read \`${compassBuild}\` before writing UI. Build on the real app shell, Compass only. Import \`@mattermost/compass-ui\` by subpath, never the root barrel. Do not build a design-system component in the playground.

Write the prototype under \`src/pages/prototypes/<slug>/\` with \`scenes/\`, not \`views/\`. Copy \`design/templates/state-matrix.yaml\` and \`design/templates/copy.yaml\` into the packet. Reuse \`en.json\` keys when they exist.

Make a scene only for a surface in the frame's change manifest, and name its row on the scene's \`scenes:\` entry in \`state-matrix.yaml\`. Do not draw an \`adjacent\` row. The four required states apply to what the change introduces; for the rest write \`na_reason: "n/a: unchanged from shipped"\`. Every other required state is present or \`n/a\` with a reason.

${followRules} ${startsFrom}

${openFindings} ${manifestAdds}

When \`baseline_images\` is \`present\`, name each capture in \`design/<slug>/screenshots/\` after its baseline's screen in kebab case (\`<screen>.png\` or \`<screen>-<state>.png\`), compare it with that baseline before you complete, and fix any shipped region that changed outside the manifest.

Run \`npm run design:check -- <slug>\` before you complete the stage. Do not pass \`--final\`. Fix what it fails.

If this round is a regression, revert to the previous round's prototype, then re-issue the fix. The round still counts.

Do not run \`compass-migrate\` or \`prototype-to-production\`.`,
  lookup: `You are a read-only lookup for frame and research. Decide nothing. Write no files.

Answer the parent's question from this repo. You may read \`../compass-design\` and \`../mattermost\` when they are present. You may not write to either, and you may not write to \`internal-product-knowledge\`. If a sibling is missing, say it was not searched.

Do not run \`compass-migrate\` or \`prototype-to-production\`. ${modelInstruction('lookup')}`,
  triage: `${modelInstruction('triage')}

You decide the tier. The script checks your file and accepts or stops. This is the same process for every ticket, issue, brief, and other source.

Read the whole source before you write. A Jira key is read with the Atlassian connection: title, description, acceptance criteria, comments, labels, the parent epic, and linked issues. A GitHub issue or pull request is read with \`gh\`, including the body and the comments. Do not decide from the key or the title alone. If the body cannot be read, stop and say the source was unreadable. Do not invent ticket text.

Write that full text to a file, with any document links from the kickoff message copied into it. Save any screenshots attached to the kickoff message in \`design/<slug>/baselines/\`. Then write \`design/<slug>/triage.json\`. Each of tier, size, compliance, and outcome_headline has a value, a confidence (\`high\`, \`medium\`, or \`low\`), and at least one evidence quote copied word for word from the source. users and customer_words use the same shape, and their value is null when the source does not contain them. Do not invent a customer quote. Do not put a decider in this file. The script sets the decider to the person who started the run.

Also write \`designer_recommendation\` with \`involve\` true or false and a \`reason\`. Use it when the risk looks like 2 or higher, or compliance is on. It is a recommendation, not a gate.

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

export function expectedFiles() {
  const stages = Object.keys(loadModels().stages);
  const files = [];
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
