import assert from 'node:assert/strict';
import { builtPacket, framed, read, run, test } from './harness.mjs';

const HEAD =
  '| ID | Claim | Evidence | Where and when |\n| --- | --- | --- | --- |';
const SEEN =
  '| C1 | The rule stays in the policy | seen | test server, 2026-12-08 |';
const READ =
  '| C2 | The next sync removes every member | read | enterprise@1a2b3c, 2026-06-02 |';
const MANIFEST_HEAD =
  '| ID | Surface | Element | Change | Required by | Ground | Cost |\n| --- | --- | --- | --- | --- | --- | --- |';
const M1 =
  '| M1 | Policy list | Policy row | Warning icon | "Highlight it in the policy" | source | |';
const M2 =
  '| M2 | Policy editor | Rule row | Notice | "Highlight it in the policy" | source | |';

function check(made) {
  return run('check.mjs', [made.slug], made.root);
}

test('a claim carries one of the four evidence tags, and says where', () => {
  const frame = {
    Claims: `${HEAD}\n| C1 | The rule stays | probably | |\n| C2 | Sync removes members | read | |`,
  };
  const out = check(framed({ frame })).out;
  assert.match(
    out,
    /Claim C1: evidence "probably" is not one of seen, read, stated, assumed/,
  );
  assert.match(out, /Claim C2 is tagged read and does not say where and when/);
});

test('an unconfirmed claim cannot be the reason for a manifest row', () => {
  const stronger =
    '| M3 | Policy editor | Banner | Blocking error | Members lose access (C2) | 3x: prevents lockout | 1 scene |';
  const frame = {
    Claims: `${HEAD}\n${SEEN}\n${READ}`,
    'Change manifest': `${MANIFEST_HEAD}\n${M1}\n${M2}\n${stronger}`,
  };
  const result = check(framed({ frame }));
  assert.equal(result.status, 1);
  assert.match(
    result.out,
    /Change manifest M3 rests on C2, which is not confirmed/,
  );
});

test('a confirmed claim may be cited', () => {
  const cited =
    '| M2 | Policy editor | Rule row | Notice | "Highlight it in the policy", C1 | source | |';
  const frame = {
    Claims: `${HEAD}\n${SEEN}\n${READ}`,
    'Change manifest': `${MANIFEST_HEAD}\n${M1}\n${cited}`,
  };
  const result = check(framed({ frame }));
  assert.equal(result.status, 0, result.out);
});

test('a string or a pick cannot rest on an unconfirmed claim', () => {
  const copy = `strings:
  - id: admin.policy.deleted_attribute.body
    defaultMessage: Members will lose access at the next sync.
    manifest: M2
    why: tells the admin what happens
    claim: RC1
`;
  const made = builtPacket({
    packet: {
      'copy.yaml': copy,
      'research.md': `# Research\n\n## Claims\n\n${HEAD}\n| RC1 | Sync removes members | assumed | |\n`,
    },
    frame: {
      'Proposed controls':
        '| Control | Manifest | Nearest existing | Candidates | Pick | Why |\n| --- | --- | --- | --- | --- | --- |\n| Marker | M1 | none on this screen | icon; banner | banner | Access is lost at sync (RC1) |',
    },
  });
  const out = check(made).out;
  assert.match(
    out,
    /String admin\.policy\.deleted_attribute\.body rests on RC1/,
  );
  assert.match(out, /Proposed control "Marker" rests on RC1/);
});

test('unconfirmed claims reach the pull request as questions', () => {
  const made = framed({
    request: { check_ok: true },
    frame: { Claims: `${HEAD}\n${SEEN}\n${READ}` },
  });
  assert.equal(run('emit.mjs', [made.slug], made.root).status, 0);
  const body = read(made.dir, 'emit/pr-body.md');
  assert.match(
    body,
    /## Not confirmed[\s\S]*- C2: The next sync removes every member \(read: enterprise@1a2b3c, 2026-06-02\)/,
  );
  assert.doesNotMatch(body, /- C1:/);
});

test('reviewers and personas are given the claims with their evidence', () => {
  const made = builtPacket({ frame: { Claims: `${HEAD}\n${SEEN}\n${READ}` } });
  for (const args of [['critique'], ['persona', 'sam-mitchell']]) {
    const brief = run('brief.mjs', [made.slug, ...args], made.root).out;
    assert.match(
      brief,
      /## Claims[\s\S]*C2 \| The next sync removes every member \| read/,
    );
  }
});
