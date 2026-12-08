import assert from 'node:assert/strict';
import { prototypeHash } from '../lib.mjs';
import { inspectPage, launchBrowser } from '../screenshots.mjs';
import {
  MATRIX_YAML,
  SCENES_TS,
  addToPacket,
  fixture,
  frameMd,
  read,
  run,
  test,
} from './harness.mjs';

const NOTE_PATTERNS = ['^(assumption|not confirmed)\\s*[:—–-]'];

function built(request = {}) {
  return fixture({
    request: { stage_build: 'complete', ...request },
    packet: {
      'frame.md': frameMd(),
      'state-matrix.yaml': MATRIX_YAML,
      'copy.yaml': 'strings: []\n',
    },
    proto: { 'fixtureScenes.ts': SCENES_TS },
  });
}

function withCapture(made, checks = {}, hash = prototypeHash(made.protoDir)) {
  addToPacket(made, {
    'screenshots/capture.json': {
      captured_at: '2026-12-08T00:00:00Z',
      source_hash: hash,
      route: '/prototypes/fixture',
      viewports: ['1440x900'],
      scenes: [
        { id: 'list', label: 'List' },
        { id: 'detail', label: 'Detail' },
      ],
      images: [
        { file: 'list.png', scene: 'list', state: null, kind: 'view' },
        { file: 'detail.png', scene: 'detail', state: null, kind: 'view' },
      ],
      checks: {
        unclickable: [],
        notes_in_frame: [],
        switcher_covered: [],
        ...checks,
      },
    },
  });
  return made;
}

const where = { scene: 'list', viewport: '1440x900', view: 'default' };

test('check passes on a clean capture', () => {
  const made = withCapture(built());
  const result = run('check.mjs', [made.slug], made.root);
  assert.equal(result.status, 0, result.out);
});

test('check fails on a link nobody can click', () => {
  const made = withCapture(built(), {
    unclickable: [{ ...where, item: '<a> "Channel Configuration" covered' }],
  });
  const result = run('check.mjs', [made.slug], made.root);
  assert.equal(result.status, 1);
  assert.match(result.out, /Cannot be clicked in scene list/);
});

test('check fails on a reviewer note inside the product frame', () => {
  const made = withCapture(built(), {
    notes_in_frame: [{ ...where, item: 'Assumption: the skip is the plan.' }],
  });
  const result = run('check.mjs', [made.slug], made.root);
  assert.equal(result.status, 1);
  assert.match(result.out, /Reviewer note inside the product frame/);
});

test('check fails when the opening scene covers the scene switcher', () => {
  const made = withCapture(built(), {
    switcher_covered: [{ ...where, opening: true, item: '5 of 5 tabs' }],
  });
  const result = run('check.mjs', [made.slug], made.root);
  assert.equal(result.status, 1);
  assert.match(result.out, /opening scene must leave the switcher usable/);
});

test('a later scene that covers the switcher is a warning', () => {
  const made = withCapture(built(), {
    switcher_covered: [{ ...where, opening: false, item: '5 of 5 tabs' }],
  });
  const result = run('check.mjs', [made.slug], made.root);
  assert.equal(result.status, 0, result.out);
  assert.match(result.out, /warning: Scene list covers the scene switcher/);
  assert.match(read(made.dir, 'check.md'), /## Warnings/);
});

test('check fails when captures are older than the code', () => {
  const made = withCapture(built(), {}, 'stale');
  const result = run('check.mjs', [made.slug], made.root);
  assert.equal(result.status, 1);
  assert.match(result.out, /Captures are older than the prototype code/);
});

test('check fails when a built prototype was never captured', () => {
  const made = built();
  const result = run('check.mjs', [made.slug], made.root);
  assert.equal(result.status, 1);
  assert.match(result.out, /No captures/);
});

test('a recorded capture failure is a warning, and old packets are exempt', () => {
  const unavailable = built({
    captures: 'unavailable',
    captures_reason: 'No browser could be started.',
  });
  const first = run('check.mjs', [unavailable.slug], unavailable.root);
  assert.equal(first.status, 0, first.out);
  assert.match(first.out, /was not captured: No browser/);

  const old = built({ design_pass_version: '2026-11-24.3' });
  const second = run('check.mjs', [old.slug], old.root);
  assert.equal(second.status, 0, second.out);
});

test('a capture the environment cannot take is recorded, not faked', () => {
  const made = built();
  const manifest = "path: '/prototypes/fixture',\n";
  addToPacket(made, { '../../src/manifests/prototypes.ts': manifest });
  const result = run(
    'screenshots.mjs',
    [made.slug, '--url=http://127.0.0.1:9'],
    made.root,
  );
  assert.equal(result.status, 2, result.out);
  assert.match(read(made.dir, 'request.yaml'), /captures: unavailable/);
  const check = run('check.mjs', [made.slug], made.root);
  assert.equal(check.status, 0, check.out);
  assert.match(check.out, /was not captured/);
});

test('capture refuses a prototype that has no route', () => {
  const made = built();
  const result = run('screenshots.mjs', [made.slug], made.root);
  assert.equal(result.status, 1);
  assert.match(result.out, /is not registered in src\/manifests/);
  assert.doesNotMatch(read(made.dir, 'request.yaml'), /captures:/);
});

const VERIFY_SCORES = `| # | Line | Score | Evidence |
|---|---|---|---|
${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((id) => `| ${id} | line | 4 | seen |`).join('\n')}
`;

function verifySamples(made, images) {
  const files = {};
  for (const sample of [1, 2, 3]) {
    files[`rounds/verify-1/verify.sample-${sample}.md`] =
      `# Verify\n\n${VERIFY_SCORES}\n## Images\n\n${images}\n\n## Findings\n\n- none\n`;
  }
  addToPacket(made, files);
}

test('a merge rejects a sample that has no line for a captured image', () => {
  const made = withCapture(built({ verify_round: 1 }));
  verifySamples(made, '- list.png: table with the warning row');
  const result = run('loop.mjs', [made.slug, 'merge-verify'], made.root);
  assert.equal(result.status, 1);
  assert.match(result.out, /no line under "## Images" for: detail\.png/);
});

test('a merge accepts samples with one line per captured image', () => {
  const made = withCapture(built({ verify_round: 1 }));
  verifySamples(
    made,
    '- list.png: table with the warning row\n- `detail.png`: banner above the rule rows',
  );
  const result = run('loop.mjs', [made.slug, 'merge-verify'], made.root);
  assert.equal(result.status, 0, result.out);
});

const PAGE = `
<header>
  <div role="tablist"><button role="tab">One</button><button role="tab">Two</button></div>
</header>
<main style="position: relative; height: 600px">
  <a href="#" id="hidden">Channel Configuration</a>
  <div style="position: absolute; inset: 0; background: white">message box</div>
  <button style="position: relative">Save</button>
  <p style="position: relative">Assumption: skipped at send time.</p>
  <p style="position: relative" data-design-note>Not confirmed: PM has not said.</p>
</main>`;

test('the page inspection finds covered controls and reviewer notes', async () => {
  let browser;
  try {
    browser = await launchBrowser();
  } catch {
    return 'skipped, no browser on this machine';
  }
  try {
    const page = await browser.newPage();
    await page.setContent(PAGE);
    const found = await page.evaluate(inspectPage, NOTE_PATTERNS);
    assert.equal(found.unclickable.length, 1, JSON.stringify(found));
    assert.match(found.unclickable[0], /Channel Configuration.*covered by/);
    assert.deepEqual(found.notes, ['Assumption: skipped at send time.']);
    assert.deepEqual(found.switcherCovered, []);

    await page.setContent(
      `${PAGE}<div role="dialog" style="position: fixed; inset: 0; background: white"><button>Delete</button></div>`,
    );
    const modal = await page.evaluate(inspectPage, NOTE_PATTERNS);
    assert.equal(modal.switcherCovered.length, 2);
    assert.deepEqual(modal.unclickable, []);

    await page.setContent(`<header><div role="tablist"><button role="tab">One</button></div></header>
<main data-product-frame style="width: 200px">
  <p>Applies to every team unless a <a href="#scheme">Team Override Scheme with a long name</a> is set.</p>
  <section style="overflow: hidden">
    <button>Team Administrators</button>
    <div aria-hidden="true" style="display: grid; grid-template-rows: 0fr">
      <div style="overflow: hidden"><button>Collapse Teams</button><p>Assumption: closed.</p></div>
    </div>
  </section>
  <div style="height: 0; overflow: hidden"><a href="#all">All Members</a></div>
</main>`);
    const closed = await page.evaluate(inspectPage, NOTE_PATTERNS);
    assert.deepEqual(closed.unclickable, [], JSON.stringify(closed));
    assert.deepEqual(closed.notes, []);
  } finally {
    await browser.close();
  }
});
