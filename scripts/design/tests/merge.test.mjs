import assert from 'node:assert/strict';
import { loadRubric, parseOptionsSample } from '../lib.mjs';
import { decideOptions } from '../loop.mjs';
import { addToPacket, framed, plan, read, run, test } from './harness.mjs';

const RUBRIC = loadRubric().options;
const row = (scores) =>
  Object.entries(scores)
    .map(([id, score]) => `| ${id} | line | ${score} | "anchor" | seen | |`)
    .join('\n');
const table = (scores) =>
  `| # | Line | Score | Anchor applied | Evidence | Fix |\n|---|---|---|---|---|---|\n${row(scores)}`;
const GOOD = { 1: 4, 2: 4, 3: 4, 4: 4, 5: 4, 6: 4, 7: 4 };
const WEAK = { 1: 3, 2: 5, 3: 4, 4: 3, 5: 5, 6: 5, 7: 3 };

function sample(options, verdict) {
  const sections = Object.entries(options)
    .map(([id, scores]) => `## Option ${id}\n\n${table(scores)}`)
    .join('\n\n');
  return `# Sample\n\n${sections}\n\n## Set verdict\n\nsend_back_to: explore\nrecommended: B\n${verdict}\n\n## Images\n\n- no capture.json\n\n## Findings\n\n- none\n`;
}

function decide(extra) {
  return decideOptions({
    round: 1,
    phase: 'explore',
    scoresByOption: { A: WEAK, B: GOOD },
    preferred: 'B',
    sendBackTo: 'explore',
    explorerPick: 'B',
    rubric: RUBRIC,
    ...extra,
  });
}

test('a critic says whether the set is nested and whether combining is better', () => {
  const parsed = parseOptionsSample(
    sample(
      { A: WEAK, B: GOOD },
      'nested: yes, A is B with the setting off\nmerge_better: yes, one setting covers both',
    ),
  );
  assert.deepEqual([parsed.nested, parsed.mergeBetter], [true, true]);
  const apart = parseOptionsSample(
    sample(
      { A: WEAK, B: GOOD },
      'nested: yes\nmerge_better: no, it only adds a setting',
    ),
  );
  assert.deepEqual([apart.nested, apart.mergeBetter], [true, false]);
});

test('the loop merges once, even when an option is already eligible', () => {
  assert.equal(decide({}).action, 'pass');
  const merge = decide({ mergeWanted: true });
  assert.equal(merge.action, 'merge');
  assert.deepEqual(merge.fallback, ['B']);
  assert.equal(decide({ mergeWanted: true, mergeUsed: true }).action, 'pass');
  assert.equal(
    decide({ mergeWanted: true, phase: 'refine', refinedOption: 'B' }).action,
    'pass',
  );
});

test('after a merge the better of the combined and the best single option is recommended', () => {
  const tie = decide({
    phase: 'merge',
    round: 2,
    mergedOption: 'C',
    scoresByOption: { A: WEAK, B: GOOD, C: GOOD },
  });
  assert.deepEqual([tie.action, tie.recommend], ['pass', 'C']);
  const single = decide({
    phase: 'merge',
    round: 2,
    mergedOption: 'C',
    scoresByOption: { A: WEAK, B: { ...GOOD, 5: 5 }, C: GOOD },
  });
  assert.deepEqual([single.action, single.recommend], ['pass', 'B']);
  const none = decide({
    phase: 'merge',
    round: 2,
    mergedOption: 'C',
    refineUsed: true,
    scoresByOption: { A: WEAK, C: { ...GOOD, 1: 3 } },
  });
  assert.equal(none.action, 'escalate');
});

function exploring(request = {}) {
  return framed({
    request: {
      tier: 'explore',
      mode: 'autopilot',
      stage_research: 'complete',
      stage_explore: 'complete',
      options_round: 1,
      options_phase: 'explore',
      explorer_pick: 'B',
      ...request,
    },
    packet: {
      'options.md':
        '# Options\n\nexplorer_pick: B\n\nMerge considered: no, the plans serve different admins.\n\nHardest control: the reviewers block, scene channel-settings.\n\n## Option A\n\n### After-flow\n\n## Option B\n\n### After-flow\n',
    },
  });
}

test('two of three critics start a merge round, and explore is told to merge', () => {
  const made = exploring();
  const yes = 'nested: yes, A is the off state of B\nmerge_better: yes';
  addToPacket(made, {
    'rounds/options-1/critique-options.sample-1.md': sample(
      { A: WEAK, B: GOOD },
      yes,
    ),
    'rounds/options-1/critique-options.sample-2.md': sample(
      { A: WEAK, B: GOOD },
      yes,
    ),
    'rounds/options-1/critique-options.sample-3.md': sample(
      { A: WEAK, B: GOOD },
      'nested: yes\nmerge_better: no',
    ),
  });
  const merged = run(
    'loop.mjs',
    [made.slug, 'merge-critique-options'],
    made.root,
  );
  assert.match(merged.out, /decision: merge/, merged.out);
  assert.match(read(made.dir, 'critique-options.md'), /merge_votes: 2 of 3/);

  const { step, request } = plan(made);
  assert.deepEqual([step.next, step.merge], ['explore', true]);
  assert.deepEqual(
    [request.options_phase, request.options_round, request.merge_used],
    ['merge', 2, true],
  );

  run(
    'stage.mjs',
    [
      made.slug,
      'complete',
      'explore',
      '--set',
      'merged_option=C',
      '--set',
      'explorer_pick=C',
    ],
    made.root,
  );
  for (const k of [1, 2, 3]) {
    addToPacket(made, {
      [`rounds/options-2/critique-options.sample-${k}.md`]: sample(
        { C: { ...GOOD, 1: 5 } },
        'nested: no\nmerge_better: no',
      ),
    });
  }
  const second = run(
    'loop.mjs',
    [made.slug, 'merge-critique-options'],
    made.root,
  );
  assert.match(second.out, /decision: pass/, second.out);
  const after = plan(made).request;
  assert.deepEqual([after.recommended_option, after.chosen_option], ['C', 'C']);
  assert.deepEqual(after.eligible_options.sort(), ['B', 'C']);
});

test('explore records whether it considered a merge', () => {
  const made = exploring();
  addToPacket(made, {
    'options.md':
      '# Options\n\nexplorer_pick: B\n\n## Option A\n\n### After-flow\n\n## Option B\n\n### After-flow\n',
  });
  const out = run('check.mjs', [made.slug], made.root).out;
  assert.match(out, /options\.md has no "Merge considered:" line/);
  assert.match(out, /options\.md has no "Hardest control:" line/);
});
