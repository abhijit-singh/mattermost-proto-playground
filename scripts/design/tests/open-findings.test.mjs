import assert from 'node:assert/strict';
import test from 'node:test';
import { loadRubric } from '../lib.mjs';
import { findingsBody, findingsFromSample } from '../loop.mjs';

const critiqueSample = `# Critique sample 1: demo, round 1

| # | Line | Score | Anchor applied | Evidence | Fix |
|---|------|-------|----------------|----------|-----|
| 1 | Outcome fit | 4 | "…" | scene:list | none |
| 2 | Grounded in shipped behavior | 3 | "…" | scene:list | defect: restore the shipped row click |
| 6 | Copy | 3 | "…" | copy.yaml | add: say what happens to saved values |
`;

const optionsSample = `# Options critique sample 2: demo, options round 1

## Option A
| # | Line | Score | Anchor applied | Evidence | Fix |
|---|------|-------|----------------|----------|-----|
| 2 | Distinct | 3 | "…" | options.md §A | remove: the second toggle |

## Option B
| # | Line | Score | Anchor applied | Evidence | Fix |
|---|------|-------|----------------|----------|-----|
| 2 | Distinct | 4 | "…" | options.md §B | — |

## Set verdict
send_back_to: null
recommended: A
`;

test('a critique sample yields one finding per filled Fix cell', () => {
  assert.deepEqual(findingsFromSample('critique.sample-1', critiqueSample), [
    {
      id: 2,
      fix: 'defect: restore the shipped row click',
      sample: 'critique.sample-1',
    },
    {
      id: 6,
      fix: 'add: say what happens to saved values',
      sample: 'critique.sample-1',
    },
  ]);
});

test('an options sample names the option of each finding', () => {
  assert.deepEqual(
    findingsFromSample('critique-options.sample-2', optionsSample),
    [
      {
        id: 2,
        fix: 'remove: the second toggle',
        option: 'A',
        sample: 'critique-options.sample-2',
      },
    ],
  );
});

test('findings are grouped by rubric line, each with its sample', () => {
  const findings = [
    { id: 6, fix: 'add: a hint', sample: 'critique.sample-2' },
    { id: 2, fix: 'defect: one', sample: 'critique.sample-1' },
    { id: 2, fix: 'defect: same, other words', sample: 'critique.sample-3' },
  ];
  const body = findingsBody(findings, loadRubric().prototype.lines);
  assert.match(body, /not tasks/);
  assert.ok(
    body.indexOf('## Line 2: Grounded in shipped behavior') <
      body.indexOf('## Line 6: Copy'),
  );
  assert.match(body, /- defect: one \(critique\.sample-1\)/);
  assert.match(body, /- defect: same, other words \(critique\.sample-3\)/);
});

test('a round with no fixes says None', () => {
  assert.match(findingsBody([], loadRubric().prototype.lines), /None\.$/);
});
