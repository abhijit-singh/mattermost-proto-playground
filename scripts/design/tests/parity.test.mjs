import assert from 'node:assert/strict';
import test from 'node:test';
import { baselinePairs } from '../brief.mjs';
import { loadRubric, scorePasses } from '../lib.mjs';
import { verdictForScores } from '../loop.mjs';

const frame = `# Frame

## Baseline images

One row per screen the change touches.

| Screen | Image | Source |
| ------ | ----- | ------ |
| User attributes | design/demo/baselines/attributes.png | kickoff |
| Policy editor | design/demo/baselines/editor.png | kickoff |

## Change manifest
`;

test('each capture is paired with the baseline of its screen', () => {
  const pairs = baselinePairs(frame, [
    'design/demo/screenshots/user-attributes-list.png',
    'design/demo/screenshots/user-attributes-empty.png',
    'design/demo/screenshots/settings.png',
  ]);
  assert.match(pairs, /^## Baseline pairs/);
  assert.match(
    pairs,
    /\| User attributes \| design\/demo\/baselines\/attributes\.png \| design\/demo\/screenshots\/user-attributes-list\.png, design\/demo\/screenshots\/user-attributes-empty\.png \|/,
  );
  assert.match(pairs, /\| Policy editor \| [^|]+ \| no capture \|/);
  assert.match(
    pairs,
    /Captures with no baseline: design\/demo\/screenshots\/settings\.png/,
  );
});

test('a capture pairs only with the screen it names most closely', () => {
  const pairs = baselinePairs(
    `## Baseline images

| Screen | Image | Source |
| ------ | ----- | ------ |
| Channel | design/demo/baselines/channel.png | kickoff |
| Channel settings | design/demo/baselines/settings.png | kickoff |
`,
    [
      'design/demo/screenshots/channel.png',
      'design/demo/screenshots/channel-settings-empty.png',
      'design/demo/screenshots/channelish.png',
    ],
  );
  assert.match(
    pairs,
    /\| Channel \| [^|]+ \| design\/demo\/screenshots\/channel\.png \|/,
  );
  assert.match(
    pairs,
    /\| Channel settings \| [^|]+ \| design\/demo\/screenshots\/channel-settings-empty\.png \|/,
  );
  assert.match(pairs, /Captures with no baseline: [^\n]*channelish\.png/);
});

test('a frame with no baseline rows gives no pairs', () => {
  assert.equal(baselinePairs('# Frame\n', ['a.png']), '');
});

const lines = loadRubric().prototype.lines;
const allFours = Object.fromEntries(lines.map((line) => [line.id, 4]));

test('line 2 is must-pass only when a baseline exists', () => {
  const scores = { ...allFours, 2: 3, 5: 5 };
  assert.equal(scorePasses(scores, lines, 0, false).ok, true);
  assert.deepEqual(scorePasses(scores, lines, 0, true), {
    ok: false,
    reason: 'must-pass line 2 is below 4',
  });
});

test('line 2 dropping below 4 is a regression when a baseline exists', () => {
  const previous = { ...allFours };
  const current = { ...allFours, 2: 3, 5: 5 };
  assert.equal(
    verdictForScores(current, previous, 0, 0, lines, 0, true).verdict,
    'regression',
  );
  assert.equal(
    verdictForScores(current, previous, 0, 0, lines, 0, false).verdict,
    'pass',
  );
});
