import assert from 'node:assert/strict';
import test from 'node:test';
import { addQuestions, openQuestions } from '../stage.mjs';

const frame = `# Frame

## Missing inputs

- The PRFAQ the ticket cites. Used the ticket text instead.

## Open questions

One bullet each: the question, then \`Answer:\` and the answer the run goes with.

- Should the notice show on every policy? Answer: only on policies that use the attribute.
- Do channel admins get the setting? Answer: yes, by default.
`;

test('open questions are the bullets under that heading only', () => {
  assert.deepEqual(openQuestions(frame), [
    'Should the notice show on every policy? Answer: only on policies that use the attribute.',
    'Do channel admins get the setting? Answer: yes, by default.',
  ]);
});

test('each open question is listed once under needs_confirmation', () => {
  const request = {
    needs_confirmation: [
      { field: 'verified', value: '[AI DRAFT] no', added_by: 'frame' },
    ],
  };
  addQuestions(request, frame);
  addQuestions(request, frame);
  assert.equal(request.needs_confirmation.length, 3);
  assert.deepEqual(request.needs_confirmation[1], {
    field: 'question',
    value:
      'Should the notice show on every policy? Answer: only on policies that use the attribute.',
    added_by: 'frame',
  });
});

test('a frame with no open questions adds nothing', () => {
  const request = {};
  addQuestions(request, '# Frame\n\n## Open questions\n');
  assert.deepEqual(request.needs_confirmation, []);
});
