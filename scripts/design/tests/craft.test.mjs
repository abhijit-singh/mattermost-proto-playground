import assert from 'node:assert/strict';
import {
  IMAGE_LINES,
  SCENES_TS,
  addToPacket,
  framed,
  plan,
  read,
  run,
  test,
} from './harness.mjs';

const ago = (minutes) =>
  new Date(Date.now() - minutes * 60000)
    .toISOString()
    .replace(/\.\d{3}Z$/, 'Z');

const OPTIONS = `# Options

explorer_pick: B

Merge considered: no, the plans serve different admins.

Hardest control: the reviewers block, scene channel-settings.

## Option A

### After-flow

## Option B

Interaction model: reviewers are set per channel.

### After-flow
`;

function chosen({
  request = {},
  proto = { 'fixtureScenes.ts': SCENES_TS },
} = {}) {
  return framed({
    request: {
      tier: 'explore',
      mode: 'autopilot',
      stage_research: 'complete',
      stage_explore: 'complete',
      stage_critique_options: 'complete',
      options_decision: 'pass',
      options_applied: true,
      chosen_option: 'B',
      chosen_by: 'autopilot',
      started_at: ago(10),
      ...request,
    },
    packet: { 'options.md': OPTIONS },
    proto,
  });
}

test('an explore run gets one craft pass after an option is chosen', () => {
  const made = chosen();
  const first = plan(made).step;
  assert.equal(first.next, 'craft');
  assert.deepEqual(
    first.steps.map((step) => [step.next, Boolean(step.craft)]),
    [
      ['critique', true],
      ['persona', true],
    ],
  );
  const persona = first.steps[1].persona;

  const brief = run('brief.mjs', [made.slug, 'craft'], made.root).out;
  assert.match(
    brief,
    /## Option B[\s\S]*Hardest control: the reviewers block, scene channel-settings\./,
  );
  assert.match(brief, /Score only lines 2, 4, 6 and 8/);
  assert.match(
    run('brief.mjs', [made.slug, 'persona', persona], made.root).out,
    /Hardest control: the reviewers block/,
  );

  addToPacket(made, {
    'rounds/craft/critique.sample-1.md': `| # | Line | Score |\n|---|---|---|\n| 6 | Copy | 3 |\n\n## Images\n\n${IMAGE_LINES}\n\n## Findings\n\n- [defect] channel-settings / reviewers block: the save error is missing\n`,
    [`rounds/craft/persona.${persona}.md`]: `persona: ${persona}\ncompleted: true\nblocker: true\n\n## Findings\n\n- [defect] channel-settings / reviewers block: the save error is missing\n`,
  });
  const merge = plan(made).step;
  assert.equal(merge.next, 'merge-craft');
  const merged = run('loop.mjs', [made.slug, 'merge-craft'], made.root);
  assert.equal(merged.status, 0, merged.out);
  assert.match(
    read(made.dir, 'craft.md'),
    /Advisory\.[\s\S]*the save error is missing/,
  );
  assert.match(
    read(made.dir, 'open-findings.md'),
    /\| C1-1 \| channel-settings \/ reviewers block \| the save error is missing \| 2: /,
  );

  const after = plan(made);
  assert.equal(after.request.craft, 'done');
  assert.equal(
    after.step.next,
    'check',
    'a persona blocker in the craft pass does not gate',
  );
});

test('the craft pass is skipped when it will not fit, or there is nothing to look at', () => {
  const late = plan(chosen({ request: { started_at: ago(87) } }));
  assert.equal(late.request.craft, 'skipped');
  assert.match(
    late.request.craft_reason,
    /3 working minutes are left and the craft pass usually takes 5/,
  );
  assert.equal(late.step.next, 'check');

  const bare = plan(chosen({ proto: null }));
  assert.equal(bare.request.craft, 'skipped');
  assert.match(bare.request.craft_reason, /no sketches/);
});
