import assert from 'node:assert/strict';
import {
  IMAGE_LINES,
  builtPacket,
  read,
  run,
  samples,
  test,
} from './harness.mjs';

// The fixture is a tweak, so line 12 is scored too.
const TEN = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
const ELEVEN = [...TEN, 11];
const DIFFS = '## Differences from shipped\n\n- none';
const IMAGES = `## Images\n\n${IMAGE_LINES}`;

function check(made) {
  return run('check.mjs', [made.slug], made.root);
}

test('a built packet with its comparison passes', () => {
  const result = check(builtPacket());
  assert.equal(result.status, 0, result.out);
});

test('check fails when a scene is not listed in the state matrix', () => {
  const made = builtPacket({
    packet: {
      'state-matrix.yaml':
        'scenes:\n  - id: list\n    manifest: M1\n    baseline: null\n',
    },
  });
  assert.match(check(made).out, /Scene detail is not listed under scenes/);
});

test('check fails when the build did not write what differs from shipped', () => {
  const made = builtPacket({ packet: { 'changed-from-shipped.md': null } });
  assert.match(check(made).out, /changed-from-shipped\.md is missing/);
});

test('check fails on a difference with no source sentence', () => {
  const made = builtPacket({
    packet: {
      'changed-from-shipped.md':
        '| Screen | Difference | Required by |\n| --- | --- | --- |\n| Policy list | Buttons demoted to tertiary |  |\n',
    },
  });
  assert.match(
    check(made).out,
    /"Buttons demoted to tertiary" has no source sentence/,
  );
});

test('check fails when a scene is paired with an image the frame does not list', () => {
  const made = builtPacket({
    packet: {
      'state-matrix.yaml':
        'scenes:\n  - id: list\n    manifest: M1\n    baseline: design/baselines/abac/other.png\n  - id: detail\n    manifest: M2\n    baseline: null\n',
    },
  });
  assert.match(check(made).out, /not in the frame's Baseline images table/);
});

test('the handoff artifact carries the changed-from-shipped list', () => {
  const made = builtPacket({
    request: { stage_handoff: 'complete' },
    packet: { 'design-note.md': '# Design note\n\n## What changed\n' },
  });
  assert.match(
    check(made).out,
    /design-note\.md has no ## Changed from shipped/,
  );
});

test('shipped parity is must-pass when a baseline exists', () => {
  const made = builtPacket({ request: { verify_round: 1 } });
  samples(made, 'verify-1', 'verify.sample-', TEN, `${IMAGES}\n\n${DIFFS}`);
  run('loop.mjs', [made.slug, 'merge-verify'], made.root);
  assert.match(
    read(made.dir, 'verify.md'),
    /pass: false\nreason: missing rubric line/,
  );

  const scored = builtPacket({ request: { verify_round: 1 } });
  samples(
    scored,
    'verify-1',
    'verify.sample-',
    ELEVEN,
    `${IMAGES}\n\n${DIFFS}`,
    { 1: 5, 11: 3 },
  );
  run('loop.mjs', [scored.slug, 'merge-verify'], scored.root);
  assert.match(read(scored.dir, 'verify.md'), /must-pass line 11 is below 4/);
});

test('shipped parity is not scored when there is no baseline', () => {
  const made = builtPacket({
    request: { verify_round: 1, baseline_images: 'missing' },
    frame: { 'Baseline images': 'None of the three sources has this screen.' },
    packet: { 'changed-from-shipped.md': null },
  });
  samples(made, 'verify-1', 'verify.sample-', TEN, IMAGES);
  const result = run('loop.mjs', [made.slug, 'merge-verify'], made.root);
  assert.equal(result.status, 0, result.out);
  assert.match(read(made.dir, 'verify.md'), /pass: true/);
  assert.doesNotMatch(read(made.dir, 'verify.md'), /Shipped parity/);
});

test('a sample that skipped the comparison is rejected', () => {
  const made = builtPacket({ request: { verify_round: 1 } });
  samples(made, 'verify-1', 'verify.sample-', ELEVEN, IMAGES);
  const result = run('loop.mjs', [made.slug, 'merge-verify'], made.root);
  assert.equal(result.status, 1);
  assert.match(result.out, /no "## Differences from shipped"/);
});

test('the brief pairs each capture with its baseline image', () => {
  const made = builtPacket();
  const brief = run('brief.mjs', [made.slug, 'critique'], made.root).out;
  assert.match(
    brief,
    /- list: design\/fixture\/screenshots\/list\.png <-> design\/baselines\/abac\/policy-list\.png/,
  );
  assert.match(brief, /- detail: .* <-> no baseline, this screen is new/);
  assert.match(brief, /A warning icon on the row/);
  assert.match(brief, /A row click opens the policy/);
});
