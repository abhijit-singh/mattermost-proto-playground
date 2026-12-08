import assert from 'node:assert/strict';
import {
  IMAGE_LINES,
  addToPacket,
  builtPacket,
  framed,
  read,
  run,
  samples,
  test,
} from './harness.mjs';

function check(made) {
  return run('check.mjs', [made.slug], made.root);
}

test('a frame records what is decided, or says nothing applies', () => {
  const empty = check(
    framed({ frame: { Decided: '| Rule | From |\n| --- | --- |' } }),
  );
  assert.match(empty.out, /Decided has no row/);
  const none = check(
    framed({
      frame: { Decided: 'None: no decision is recorded for this area.' },
    }),
  );
  assert.equal(none.status, 0, none.out);
  const missing = check(
    framed({
      frame: {
        Decided:
          '| Rule | From |\n| --- | --- |\n| Keep the confirm | design/decisions/no-such-area.md |',
      },
    }),
  );
  assert.match(
    missing.out,
    /design\/decisions\/no-such-area\.md, which does not exist/,
  );
});

test('every reviewer brief carries the decided rules', () => {
  const made = builtPacket({});
  for (const args of [
    ['critique'],
    ['critique-options'],
    ['verify'],
    ['persona', 'sam-mitchell'],
  ]) {
    const brief = run('brief.mjs', [made.slug, ...args], made.root).out;
    assert.match(
      brief,
      /## Decided[\s\S]*AP3 The delete confirmation stays as shipped/,
      args.join(' '),
    );
  }
});

test('a challenge to a decision reaches the pull request once, and is not a blocker', () => {
  const made = builtPacket({ request: { check_ok: true, build_round: 1 } });
  const challenge =
    '- AP3: the confirmation should name the policies that use the attribute, because an admin cannot see the effect.';
  samples(
    made,
    '1',
    'critique.sample-',
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    `## Images\n\n${IMAGE_LINES}\n\n## Differences from shipped\n\n- none\n\n## Challenges a decision\n\n${challenge}\n`,
  );
  addToPacket(made, {
    'rounds/1/persona.sam-mitchell.md': `persona: sam-mitchell\ncompleted: true\nblocker: false\n\n## Friction\n\n- none\n\n## Findings\n\n- none\n\n## Challenges a decision\n\n${challenge}\n`,
  });
  const merged = run('loop.mjs', [made.slug, 'merge-critique'], made.root);
  assert.match(merged.out, /verdict: pass/, merged.out);
  assert.equal(run('emit.mjs', [made.slug], made.root).status, 0);
  const body = read(made.dir, 'emit/pr-body.md');
  const listed = body.match(/- AP3: the confirmation should name/g) || [];
  assert.equal(listed.length, 1, body);
  assert.match(body, /## Challenges a decision[\s\S]*4 of the reviewers/);
});
