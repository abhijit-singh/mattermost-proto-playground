import assert from 'node:assert/strict';
import { builtPacket, read, run, test } from './harness.mjs';

const NOTE = (scenes) => `---
risk_flags: []
approval_required: pm-or-eng
---

# Design note

## What changed

The prototype has these scenes: ${scenes}.

## Changed from shipped

| Screen | Difference | Required by |
| --- | --- | --- |
| Policy list | Warning icon on the row | "Highlight it in the policy" |

## Source coverage

| Source item | Status | Note |
| --- | --- | --- |
| Highlight the policy that uses a deleted attribute | built | |

## Follow-ups, not drawn
`;

const TWO_SCENES = `export const SCENES = [
  { id: 'list', label: 'List' },
  { id: 'editor', label: 'Editor' },
];
`;

function finished(extra = {}) {
  return builtPacket({
    request: {
      stage_handoff: 'complete',
      check_ok: true,
      check_ran: true,
      stop: 'emit',
      ...extra.request,
    },
    packet: {
      'design-note.md': NOTE('`list` and `detail`'),
      'emit/design-complete.json': { stop: 'emit', prs: 1 },
      'copy.yaml': `strings:
  - id: admin.policy.deleted_attribute.title
    defaultMessage: A rule uses a deleted attribute
    manifest: M2
    why: tells the admin what is wrong
`,
      ...extra.packet,
    },
    proto: {
      'components/Notice.tsx':
        'export const TITLE = "A rule uses a deleted attribute";\n',
      ...extra.proto,
    },
  });
}

function reconcile(made, ...args) {
  return run('reconcile.mjs', [made.slug, '--no-capture', ...args], made.root);
}

test('reconcile passes on a packet that matches its prototype, and logs why it ran', () => {
  const made = finished();
  const result = reconcile(made, '--why', 'Review round 1: no scene changes');
  assert.equal(result.status, 0, result.out);
  const log = read(made.dir, 'review-log.md');
  assert.match(log, /## \d{4}-\d{2}-\d{2}T[\d:]+Z reconcile/);
  assert.match(log, /Why: Review round 1: no scene changes/);
  assert.match(log, /Every copy\.yaml string is in the prototype code/);
  assert.match(log, /Rewrote emit\/pr-body\.md/);
  assert.match(read(made.dir, 'emit/pr-body.md'), /^# Fixture/);
});

test('check fails while the packet names a scene that is gone', () => {
  const made = finished({ proto: { 'fixtureScenes.ts': TWO_SCENES } });
  const out = run('check.mjs', [made.slug], made.root).out;
  assert.match(
    out,
    /state-matrix\.yaml lists scene detail, which is no longer in the prototype/,
  );
  assert.match(
    out,
    /design-note\.md names scene detail, which is no longer in the prototype/,
  );
  assert.doesNotMatch(out, /names scene list/);
});

test('reconcile syncs the scene list, flags stale copy and keeps the old description', () => {
  const made = finished({
    proto: {
      'fixtureScenes.ts': TWO_SCENES,
      'components/Notice.tsx':
        'export const TITLE = "This rule needs updating";\n',
    },
  });
  const result = reconcile(
    made,
    '--why',
    'Designer merged detail into a new editor scene',
  );
  assert.equal(result.status, 1);
  const matrix = read(made.dir, 'state-matrix.yaml');
  assert.match(matrix, /id: editor/);
  assert.doesNotMatch(matrix, /id: detail/);
  assert.match(read(made.dir, 'request.yaml'), /removed_scenes:\n\s+- detail/);
  const log = read(made.dir, 'review-log.md');
  assert.match(log, /Scenes no longer in the code: detail\./);
  assert.match(
    log,
    /Scenes added to state-matrix\.yaml, each needing its manifest row: editor\./,
  );
  assert.match(
    log,
    /copy\.yaml strings not found word for word in the prototype code[\s\S]*admin\.policy\.deleted_attribute\.title/,
  );
  assert.match(log, /design-note\.md names scene detail/);
  assert.match(
    log,
    /design:check fails:[\s\S]*Scene editor has no change manifest row/,
  );
  assert.match(log, /The pull request description was not rewritten/);
});

test('reconcile is for a finished run', () => {
  const made = finished({ packet: { 'emit/design-complete.json': null } });
  const result = reconcile(made);
  assert.equal(result.status, 1);
  assert.match(result.out, /reconcile is for a packet whose run has finished/);
});
