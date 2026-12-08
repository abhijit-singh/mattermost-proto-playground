import assert from 'node:assert/strict';
import { repoRoot } from '../lib.mjs';
import { framed, read, run, test } from './harness.mjs';

function check(made) {
  return run('check.mjs', [made.slug], made.root);
}

test('a complete frame passes', () => {
  const made = framed();
  const result = check(made);
  assert.equal(result.status, 0, result.out);
});

test('frame cannot complete without saying whether baselines exist', () => {
  const made = framed({
    request: { stage_frame: 'active', baseline_images: null },
  });
  const args = [made.slug, 'complete', 'frame', '--set', 'prototype=scenes'];
  const refused = run('stage.mjs', args, made.root);
  assert.equal(refused.status, 1);
  assert.match(refused.out, /baseline_images=present/);
  const accepted = run(
    'stage.mjs',
    [...args, '--set', 'baseline_images=missing'],
    made.root,
  );
  assert.equal(accepted.status, 0, accepted.out);
});

test('check fails when baselines are claimed and none is listed', () => {
  const made = framed({
    frame: {
      'Baseline images':
        '| Screen | Image | Source | Date | Role and object |\n| --- | --- | --- | --- | --- |',
    },
  });
  const result = check(made);
  assert.equal(result.status, 1);
  assert.match(result.out, /Baseline images table has no row/);
});

test('check fails on a baseline image that is not in the shared set', () => {
  const row = (image, role = 'System admin') =>
    `| Screen | Image | Source | Date | Role and object |\n| --- | --- | --- | --- | --- |\n| Policy list | ${image} | kickoff | 2026-12-08 | ${role} |`;
  const outside = check(
    framed({ frame: { 'Baseline images': row('uploads/list.png') } }),
  );
  assert.match(outside.out, /is not under design\/baselines\//);
  const absent = check(
    framed({
      frame: { 'Baseline images': row('design/baselines/abac/none.png') },
    }),
  );
  assert.match(absent.out, /none\.png does not exist/);
  const noRole = check(
    framed({
      frame: {
        'Baseline images': row('design/baselines/abac/policy-list.png', ''),
      },
    }),
  );
  assert.match(noRole.out, /has no role and object/);
});

test('a run with no baseline says so at the top of the pull request', () => {
  const made = framed({
    request: {
      baseline_images: 'missing',
      check_ok: true,
      captures: 'unavailable',
      captures_reason: 'No browser could be started.',
    },
    frame: { 'Baseline images': 'None of the three sources has this screen.' },
  });
  assert.equal(check(made).status, 0);
  const result = run('emit.mjs', [made.slug], made.root);
  assert.equal(result.status, 0, result.out);
  const body = read(made.dir, 'emit/pr-body.md');
  assert.match(body, /Not compared with shipped screens/);
  assert.match(body, /rendered prototype was not captured/);
  assert.ok(body.indexOf('Not compared') < body.indexOf('Tier:'));
});

test('a packet from the earlier process version is not held to the new frame', () => {
  const made = framed({
    request: { design_pass_version: '2026-11-24.3' },
    frame: {
      'Baseline images': null,
      'Shipped behavior to keep': null,
      Decided: null,
      'Missing inputs': null,
      Claims: null,
      'Change manifest': null,
      'Proposed controls': null,
    },
  });
  assert.equal(check(made).status, 0);
});

const CONTROL_HEAD =
  '| Control | Manifest | Nearest existing | Candidates | Pick | Why |\n| --- | --- | --- | --- | --- | --- |';

test('a proposed control names its neighbour, its candidates and a pick', () => {
  const one = `${CONTROL_HEAD}\n| Deleted marker | M1 | | tag | | |`;
  const out = check(framed({ frame: { 'Proposed controls': one } })).out;
  assert.match(out, /"Deleted marker" names no nearest existing pattern/);
  assert.match(out, /"Deleted marker" needs two or three candidates/);
  assert.match(out, /"Deleted marker" has no pick/);
});

test('a frame says so when the change adds no control', () => {
  const empty = check(framed({ frame: { 'Proposed controls': CONTROL_HEAD } }));
  assert.match(empty.out, /Proposed controls has no row/);
  const none = check(
    framed({
      frame: { 'Proposed controls': 'None: the change only removes a column.' },
    }),
  );
  assert.equal(none.status, 0, none.out);
});

test('the research skill ships its compliance guide', () => {
  const guide = read(
    repoRoot,
    '.cursor/skills/design-pass-research/compliance.md',
  );
  assert.match(guide, /State the requirement, not a widget/);
});
