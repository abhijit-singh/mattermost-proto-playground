import assert from 'node:assert/strict';
import {
  MATRIX_YAML,
  builtPacket,
  framed,
  read,
  run,
  samples,
  test,
  IMAGE_LINES,
} from './harness.mjs';

const HEAD = `| ID | Surface | Element | Change | Required by | Ground | Cost |
| --- | --- | --- | --- | --- | --- | --- |`;
const M1 = `| M1 | Policy list | Policy row | Warning icon | "Highlight it in the policy" | source | |`;
const M2 = `| M2 | Policy editor | Rule row | Notice | "Highlight it in the policy" | source | |`;

function check(made) {
  return run('check.mjs', [made.slug], made.root);
}

function manifest(...rows) {
  return { 'Change manifest': [HEAD, ...rows].join('\n') };
}

test('a frame with no change manifest row fails', () => {
  assert.match(
    check(framed({ frame: manifest() })).out,
    /change manifest has no row/,
  );
  assert.match(
    check(framed({ frame: { 'Change manifest': null } })).out,
    /no ## Change manifest section/,
  );
});

test('a manifest row needs a source sentence or an argued ground', () => {
  const noSentence = `| M3 | Attribute list | Delete dialog | Names the policies | | source | |`;
  assert.match(
    check(framed({ frame: manifest(M1, noSentence) })).out,
    /M3: no source sentence under Required by/,
  );
  const badGround = `| M3 | Attribute list | Delete dialog | Names the policies | | nice to have | |`;
  assert.match(
    check(framed({ frame: manifest(M1, badGround) })).out,
    /ground "nice to have" is not one of/,
  );
});

test('an exception names its ground and its cost', () => {
  const bare = `| M3 | Attribute list | Delete dialog | Names the policies | | compliance | |`;
  const out = check(framed({ frame: manifest(M1, bare) })).out;
  assert.match(out, /M3: ground compliance names no control/);
  assert.match(out, /M3: an exception states its cost/);
  const argued = `| M3 | Attribute list | Delete dialog | Names the policies | | compliance: AC-3, the list cannot show scope | 1 scene, 2 strings |`;
  assert.equal(check(framed({ frame: manifest(M1, M2, argued) })).status, 0);
});

test('a scene with no manifest row fails', () => {
  const made = builtPacket({
    packet: {
      'state-matrix.yaml': MATRIX_YAML.replace('    manifest: M2\n', ''),
    },
  });
  assert.match(check(made).out, /Scene detail has no change manifest row/);
});

test('a scene may not draw an adjacent row or an unknown one', () => {
  const adjacent = `| M2 | Policy editor | Rule row | Notice | | adjacent | |`;
  const made = builtPacket({ frame: manifest(M1, adjacent) });
  assert.match(
    check(made).out,
    /Scene detail draws M2, which the manifest marks adjacent/,
  );
  const unknown = builtPacket({
    packet: { 'state-matrix.yaml': MATRIX_YAML.replace('M2', 'M9') },
  });
  assert.match(
    check(unknown).out,
    /Scene detail cites M9, which is not in the manifest/,
  );
});

test('a new string needs a manifest row, a shipped one does not', () => {
  const copy = `strings:
  - id: admin.policy.remove_row
    defaultMessage: Remove row
    shipped: true
  - id: admin.policy.deleted_attribute.title
    defaultMessage: A rule still uses a deleted attribute
`;
  const made = builtPacket({ packet: { 'copy.yaml': copy } });
  const out = check(made).out;
  assert.match(
    out,
    /String admin\.policy\.deleted_attribute\.title has no change manifest row/,
  );
  assert.doesNotMatch(out, /remove_row/);
  const fixed = builtPacket({
    packet: {
      'copy.yaml': `${copy}    manifest: M2\n    why: names the condition\n`,
    },
  });
  assert.equal(check(fixed).status, 0, check(fixed).out);
});

test('a drawn state says how a user reaches it', () => {
  const states = `${MATRIX_YAML}  - id: error
    required: true
    scene: detail
    na_reason: null
`;
  const made = builtPacket({ packet: { 'state-matrix.yaml': states } });
  assert.match(
    check(made).out,
    /State error does not say how a user reaches it/,
  );
  const reached = builtPacket({
    packet: {
      'state-matrix.yaml': `${states}    reach: Save with the server stopped\n`,
    },
  });
  assert.equal(check(reached).status, 0, check(reached).out);
});

test('smallest change is scored on a tweak and left out of a large prototype run', () => {
  const lines = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const tail = `## Images\n\n${IMAGE_LINES}\n\n## Differences from shipped\n\n- none`;
  const tweak = builtPacket({ request: { verify_round: 1 } });
  samples(tweak, 'verify-1', 'verify.sample-', lines, tail);
  run('loop.mjs', [tweak.slug, 'merge-verify'], tweak.root);
  assert.match(read(tweak.dir, 'verify.md'), /reason: missing rubric line/);

  const large = builtPacket({
    request: { verify_round: 1, tier: 'prototype', size: 'large' },
    packet: { 'options.md': '## Option A\n\n### After-flow\n' },
  });
  samples(large, 'verify-1', 'verify.sample-', lines, tail);
  run('loop.mjs', [large.slug, 'merge-verify'], large.root);
  assert.match(read(large.dir, 'verify.md'), /pass: true/);
});

test('exceptions lead the pull request and adjacent rows become follow-ups', () => {
  const argued = `| M3 | Attribute list | Delete dialog | Names the policies | | 3x: admins stop deleting blind | 1 scene, 2 strings |`;
  const adjacent = `| M4 | Policy editor | Remove button | Shipped bug: no focus ring | | adjacent | |`;
  const made = framed({
    request: { check_ok: true },
    frame: manifest(M1, M2, argued, adjacent),
  });
  assert.equal(run('emit.mjs', [made.slug], made.root).status, 0);
  const body = read(made.dir, 'emit/pr-body.md');
  assert.match(body, /## Beyond the source/);
  assert.match(
    body,
    /M3 Attribute list, Delete dialog: Names the policies\. Ground: 3x: admins stop deleting blind\. Cost: 1 scene, 2 strings\./,
  );
  assert.match(
    body,
    /## Follow-ups, not drawn\n\n- Policy editor, Remove button/,
  );
  assert.ok(body.indexOf('Beyond the source') < body.indexOf('Tier:'));
});

test('the brief gives a critic the manifest and the run size', () => {
  const made = builtPacket();
  const brief = run('brief.mjs', [made.slug, 'critique'], made.root).out;
  assert.match(brief, /tier: tweak\nsize: small/);
  assert.match(brief, /## Change manifest[\s\S]*Warning icon with a tooltip/);
});

test('each role the route admits is drawn or accounted for', () => {
  const matrixWith = (roles) =>
    MATRIX_YAML.replace(/roles:\n(?:  .*\n)+?(?=states:)/, roles);
  const none = builtPacket({ packet: { 'state-matrix.yaml': matrixWith('') } });
  assert.match(
    run('check.mjs', [none.slug], none.root).out,
    /state-matrix\.yaml has no roles: row/,
  );

  const bad = builtPacket({
    packet: {
      'state-matrix.yaml': matrixWith(
        'roles:\n  - id: system-admin\n    scene: list\n  - id: read-only-admin\n    scene: null\n    na_reason: null\n  - id: member\n    scene: gone\nviewports:\n  - narrow\n',
      ),
    },
  });
  const out = run('check.mjs', [bad.slug], bad.root).out;
  assert.match(out, /Role read-only-admin has no scene and no n\/a reason/);
  assert.match(out, /Role member points to scene gone/);
  assert.match(out, /Viewport "narrow" is not <width>x<height>/);
  assert.doesNotMatch(out, /Role system-admin/);

  const good = builtPacket({
    packet: {
      'state-matrix.yaml': matrixWith(
        'roles:\n  - id: system-admin\n    scene: list\n  - id: read-only-admin\n    scene: null\n    na_reason: "n/a: sees the same list as system-admin; the row menu is not part of this change"\nviewports:\n  - 820x900\n',
      ),
    },
  });
  assert.equal(run('check.mjs', [good.slug], good.root).status, 0);
});

const NOTE_HEAD = `# Design note

## What changed

## Changed from shipped

| Screen | Difference | Required by |
| --- | --- | --- |

## Source coverage

| Source item | Status | Note |
| --- | --- | --- |
`;

test('the handoff says what became of each thing the source asked for', () => {
  const done = (rows, frame) =>
    builtPacket({
      request: { stage_handoff: 'complete' },
      frame,
      packet: { 'design-note.md': `${NOTE_HEAD}${rows}\n` },
    });
  const empty = done('');
  assert.match(
    run('check.mjs', [empty.slug], empty.root).out,
    /design-note\.md has no row under ## Source coverage/,
  );

  const silent = done(
    '| Flag the policy in the list | built | |\n| Block the delete | not done | |\n| Email the owner | skipped | later |',
  );
  const out = run('check.mjs', [silent.slug], silent.root).out;
  assert.match(out, /"Block the delete" is not done and has no note/);
  assert.match(out, /"Email the owner" has status "skipped"/);
  assert.doesNotMatch(out, /Flag the policy in the list/);

  const drafted = done('| Flag the policy in the list | built | |', {
    Problem: '[AI DRAFT] A system admin cannot tell which policy is broken.',
  });
  assert.match(
    run('check.mjs', [drafted.slug], drafted.root).out,
    /wrote the problem statement itself/,
  );

  const good = done(
    '| Flag the policy in the list | built | |\n| Block the delete | not done | The ticket keeps the delete allowed |',
  );
  const checked = run('check.mjs', [good.slug, '--final'], good.root);
  assert.equal(checked.status, 0, checked.out);
  run('emit.mjs', [good.slug], good.root);
  assert.match(
    read(good.dir, 'emit/pr-body.md'),
    /## In the source, not built as asked\n\n- Block the delete: not done\. The ticket keeps the delete allowed/,
  );
});
