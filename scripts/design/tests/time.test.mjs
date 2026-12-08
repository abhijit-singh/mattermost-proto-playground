import assert from 'node:assert/strict';
import { loadRubric } from '../lib.mjs';
import { decideOptions } from '../loop.mjs';
import { framed, plan, read, run, test } from './harness.mjs';

const ago = (minutes) =>
  new Date(Date.now() - minutes * 60000)
    .toISOString()
    .replace(/\.\d{3}Z$/, 'Z');

test('time spent waiting for a person is not counted', () => {
  const spent = plan(framed({ request: { started_at: ago(120) } }));
  assert.equal(spent.step.stop, 'escalate');
  assert.match(spent.step.reason, /90 working minutes are spent/);

  const waited = plan(
    framed({ request: { started_at: ago(120), waited_minutes: 60 } }),
  );
  assert.equal(waited.step.next, 'build', JSON.stringify(waited.step));
});

test('a wait the script started ends when the run moves on', () => {
  const { step, request } = plan(
    framed({
      request: {
        started_at: ago(100),
        waiting_since: ago(40),
        waiting_by: 'script',
      },
    }),
  );
  assert.equal(step.next, 'build', JSON.stringify(step));
  assert.equal(request.waiting_since, null);
  assert.ok(request.waited_minutes >= 39.9 && request.waited_minutes <= 40.5);
});

test('a gap starts the wait', () => {
  const made = framed({ request: { outcome_headline: null } });
  const { step, request } = plan(made);
  assert.equal(step.stop, 'gap');
  assert.ok(request.waiting_since);
  assert.equal(request.waiting_by, 'script');
  assert.match(
    read(made.dir, 'log.md'),
    /waiting[\s\S]*This time is not counted/,
  );
});

test('autopilot does not wait; gated mode can, and resumes', () => {
  const auto = framed({ request: { mode: 'autopilot' } });
  const refused = run(
    'stage.mjs',
    [auto.slug, 'wait', '--reason', 'login'],
    auto.root,
  );
  assert.equal(refused.status, 1);
  assert.match(refused.out, /A run in autopilot does not wait for a person/);

  const gated = framed({ request: { started_at: ago(50) } });
  assert.equal(
    run(
      'stage.mjs',
      [gated.slug, 'wait', '--reason', 'test server login'],
      gated.root,
    ).status,
    0,
  );
  assert.match(read(gated.dir, 'request.yaml'), /waiting_by: person/);
  assert.equal(run('stage.mjs', [gated.slug, 'resume'], gated.root).status, 0);
  assert.match(read(gated.dir, 'request.yaml'), /waiting_since: null/);
});

test('a round that cannot be scored before the limit is not started', () => {
  const late = plan(
    framed({ request: { started_at: ago(80), stage_build: 'pending' } }),
  );
  assert.equal(late.step.stop, 'escalate');
  assert.match(
    late.step.reason,
    /10 working minutes are left and build plus critique usually takes 17\. The run stops with the last scored state/,
  );
  assert.equal(late.request.build_round ?? 0, 0);

  const slow = plan(
    framed({
      request: {
        started_at: ago(50),
        stage_build: 'pending',
        stage_times: [
          { stage: 'build', started: ago(50), ended: ago(15), minutes: 35 },
          { stage: 'critique', started: ago(15), ended: ago(5), minutes: 10 },
        ],
      },
    }),
  );
  assert.match(slow.step.reason, /build plus critique usually takes 45/);
});

test('each step is stamped when it is handed out and when the run comes back', () => {
  const made = framed({ request: { started_at: ago(5) } });
  const first = plan(made);
  assert.equal(first.step.next, 'build');
  assert.deepEqual(
    first.request.stage_times.map((entry) => [entry.stage, entry.ended]),
    [['build', null]],
  );
  run('stage.mjs', [made.slug, 'complete', 'build'], made.root);
  const second = plan(made);
  assert.equal(second.step.next, 'critique');
  const [build, critique] = second.request.stage_times;
  assert.ok(build.ended && build.minutes != null);
  assert.deepEqual([critique.stage, critique.ended], ['critique', null]);
});

// The last scores of the Data Spillage trial: B missed the bar by one point in total.
const TRIAL = {
  A: { 1: 3, 2: 5, 3: 4, 4: 3, 5: 5, 6: 5, 7: 3 },
  B: { 1: 4, 2: 5, 3: 3, 4: 3, 5: 4, 6: 4, 7: 4 },
};

function decide(extra) {
  return decideOptions({
    round: 1,
    phase: 'explore',
    scoresByOption: TRIAL,
    preferred: 'B',
    sendBackTo: 'explore',
    explorerPick: 'B',
    rubric: loadRubric().options,
    ...extra,
  });
}

test('an option short only on evidence the run does not have is not sent back', () => {
  assert.equal(decide({ evidenceMissing: false }).action, 'back-edge');
  const stopped = decide({ evidenceMissing: true });
  assert.equal(stopped.action, 'escalate');
  assert.equal(stopped.recommend, 'B');
  assert.match(
    stopped.reason,
    /Option B is under 4 only on Grounded and Tests the assumptions/,
  );
});

test('an option short on a line a sketch can fix still goes back', () => {
  const scores = { B: { ...TRIAL.B, 5: 3 } };
  assert.equal(
    decide({ evidenceMissing: true, scoresByOption: scores }).action,
    'back-edge',
  );
});
