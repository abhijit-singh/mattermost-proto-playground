import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { after, test } from 'node:test';
import { emitPacket } from '../emit.mjs';
import { nowIso, packetDir, readText, saveRequest } from '../lib.mjs';
import { planNext } from '../next.mjs';

const made = [];

function packet(name, request, files = {}) {
  const slug = `zz-test-${name}-${process.pid}`;
  made.push(packetDir(slug));
  saveRequest(slug, {
    slug,
    title: `Test ${name}`,
    tier: 'explore',
    mode: 'autopilot',
    started_at: nowIso(),
    outcome_headline: 'Admins see which policies need updating',
    decider: 'Test Person',
    risk_score: 1,
    approval_required: 'pm-or-eng',
    stage_frame: 'complete',
    stage_research: 'complete',
    stage_explore: 'complete',
    needs_confirmation: [],
    ...request,
  });
  for (const [file, text] of Object.entries(files)) {
    const full = path.join(packetDir(slug), file);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, text);
  }
  return slug;
}

const optionsFiles = {
  'options.md': '# Options\n\n## Option A\n\n### After-flow\n\nOne step.\n',
  'critique-options.md':
    '# Options critique: x, round 1\n\n## Option A\n\n| # | Line | Median |\n|---|---|---|\n| 1 | Answers the frame | 3 |\n\npreferred: A\ndecision: escalate\n',
  'rounds/options-1/critique-options.sample-1.md': 'sample',
  'rounds/options-1/critique-options.sample-2.md': 'sample',
  'rounds/options-1/critique-options.sample-3.md': 'sample',
};

const escalated = {
  options_round: 1,
  options_decision: 'escalate',
  options_applied: false,
  options_reason: 'No option is eligible and no legal back-edge remains.',
};

after(() => {
  for (const dir of made) {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('an explore escalate with options opens one draft PR', () => {
  const slug = packet('with-options', escalated, optionsFiles);
  const step = planNext(slug);
  assert.equal(step.stop, 'escalate');
  assert.equal(step.prs, 1);
  assert.equal(step.targets, 'playground');
  const body = readText(path.join(packetDir(slug), 'emit', 'pr-body.md'));
  assert.match(body, /^# Options sketch \(draft\): Test with-options/);
  assert.match(body, /Nothing is selected\.\*\* The run stopped: No option/);
  assert.match(body, /\| 1 \| Answers the frame \| 3 \|/);
  assert.doesNotMatch(body, /preferred:/);
  assert.match(body, /## Needs confirmation/);
  assert.equal(planNext(slug).prs, 1);
  planNext(slug);
  const log = readText(path.join(packetDir(slug), 'log.md'));
  assert.equal(log.match(/emit options sketch/g).length, 1);
});

test('an explore escalate without options opens no PR', () => {
  const slug = packet('no-options', escalated, {
    'critique-options.md': '# Options critique: x, round 1\n',
    'rounds/options-1/critique-options.sample-1.md': 'sample',
    'rounds/options-1/critique-options.sample-2.md': 'sample',
    'rounds/options-1/critique-options.sample-3.md': 'sample',
  });
  const step = planNext(slug);
  assert.equal(step.stop, 'escalate');
  assert.equal(step.prs ?? 0, 0);
});

test('a prototype escalate opens no PR', () => {
  const slug = packet(
    'prototype',
    { ...escalated, tier: 'prototype' },
    optionsFiles,
  );
  const step = planNext(slug);
  assert.equal(step.stop, 'escalate');
  assert.equal(step.prs ?? 0, 0);
});

test('an explore run with a chosen option opens one draft PR', () => {
  const slug = packet(
    'chosen',
    {
      chosen_option: 'A',
      chosen_by: 'sole-eligible',
      stage_critique_options: 'complete',
      check_ran: true,
      check_ok: true,
    },
    optionsFiles,
  );
  const complete = emitPacket(slug);
  assert.equal(complete.prs, 1);
  assert.equal(complete.draft, true);
  const body = readText(path.join(packetDir(slug), 'emit', 'pr-body.md'));
  assert.match(body, /Chosen option: A \(sole-eligible\)/);
  const step = planNext(slug);
  assert.equal(step.stop, 'emit');
  assert.equal(step.prs, 1);
  assert.equal(step.targets, 'playground');
});
