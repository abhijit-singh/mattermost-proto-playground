import assert from 'node:assert/strict';
import { framed, plan, read, test } from './harness.mjs';

const OPTIONS = `# Options

explorer_pick: B

## Option A

Interaction model: one setting in System Console.

## Option B

Interaction model: reviewers set per channel.
`;
const SCORES = `# Options critique: fixture, round 1

## Option B

| # | Line | Median |
|---|---|---|
| 3 | Grounded | 3 |

preferred: B
decision: escalate
`;

function stopped(extra = {}) {
  return framed({
    request: {
      tier: 'explore',
      stage_research: 'complete',
      stage_explore: 'complete',
      stop: 'escalate',
      stop_reason:
        'Option B is under 4 only on Grounded and Tests the assumptions, and research recorded that evidence as not found.',
      ...extra.request,
    },
    frame: {
      'Open questions':
        '- Is one setting enough for both plans? Recommended: yes, with a permission.',
    },
    packet: {
      'options.md': OPTIONS,
      'critique-options.md': SCORES,
      'research.md':
        '# Research\n\n## Evidence not found\n\n- PRFAQ v0.4: not found in the ticket or the linked pages.\n',
      ...extra.packet,
    },
  });
}

test('an explore run that stops with options opens a draft options sketch', () => {
  const made = stopped();
  const { step, request } = plan(made);
  assert.equal(step.stop, 'escalate');
  assert.deepEqual([step.prs, step.targets], [1, 'playground']);
  assert.match(
    step.reason,
    /Open one draft playground pull request titled "Options sketch \(draft\)"/,
  );
  assert.equal(request.prs, 1);

  const body = read(made.dir, 'emit/pr-body.md');
  assert.match(
    body,
    /^# Options sketch \(draft\): Fixture\n\nAssign to: Test Starter\./,
  );
  assert.match(
    body,
    /Nothing is selected\.\*\* The run stopped: Option B is under 4 only on Grounded/,
  );
  assert.match(
    body,
    /## Questions for you[\s\S]*Is one setting enough for both plans\?/,
  );
  assert.match(body, /## Options and scores[\s\S]*\| 3 \| Grounded \| 3 \|/);
  assert.match(body, /## Evidence not found\n\n- PRFAQ v0\.4/);
  const complete = JSON.parse(read(made.dir, 'emit/design-complete.json'));
  assert.deepEqual(
    [complete.prs, complete.draft, complete.label, complete.chosen_option],
    [1, true, 'options sketch', null],
  );

  const again = plan(made);
  assert.deepEqual([again.step.prs, again.step.targets], [1, 'playground']);
});

test('a stop before any option is written opens nothing', () => {
  const early = plan(stopped({ packet: { 'options.md': null } }));
  assert.deepEqual([early.step.prs, early.step.targets], [0, 'none']);
  const tweak = plan(stopped({ request: { tier: 'tweak' } }));
  assert.deepEqual([tweak.step.prs, tweak.step.targets], [0, 'none']);
});
