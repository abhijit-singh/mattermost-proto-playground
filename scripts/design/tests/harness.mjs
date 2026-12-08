import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { STRUCTURED_SINCE, repoRoot, stringifyYaml } from '../lib.mjs';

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
  'Shipped behavior to keep': `| Screen | Interaction or string | Where |
| --- | --- | --- |
| Policy list | A row click opens the policy | policies.tsx:40 |`,
};

// A frame.md that passes every frame check; pass a section to replace or null to drop it.
export function frameMd(overrides = {}) {
  const sections = { ...FRAME_SECTIONS, ...overrides };
  const body = Object.entries(sections)
    .filter(([, text]) => text != null)
    .map(([heading, text]) => `## ${heading}\n\n${text}\n`)
    .join('\n');
  return `# Frame\n\n## Problem\n\nAdmins cannot tell.\n\n${body}`;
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

export function addToPacket(made, files) {
  writeFiles(made.dir, files);
}

export function run(script, args, root) {
  const result = spawnSync(
    process.execPath,
    [path.join(repoRoot, 'scripts', 'design', script), ...args],
    {
      encoding: 'utf8',
      env: { ...process.env, DESIGN_PASS_WORK_ROOT: root },
    },
  );
  return {
    status: result.status,
    out: `${result.stdout}${result.stderr}`,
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
