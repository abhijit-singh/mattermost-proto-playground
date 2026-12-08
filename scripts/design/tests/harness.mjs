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
