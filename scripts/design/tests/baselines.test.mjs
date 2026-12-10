import assert from 'node:assert/strict';
import test from 'node:test';
import { recordBaselines } from '../stage.mjs';

const missingEntry = {
  field: 'baseline_images',
  value: 'not compared with shipped screens',
  added_by: 'frame',
};

test('an unset baseline counts as missing and is listed once', () => {
  const request = { baseline_images: null, needs_confirmation: [] };
  recordBaselines(request);
  recordBaselines(request);
  assert.equal(request.baseline_images, 'missing');
  assert.deepEqual(request.needs_confirmation, [missingEntry]);
});

test('a present baseline adds nothing and clears an earlier entry', () => {
  const request = {
    baseline_images: 'present',
    needs_confirmation: [
      { field: 'question', value: 'Q? Answer: A', added_by: 'frame' },
      missingEntry,
    ],
  };
  recordBaselines(request);
  assert.equal(request.baseline_images, 'present');
  assert.deepEqual(request.needs_confirmation, [
    { field: 'question', value: 'Q? Answer: A', added_by: 'frame' },
  ]);
});
