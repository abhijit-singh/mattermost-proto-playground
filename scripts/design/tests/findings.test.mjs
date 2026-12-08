import assert from 'node:assert/strict';
import { groupFindings, renderFindings } from '../samples.mjs';
import {
  IMAGE_LINES,
  addToPacket,
  builtPacket,
  plan,
  read,
  run,
  samples,
  test,
} from './harness.mjs';

const LINES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const TAIL = `## Images\n\n${IMAGE_LINES}\n\n## Differences from shipped\n\n- none`;
const PERSONA = (findings) =>
  `persona: sam-mitchell\ncompleted: true\nblocker: false\n\n## Friction\n\n- the tag repeats the icon\n\n## Findings\n\n${findings}\n`;
const REMOVE = '- [remove] list / Deleted tag: it repeats the warning icon';
const DEFECT =
  '- [defect] list / warning icon: the tooltip does not name the attribute';
const ADD = '- [add] detail / rules: warn that removing the rule widens access';

function merge(made) {
  return run('loop.mjs', [made.slug, 'merge-critique'], made.root);
}

function reviewed(request = {}) {
  const made = builtPacket({ request: { build_round: 1, ...request } });
  samples(
    made,
    '1',
    'critique.sample-',
    LINES,
    `${TAIL}\n\n## Findings\n\n${DEFECT}\n${REMOVE}\n`,
  );
  addToPacket(made, {
    'rounds/1/persona.sam-mitchell.md': PERSONA(`${REMOVE}\n${ADD}`),
  });
  return made;
}

test('a sample without findings, or with a loose one, is sent back', () => {
  const made = builtPacket({ request: { build_round: 1 } });
  addToPacket(made, {
    'rounds/1/critique.sample-1.md': `| # | Line | Score |\n|---|---|---|\n| 1 | line | 2 |\n\n${TAIL}\n`,
    'rounds/1/persona.sam-mitchell.md': PERSONA('- none'),
  });
  assert.match(merge(made).out, /critique\.sample-1\.md has no "## Findings"/);
  addToPacket(made, {
    'rounds/1/critique.sample-1.md': `| # | Line | Score |\n|---|---|---|\n| 1 | line | 2 |\n\n${TAIL}\n\n## Findings\n\n- the tooltip is vague\n`,
  });
  assert.match(
    merge(made).out,
    /a finding that is not "- \[defect\|remove\|add\]/,
  );
});

test('findings are grouped by reviewer count, removals first', () => {
  const made = reviewed();
  const merged = merge(made);
  assert.match(merged.out, /verdict: pass/, merged.out);
  const open = read(made.dir, 'open-findings.md');
  assert.equal(open, read(made.dir, 'rounds/1/open-findings.md'));
  assert.match(
    open,
    /## Remove[\s\S]*\| F1-1 \| list \/ Deleted tag \| it repeats the warning icon \| 4: [\s\S]*## Defects[\s\S]*\| F1-2 \|[\s\S]*\| 3: [\s\S]*## Asked for, not built[\s\S]*\| F1-3 \|[\s\S]*\| 1: persona/,
  );
});

test('the pull request opens with what reviewers raised and nobody acted on', () => {
  const made = reviewed({ check_ok: true });
  merge(made);
  assert.equal(run('emit.mjs', [made.slug], made.root).status, 0);
  const body = read(made.dir, 'emit/pr-body.md');
  assert.match(
    body,
    /## Reviewer should look at[\s\S]*- list \/ Deleted tag: it repeats the warning icon \(remove, 4 reviewers\)\n- list \/ warning icon: [^\n]*\(defect, 3 reviewers\)/,
  );
  assert.match(
    body,
    /## Asked for, not built[\s\S]*- detail \/ rules: warn that removing the rule widens access \(add, 1 reviewer\)/,
  );
  assert.ok(body.indexOf('## Reviewer should look at') < body.indexOf('Tier:'));
});

const GROUPS = groupFindings(
  [
    {
      name: 'critique.sample-1.md',
      text: `## Findings\n\n${DEFECT}\n${REMOVE}\n${ADD}\n`,
    },
  ],
  'F1',
);
const DUE = [
  {
    findings: 'rounds/1/open-findings.md',
    response: 'rounds/2/findings-response.md',
  },
];

function secondRound(response, request = {}) {
  return builtPacket({
    request: { build_round: 2, findings_due: DUE, ...request },
    packet: {
      'rounds/1/open-findings.md': renderFindings('fixture, 1', GROUPS),
      'rounds/2/findings-response.md': response,
    },
  });
}

test('the next build answers every removal and defect', () => {
  const silent = secondRound('- F1-1: changed\n');
  const out = run('check.mjs', [silent.slug], silent.root).out;
  assert.match(out, /does not answer F1-2 \(defect, list \/ warning icon\)/);
  assert.doesNotMatch(out, /F1-1|F1-3/);

  const vague = secondRound('- F1-1: changed\n- F1-2: not changed\n');
  assert.match(
    run('check.mjs', [vague.slug], vague.root).out,
    /does not answer F1-2/,
  );

  const answered = secondRound(
    '- F1-1: changed\n- F1-2: not changed, because the attribute name is not known in this list\n- F1-3: not built, scope question\n',
  );
  const result = run('check.mjs', [answered.slug], answered.root);
  assert.equal(result.status, 0, result.out);
});

test('a request for something new is not built', () => {
  const made = secondRound(
    '- F1-1: changed\n- F1-2: changed\n- F1-3: changed\n',
  );
  assert.match(
    run('check.mjs', [made.slug], made.root).out,
    /F1-3 asks for something new, which is not built/,
  );
});

test('a finding the build declined still reaches the pull request, with its reason', () => {
  const made = secondRound(
    '- F1-1: changed\n- F1-2: not changed, because the attribute name is not known in this list\n',
    { check_ok: true },
  );
  assert.equal(run('emit.mjs', [made.slug], made.root).status, 0);
  const body = read(made.dir, 'emit/pr-body.md');
  assert.match(
    body,
    /## Reviewer should look at[\s\S]*list \/ warning icon[^\n]*Build answered: not changed, because the attribute name is not known in this list\./,
  );
  assert.doesNotMatch(body, /Deleted tag/);
  assert.match(body, /## Asked for, not built[\s\S]*detail \/ rules/);
});

test('a round that follows a review is given that review to answer', () => {
  const made = reviewed({
    stage_frame: 'complete',
    stage_build: 'complete',
    last_verdict: 'iterate',
    open_findings: 'rounds/1/open-findings.md',
  });
  const { step, request } = plan(made);
  assert.equal(step.next, 'build');
  assert.deepEqual(request.findings_due, DUE);
});
