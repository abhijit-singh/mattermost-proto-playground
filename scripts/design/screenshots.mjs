import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import {
  appendLog,
  capturePath,
  die,
  kebab,
  loadRequest,
  loadYaml,
  nowIso,
  packetDir,
  prototypeDir,
  prototypeHash,
  prototypeSlug,
  readText,
  repoRoot,
  saveRequest,
  sceneList,
  workRoot,
  writeText,
} from './lib.mjs';

const rules = JSON.parse(
  readText(path.join(repoRoot, 'scripts/design/rendered.rules.json')),
);
const MAX_FULL_HEIGHT = 6000;

// The environment could not capture, as opposed to the prototype being wrong.
class CaptureUnavailable extends Error {}

function isMain() {
  return (
    process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
  );
}

function parseViewport(value) {
  const match = /^(\d{3,4})x(\d{3,4})$/.exec(String(value).trim());
  if (!match) {
    die(`Viewport "${value}" is not <width>x<height>.`);
  }
  return {
    name: `${match[1]}x${match[2]}`,
    width: Number(match[1]),
    height: Number(match[2]),
  };
}

async function reachable(url) {
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(2000) });
    return response.ok;
  } catch {
    return false;
  }
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function startServer() {
  const port = await freePort();
  const child = spawn(
    'npx',
    ['vite', '--port', String(port), '--strictPort', '--host', '127.0.0.1'],
    { cwd: workRoot, stdio: 'ignore', detached: true },
  );
  const base = `http://127.0.0.1:${port}`;
  for (let attempt = 0; attempt < 90; attempt += 1) {
    if (child.exitCode != null) {
      break;
    }
    if (await reachable(base)) {
      return { base, stop: () => process.kill(-child.pid) };
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (child.exitCode == null) {
    process.kill(-child.pid);
  }
  throw new CaptureUnavailable('The playground dev server did not start.');
}

async function resolveServer(flagUrl) {
  const given = flagUrl || process.env.DESIGN_PASS_URL;
  if (given) {
    const base = given.replace(/\/$/, '');
    if (!(await reachable(base))) {
      throw new CaptureUnavailable(`Nothing answers at ${base}.`);
    }
    return { base, stop: () => {} };
  }
  return startServer();
}

export async function launchBrowser() {
  const attempts = [];
  if (process.env.DESIGN_PASS_BROWSER) {
    attempts.push({ executablePath: process.env.DESIGN_PASS_BROWSER });
  }
  attempts.push({}, { channel: 'chrome' });
  const errors = [];
  for (const options of attempts) {
    try {
      return await chromium.launch(options);
    } catch (error) {
      errors.push(String(error.message).split('\n')[0]);
    }
  }
  throw new CaptureUnavailable(
    `No browser could be started. ${errors.join(' | ')}`,
  );
}

// Runs in the page. Returns what a reviewer would trip over in this view.
export function inspectPage(notePatterns) {
  const switcherOnly = notePatterns == null;
  const header = [...document.querySelectorAll('header')].find((item) =>
    item.querySelector('[role="tablist"]'),
  );
  const marked = [...document.querySelectorAll('[data-product-frame]')];
  const inChrome = (element) => Boolean(header && header.contains(element));
  const inNote = (element) => Boolean(element.closest('[data-design-note]'));
  const inFrame = (element) =>
    !inChrome(element) &&
    !inNote(element) &&
    (!marked.length || marked.some((frame) => frame.contains(element)));
  const visible = (element) => {
    const rect = element.getBoundingClientRect();
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      element.checkVisibility({
        checkOpacity: true,
        checkVisibilityCSS: true,
      })
    );
  };
  const describe = (element) => {
    if (!element) {
      return 'nothing';
    }
    const name =
      element.getAttribute('aria-label') ||
      (element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60);
    const cls =
      typeof element.className === 'string' && element.className
        ? `.${element.className.split(/\s+/)[0]}`
        : '';
    return `<${element.tagName.toLowerCase()}${cls}>${name ? ` "${name}"` : ''}`;
  };
  // A closed panel keeps its content in the page: hidden from assistive
  // technology, or clipped by a box with no height or width.
  const collapsed = (element) => {
    if (element.closest('[aria-hidden="true"], [inert]')) {
      return true;
    }
    for (let box = element.parentElement; box; box = box.parentElement) {
      const style = getComputedStyle(box);
      if (
        /hidden|clip/.test(`${style.overflowX} ${style.overflowY}`) &&
        (box.clientHeight === 0 || box.clientWidth === 0)
      ) {
        return true;
      }
    }
    return false;
  };
  // A link that wraps has one box per line, and the middle of the whole can be
  // between them, so each box is tried.
  const hitAt = (element) => {
    const boxes = [...element.getClientRects()].filter(
      (rect) => rect.width > 0 && rect.height > 0,
    );
    let reason = 'cannot be scrolled into view';
    for (const rect of boxes.length
      ? boxes
      : [element.getBoundingClientRect()]) {
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      if (x < 0 || y < 0 || x > window.innerWidth || y > window.innerHeight) {
        continue;
      }
      const hit = document.elementFromPoint(x, y);
      if (
        hit &&
        (element.contains(hit) || hit.closest('label')?.control === element)
      ) {
        return { ok: true };
      }
      reason = `covered by ${describe(hit)}`;
    }
    return { ok: false, reason };
  };

  const switcherCovered = header
    ? [...header.querySelectorAll('[role="tab"]')]
        .filter((tab) => visible(tab) && !hitAt(tab).ok)
        .map((tab) => `${describe(tab)} is ${hitAt(tab).reason}`)
    : [];
  if (switcherOnly) {
    return { switcherCovered, unclickable: [], notes: [] };
  }

  const dialogs = [
    ...document.querySelectorAll('[role="dialog"], [role="alertdialog"]'),
  ].filter((dialog) => visible(dialog) && inFrame(dialog));
  const scope = dialogs.length ? dialogs[dialogs.length - 1] : document.body;
  const unclickable = [];
  const controls = scope.querySelectorAll(
    'a[href], button, [role="button"], [role="link"], [role="menuitem"]',
  );
  for (const control of controls) {
    if (
      !inFrame(control) ||
      !visible(control) ||
      control.disabled ||
      control.getAttribute('aria-disabled') === 'true' ||
      collapsed(control)
    ) {
      continue;
    }
    control.scrollIntoView({ block: 'center', inline: 'center' });
    const hit = hitAt(control);
    if (!hit.ok) {
      unclickable.push(`${describe(control)} ${hit.reason}`);
    }
  }

  const patterns = notePatterns.map((pattern) => new RegExp(pattern, 'i'));
  const notes = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const text = (node.textContent || '').trim().replace(/\s+/g, ' ');
    const parent = node.parentElement;
    if (!text || !parent || !inFrame(parent) || !visible(parent)) {
      continue;
    }
    if (patterns.some((pattern) => pattern.test(text)) && !collapsed(parent)) {
      notes.push(text.slice(0, 140));
    }
  }
  return {
    switcherCovered,
    unclickable: [...new Set(unclickable)],
    notes: [...new Set(notes)],
  };
}

// Height the page needs so that nothing in it has to scroll.
function overflowHeight() {
  let extra = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  for (const element of document.querySelectorAll('*')) {
    const style = getComputedStyle(element);
    if (/(auto|scroll)/.test(style.overflowY)) {
      extra = Math.max(extra, element.scrollHeight - element.clientHeight);
    }
  }
  return extra;
}

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

async function openScene(page, url, index) {
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForSelector('header', { timeout: 20000 });
  await settle(page);
  if (index != null) {
    await page.evaluate((position) => {
      document
        .querySelectorAll('header [role="tablist"] [role="tab"]')
        [position].click();
    }, index);
    await settle(page);
  }
}

async function act(page, state) {
  const target = state.click || state.hover;
  if (!target) {
    return;
  }
  const locator = /^[.#[]|^[a-z]+[.#[]/.test(target)
    ? page.locator(target).first()
    : page.getByText(target, { exact: true }).first();
  if (state.click) {
    await locator.click({ timeout: 5000 });
  } else {
    await locator.hover({ timeout: 5000 });
  }
  await settle(page);
}

function stateRows(slug) {
  const file = path.join(packetDir(slug), 'state-matrix.yaml');
  return fs.existsSync(file) ? loadYaml(file) : {};
}

export async function capture(slug, options = {}) {
  const request = loadRequest(slug);
  const dir = prototypeDir(request);
  if (!fs.existsSync(dir)) {
    throw new Error(
      `No prototype at ${path.relative(workRoot, dir)}; nothing to capture.`,
    );
  }
  const route = `/prototypes/${prototypeSlug(request)}`;
  const manifest = path.join(workRoot, 'src', 'manifests', 'prototypes.ts');
  if (!fs.existsSync(manifest) || !readText(manifest).includes(`'${route}'`)) {
    throw new Error(
      `${route} is not registered in src/manifests/prototypes.ts.`,
    );
  }
  const matrix = stateRows(slug);
  const states = Array.isArray(matrix.states) ? matrix.states : [];
  const viewports = [
    rules.default_viewport,
    ...(Array.isArray(matrix.viewports) ? matrix.viewports : []),
  ]
    .filter((value, index, all) => all.indexOf(value) === index)
    .map(parseViewport);
  const registered = sceneList(dir);
  const outDir = path.join(packetDir(slug), 'screenshots');
  const previous = fs.existsSync(capturePath(slug))
    ? JSON.parse(readText(capturePath(slug)))
    : null;
  for (const image of previous?.images || []) {
    fs.rmSync(path.join(outDir, image.file), { force: true });
  }
  fs.mkdirSync(outDir, { recursive: true });

  const server = await resolveServer(options.url);
  let browser;
  const images = [];
  const checks = { unclickable: [], notes_in_frame: [], switcher_covered: [] };
  let scenes = [];
  try {
    browser = await launchBrowser();
    const page = await browser.newPage();
    const url = `${server.base}${route}`;
    for (const viewport of viewports) {
      const suffix =
        viewport.name === viewports[0].name ? '' : `@${viewport.name}`;
      await page.setViewportSize(viewport);
      await openScene(page, url, null);
      const labels = await page.evaluate(() =>
        [
          ...document.querySelectorAll('header [role="tablist"] [role="tab"]'),
        ].map((tab) => (tab.textContent || '').trim()),
      );
      scenes = labels.length
        ? labels.map((label) => ({
            id:
              registered.find((scene) => scene.label === label)?.id ||
              kebab(label),
            label,
          }))
        : [{ id: 'default', label: 'Default' }];

      for (const [index, scene] of scenes.entries()) {
        const select = labels.length ? index : null;
        const record = (found, view) => {
          const where = { scene: scene.id, viewport: viewport.name, view };
          for (const item of found.unclickable) {
            checks.unclickable.push({ ...where, item });
          }
          for (const item of found.notes) {
            checks.notes_in_frame.push({ ...where, item });
          }
        };
        const shoot = async (file, kind, state) => {
          await page.screenshot({ path: path.join(outDir, file) });
          images.push({
            file,
            scene: scene.id,
            state,
            kind,
            viewport: viewport.name,
          });
        };

        await openScene(page, url, select);
        const first = await page.evaluate(inspectPage, null);
        if (first.switcherCovered.length) {
          checks.switcher_covered.push({
            scene: scene.id,
            viewport: viewport.name,
            opening: index === 0,
            item: `${first.switcherCovered.length} of ${labels.length} scene tabs cannot be clicked: ${first.switcherCovered[0]}`,
          });
        }
        await shoot(`${scene.id}${suffix}.png`, 'view', null);

        const extra = await page.evaluate(overflowHeight);
        if (extra > 0) {
          await page.setViewportSize({
            width: viewport.width,
            height: Math.min(viewport.height + extra, MAX_FULL_HEIGHT),
          });
          await settle(page);
          await shoot(`${scene.id}${suffix}.full.png`, 'full', null);
          await page.setViewportSize(viewport);
          await settle(page);
        }
        record(
          await page.evaluate(inspectPage, rules.reviewer_note_patterns),
          'default',
        );

        for (const state of states) {
          if (state.scene !== scene.id || !(state.click || state.hover)) {
            continue;
          }
          await openScene(page, url, select);
          try {
            await act(page, state);
          } catch (error) {
            throw new Error(
              `State "${state.id}" in scene "${scene.id}" could not be reached: ${String(error.message).split('\n')[0]}`,
            );
          }
          await shoot(
            `${scene.id}.${kebab(state.id)}${suffix}.png`,
            'state',
            state.id,
          );
          record(
            await page.evaluate(inspectPage, rules.reviewer_note_patterns),
            state.id,
          );
        }
      }
    }
  } finally {
    if (browser) {
      await browser.close();
    }
    server.stop();
  }

  const git = spawnSync('git', ['rev-parse', '--short', 'HEAD'], {
    cwd: workRoot,
    encoding: 'utf8',
  });
  const result = {
    captured_at: nowIso(),
    commit: git.status === 0 ? git.stdout.trim() : null,
    source_hash: prototypeHash(dir),
    route,
    viewports: viewports.map((viewport) => viewport.name),
    scenes,
    images,
    checks,
  };
  writeText(capturePath(slug), `${JSON.stringify(result, null, 2)}\n`);
  return result;
}

function summary(result) {
  const lines = result.images.map((image) => image.file);
  const {
    unclickable,
    notes_in_frame: notes,
    switcher_covered: covered,
  } = result.checks;
  lines.push(
    `${result.images.length} images, ${result.scenes.length} scenes, ${result.viewports.join(' + ')}`,
    `Unclickable links or buttons: ${unclickable.length}`,
    `Reviewer notes in the product frame: ${notes.length}`,
    `Views that cover the scene switcher: ${covered.length}`,
  );
  for (const item of unclickable) {
    lines.push(`  unclickable | ${item.scene} (${item.view}): ${item.item}`);
  }
  for (const item of notes) {
    lines.push(`  note | ${item.scene} (${item.view}): ${item.item}`);
  }
  for (const item of covered) {
    lines.push(`  switcher | ${item.scene}: ${item.item}`);
  }
  return lines.join('\n');
}

async function main() {
  const args = process.argv.slice(2);
  const slug = args.find((arg) => !arg.startsWith('--'));
  if (!slug) {
    die('usage: node scripts/design/screenshots.mjs <slug> [--url=<base url>]');
  }
  const url = args.find((arg) => arg.startsWith('--url='))?.slice(6);
  const request = loadRequest(slug);
  try {
    const result = await capture(slug, { url });
    if (request.captures) {
      delete request.captures;
      delete request.captures_reason;
      saveRequest(slug, request);
    }
    appendLog(
      slug,
      'capture',
      `${result.images.length} images; unclickable ${result.checks.unclickable.length}, notes ${result.checks.notes_in_frame.length}, switcher ${result.checks.switcher_covered.length}`,
    );
    console.log(summary(result));
  } catch (error) {
    const reason = String(error.message).split('\n')[0];
    if (!(error instanceof CaptureUnavailable)) {
      die(`Capture failed: ${reason}`);
    }
    request.captures = 'unavailable';
    request.captures_reason = reason;
    saveRequest(slug, request);
    appendLog(slug, 'capture unavailable', reason);
    console.error(
      `Capture failed: ${reason}\nRecorded captures: unavailable on the request. The pull request will say the rendered prototype was not captured.`,
    );
    process.exit(2);
  }
}

if (isMain()) {
  await main();
}
