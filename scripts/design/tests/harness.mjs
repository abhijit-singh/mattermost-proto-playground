import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import {
  STRUCTURED_SINCE,
  parseYaml,
  prototypeHash,
  repoRoot,
  stringifyYaml,
} from '../lib.mjs';

export const tests = [];
const roots = [];

export function test(name, fn) {
  tests.push({ name, fn });
}

const BASE_REQUEST = {
  title: 'Fixture',
  tier: 'tweak',
  size: 'small',
  rounds_max: 2,
  compliance: false,
  mode: 'gated',
  prototype: 'scenes',
  risk_flags: [],
  risk_score: 0,
  outcome_headline: 'Admins see which policy uses a deleted attribute',
  decider: 'Test Starter',
  design_pass_version: STRUCTURED_SINCE,
};

function writeFiles(dir, files) {
  for (const [name, content] of Object.entries(files)) {
    if (content == null) {
      continue;
    }
    const file = path.join(dir, name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(
      file,
      typeof content === 'string'
        ? content
        : `${JSON.stringify(content, null, 2)}\n`,
    );
  }
}

// A throwaway work root holding one packet, and a prototype when files are given.
export function fixture({
  slug = 'fixture',
  request = {},
  packet = {},
  proto,
}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'design-pass-'));
  roots.push(root);
  const merged = { slug, ...BASE_REQUEST, ...request };
  const dir = path.join(root, 'design', slug);
  writeFiles(dir, { 'request.yaml': stringifyYaml(merged), ...packet });
  const protoSlug = merged.tier === 'explore' ? `${slug}-options` : slug;
  const protoDir = path.join(root, 'src', 'pages', 'prototypes', protoSlug);
  if (proto) {
    writeFiles(protoDir, proto);
  }
  return { root, slug, dir, protoDir };
}

const FRAME_SECTIONS = {
  'Baseline images': `| Screen | Image | Source | Date | Role and object |
| --- | --- | --- | --- | --- |
| Policy list | \`design/baselines/abac/policy-list.png\` | kickoff | 2026-12-08 | System admin, one policy |

Kinds of object:

| Kind | Image or sample |
| --- | --- |
| Policy with a deleted attribute | sample in the prototype data |`,
  'Shipped behavior to keep': `| Screen | Interaction or string | Where | Fate |
| --- | --- | --- | --- |
| Policy list | A row click opens the policy | policies.tsx:40 | kept |`,
  Decided: `| Rule | From |
| --- | --- |
| AP3 The delete confirmation stays as shipped | design/decisions/access-policies.md |`,
  Claims: `| ID | Claim | Evidence | Where and when |
| --- | --- | --- | --- |
| C1 | A deleted attribute stays in the policy's rules | seen | baseline policy-editor.png, 2026-12-08 |`,
  'Change manifest': `| ID | Surface | Element | Change | Required by | Ground | Cost |
| --- | --- | --- | --- | --- | --- | --- |
| M1 | Policy list | Policy row | Warning icon with a tooltip | "Highlight it in the policy" | source | |
| M2 | Policy editor | Rule row | Notice above the rules | "Highlight it in the policy" | source | |`,
  'Missing inputs': 'None.',
  'Proposed controls': `| Control | Manifest | Nearest existing | Candidates | Pick | Why |
| --- | --- | --- | --- | --- | --- |
| Deleted attribute marker | M1 | Status icons in the list, policies.tsx:88 | icon with a tooltip; tag; row notice | icon with a tooltip | Lightest signal an admin will notice in a list |`,
};

// A frame.md that passes every frame check; pass a section to replace or null to drop it.
export function frameMd(overrides = {}) {
  const { Problem = 'Admins cannot tell.', ...sections } = {
    ...FRAME_SECTIONS,
    ...overrides,
  };
  const body = Object.entries(sections)
    .filter(([, text]) => text != null)
    .map(([heading, text]) => `## ${heading}\n\n${text}\n`)
    .join('\n');
  return `# Frame\n\n## Problem\n\n${Problem}\n\n${body}`;
}

// A packet whose frame stage is complete, with the baseline image on disk.
export function framed({ request = {}, frame = {}, packet = {}, proto } = {}) {
  const made = fixture({
    request: {
      stage_frame: 'complete',
      baseline_images: 'present',
      ...request,
    },
    packet: { 'frame.md': frameMd(frame), ...packet },
    proto,
  });
  writeFiles(made.root, { 'design/baselines/abac/policy-list.png': 'png' });
  return made;
}

export const SCENES_TS = `export const SCENES = [
  { id: 'list', label: 'List' },
  { id: 'detail', label: 'Detail' },
];
`;

export const MATRIX_YAML = `scenes:
  - id: list
    manifest: M1
    baseline: design/baselines/abac/policy-list.png
  - id: detail
    manifest: M2
    baseline: null
roles:
  - id: system-admin
    scene: list
    na_reason: null
states:
  - id: loading
    required: true
    scene: null
    na_reason: "n/a: unchanged from shipped"
`;

export const CHANGED_MD = `# Changed from shipped

| Screen | Difference | Required by |
| --- | --- | --- |
| Policy list | A warning icon on the row | "Highlight it in the policy" |
`;

// A framed packet whose build is complete and captured, passing every check.
export function builtPacket({
  request = {},
  frame,
  packet = {},
  capture,
  proto = {},
} = {}) {
  const made = framed({
    request: { stage_build: 'complete', ...request },
    frame,
    packet: {
      'state-matrix.yaml': MATRIX_YAML,
      'copy.yaml': 'strings: []\n',
      'changed-from-shipped.md': CHANGED_MD,
      ...packet,
    },
    proto: { 'fixtureScenes.ts': SCENES_TS, ...proto },
  });
  if (capture !== null) {
    writeFiles(made.dir, {
      'screenshots/capture.json': {
        captured_at: '2026-12-08T00:00:00Z',
        source_hash: prototypeHash(made.protoDir),
        route: '/prototypes/fixture',
        viewports: ['1440x900'],
        scenes: [
          { id: 'list', label: 'List' },
          { id: 'detail', label: 'Detail' },
        ],
        images: [
          { file: 'list.png', scene: 'list', state: null, kind: 'view' },
          { file: 'detail.png', scene: 'detail', state: null, kind: 'view' },
        ],
        checks: { unclickable: [], notes_in_frame: [], switcher_covered: [] },
        ...capture,
      },
    });
  }
  return made;
}

export const IMAGE_LINES =
  '- list.png: the policy table\n- detail.png: the policy editor';

// Three review samples for one round, each with the given body after the scores.
export function samples(made, folder, prefix, lines, tail, scores = {}) {
  const rows = lines
    .map((id) => `| ${id} | line | ${scores[id] ?? 4} | seen |`)
    .join('\n');
  const files = {};
  const findings = /^## Findings/m.test(tail)
    ? ''
    : '\n## Findings\n\n- none\n';
  for (const sample of [1, 2, 3]) {
    files[`rounds/${folder}/${prefix}${sample}.md`] =
      `# Sample ${sample}\n\n| # | Line | Score | Evidence |\n|---|---|---|---|\n${rows}\n\n${tail}\n${findings}`;
  }
  writeFiles(made.dir, files);
}

export function addToPacket(made, files) {
  writeFiles(made.dir, files);
}

// A stand-in for the sibling clones, so tests do not depend on what is checked out beside the repo.
export function siblings({ strings = null, layouts = [] } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'design-pass-siblings-'));
  roots.push(root);
  if (strings) {
    writeFiles(root, {
      'mattermost/webapp/channels/src/i18n/en.json': Object.fromEntries(
        Object.entries(strings).map(([key, text]) => [
          key,
          { defaultMessage: text, description: '' },
        ]),
      ),
    });
  }
  for (const layout of layouts) {
    fs.mkdirSync(
      path.join(root, 'compass-design/src/guidelines/layouts', layout),
      { recursive: true },
    );
  }
  return {
    DESIGN_PASS_MATTERMOST: path.join(root, 'mattermost'),
    DESIGN_PASS_COMPASS: path.join(root, 'compass-design'),
  };
}

const NO_SIBLINGS = siblings();

export function run(script, args, root, env = NO_SIBLINGS) {
  const result = spawnSync(
    process.execPath,
    [path.join(repoRoot, 'scripts', 'design', script), ...args],
    {
      encoding: 'utf8',
      env: { ...process.env, ...env, DESIGN_PASS_WORK_ROOT: root },
    },
  );
  return {
    status: result.status,
    out: `${result.stdout}${result.stderr}`,
  };
}

// The next step the state machine would take, and the request it leaves behind.
export function plan(made) {
  const script = `import { planNext } from ${JSON.stringify(
    pathToFileURL(path.join(repoRoot, 'scripts', 'design', 'next.mjs')).href,
  )}; console.log(JSON.stringify(planNext(${JSON.stringify(made.slug)})));`;
  const result = spawnSync(
    process.execPath,
    ['--input-type=module', '-e', script],
    {
      encoding: 'utf8',
      env: { ...process.env, DESIGN_PASS_WORK_ROOT: made.root },
    },
  );
  if (result.status !== 0) {
    throw new Error(result.stderr || result.stdout);
  }
  return {
    step: JSON.parse(result.stdout.trim().split('\n').pop()),
    request: parseYaml(read(made.dir, 'request.yaml')),
  };
}

export function read(dir, name) {
  return fs.readFileSync(path.join(dir, name), 'utf8');
}

export async function runAll() {
  let failed = 0;
  for (const { name, fn } of tests) {
    try {
      const note = await fn();
      console.log(`${name}: ${note || 'ok'}`);
    } catch (error) {
      failed += 1;
      console.error(`${name}: FAIL\n${error.stack}`);
    }
  }
  for (const root of roots) {
    fs.rmSync(root, { recursive: true, force: true });
  }
  return failed;
}
