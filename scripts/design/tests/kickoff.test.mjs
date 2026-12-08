import assert from 'node:assert/strict';
import { buildRequest } from '../request.mjs';
import { framed, read, run, test } from './harness.mjs';

const QUESTIONS =
  '- Should the list also show which attribute was deleted? Recommended: no, the editor names it.';

test('kickoff inputs are recorded at intake', () => {
  const { request } = buildRequest({
    ref: 'brief.md',
    text: 'Change the warning in the policy list.',
    flags: {
      proposal: null,
      starter: 'Test Starter',
      baselines: ['shots/policy-list.png'],
      keep: ['Keep the shipped delete confirmation'],
      documents: ['docs/prfaq.md'],
      assignee: 'Abhijit Singh',
    },
  });
  assert.deepEqual(request.kickoff_baselines, ['shots/policy-list.png']);
  assert.deepEqual(request.kickoff_keep, [
    'Keep the shipped delete confirmation',
  ]);
  assert.deepEqual(request.kickoff_documents, ['docs/prfaq.md']);
  assert.equal(request.assignee, 'Abhijit Singh');
});

test('what the kickoff says must not change is carried into the frame', () => {
  const made = framed({
    request: { kickoff_keep: ['Keep the row click that opens the policy'] },
  });
  assert.match(
    run('check.mjs', [made.slug], made.root).out,
    /The kickoff said this must not change, and the frame's Decided section does not carry it: "Keep the row click/,
  );
  const kept = framed({
    request: { kickoff_keep: ['Keep the row click that opens the policy'] },
    frame: {
      Decided:
        '| Rule | From |\n| --- | --- |\n| Keep the row click that opens the policy | kickoff |',
    },
  });
  const result = run('check.mjs', [kept.slug], kept.root);
  assert.equal(result.status, 0, result.out);
});

test('completing the frame writes the checkpoint', () => {
  const made = framed({
    request: { stage_frame: 'active' },
    frame: {
      'Open questions': QUESTIONS,
      'Missing inputs':
        '- The PRFAQ the ticket links to could not be opened. Used the ticket text.',
    },
  });
  const done = run(
    'stage.mjs',
    [made.slug, 'complete', 'frame', '--set', 'baseline_images=present'],
    made.root,
  );
  assert.equal(done.status, 0, done.out);
  const checkpoint = read(made.dir, 'checkpoint.md');
  assert.match(
    checkpoint,
    /## Questions for you[\s\S]*Recommended: no, the editor names it/,
  );
  assert.match(
    checkpoint,
    /## Missing[\s\S]*The PRFAQ the ticket links to could not be opened/,
  );
  assert.match(checkpoint, /## What this changes[\s\S]*- M1 /);
  assert.match(
    checkpoint,
    /## Controls[\s\S]*- Deleted attribute marker: icon with a tooltip\./,
  );
});

test('the pull request names its person, then leads with the questions', () => {
  const made = framed({
    request: { check_ok: true, assignee: 'Abhijit Singh' },
    frame: { 'Open questions': QUESTIONS },
  });
  assert.equal(run('emit.mjs', [made.slug], made.root).status, 0);
  const body = read(made.dir, 'emit/pr-body.md');
  const lines = body.split('\n').filter(Boolean);
  assert.match(lines[1], /^Assign to: Abhijit Singh\./);
  assert.equal(lines[2], '## Questions for you');
  assert.ok(body.indexOf('## Questions for you') < body.indexOf('Tier:'));
  assert.ok(body.indexOf('## What this changes') < body.indexOf('Tier:'));
});
