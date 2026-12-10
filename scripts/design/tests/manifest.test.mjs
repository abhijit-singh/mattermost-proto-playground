import assert from 'node:assert/strict';
import test from 'node:test';
import { reviewScope } from '../brief.mjs';
import fs from 'node:fs';
import {
  sceneFilesNotListed,
  sceneKey,
  scenesWithoutManifest,
  versionAtLeast,
} from '../check.mjs';
import { manifestRows, parseYaml } from '../lib.mjs';

const frame = `# Frame

## Change manifest

One row for each thing the run will change.

| ID  | Surface | Element | Change | Required by | Ground |
| --- | ------- | ------- | ------ | ----------- | ------ |
| M1 | Attributes page | Row indicator | Add a warning icon | "flag rows" | source |
| M2 | Policy editor | Rule list | Name the deleted attribute | "explain it" | source |
| M3 | Channel settings | Banner | Shipped bug | — | adjacent |

## Compass components
`;

test('manifest rows are read by column name', () => {
  const rows = manifestRows(frame);
  assert.deepEqual(
    rows.map((row) => [row.id, row.surface, row.ground]),
    [
      ['M1', 'Attributes page', 'source'],
      ['M2', 'Policy editor', 'source'],
      ['M3', 'Channel settings', 'adjacent'],
    ],
  );
});

test('a scene fails only when it names no manifest row', () => {
  const matrix = {
    scenes: [
      { id: 'list', manifest: 'M1' },
      { id: 'editor', manifest: 'M2, M1' },
      { id: 'extra', manifest: null },
      { id: 'typo', manifest: 'M9' },
      { id: 'banner', manifest: 'M3' },
      { id: 'mixed', manifest: 'M3, M1' },
      { id: null, manifest: null },
    ],
  };
  assert.deepEqual(scenesWithoutManifest(matrix, frame), [
    'extra',
    'typo',
    'banner',
  ]);
});

test('every scene file needs a scenes entry', () => {
  assert.equal(sceneKey('PolicyEditorScene.tsx'), 'policy-editor');
  assert.equal(sceneKey('policy-editor'), 'policy-editor');
  assert.equal(sceneKey('DMScene.tsx'), 'dm');
  const matrix = { scenes: [{ id: 'policy-editor', manifest: 'M2' }] };
  assert.deepEqual(
    sceneFilesNotListed(matrix, ['PolicyEditorScene.tsx', 'BannerScene.tsx']),
    ['BannerScene.tsx'],
  );
  assert.deepEqual(sceneFilesNotListed({}, ['ListScene.tsx']), [
    'ListScene.tsx',
  ]);
});

test('the state-matrix template parses with its placeholder scene only', () => {
  const matrix = parseYaml(
    fs.readFileSync('design/templates/state-matrix.yaml', 'utf8'),
  );
  assert.deepEqual(matrix.scenes, [{ id: null, manifest: null }]);
  assert.equal(
    matrix.scenes.some((scene) => scene.id),
    false,
  );
});

test('the scene check applies from the manifest version on', () => {
  assert.equal(versionAtLeast('2026-11-24.3', '2026-12-10.1'), false);
  assert.equal(versionAtLeast(null, '2026-12-10.1'), false);
  assert.equal(versionAtLeast('2026-12-10.1', '2026-12-10.1'), true);
  assert.equal(versionAtLeast('2026-12-10.10', '2026-12-10.9'), true);
});

test('the review scope lists drawn manifest rows, not adjacent ones', () => {
  const scope = reviewScope(frame, '');
  assert.match(scope, /^## Review scope/);
  assert.match(scope, /\| M1 \| Attributes page \|/);
  assert.match(scope, /\| M2 \| Policy editor \|/);
  assert.doesNotMatch(scope, /M3/);
});

test('without a manifest the review scope falls back to the after-flow', () => {
  const option = `## Option A

Interaction model: inline

### After-flow

The row shows an icon; the editor names the attribute.

Precedent or novelty: shipped
`;
  const scope = reviewScope('', option);
  assert.match(
    scope,
    /The row shows an icon; the editor names the attribute\./,
  );
  assert.doesNotMatch(scope, /Precedent/);
});
