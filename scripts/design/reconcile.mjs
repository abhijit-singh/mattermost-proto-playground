import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { emitOptionsSketch, emitPacket } from './emit.mjs';
import { staleFindings, staleStrings } from './packet-checks.mjs';
import {
  die,
  isStructured,
  loadCapture,
  loadRequest,
  loadYaml,
  nowIso,
  packetDir,
  prototypeDir,
  readText,
  saveRequest,
  saveYaml,
  sceneIds,
  workRoot,
  writeText,
} from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));

function isMain() {
  return (
    process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
  );
}

function script(name, args) {
  const result = spawnSync(process.execPath, [path.join(here, name), ...args], {
    encoding: 'utf8',
    env: process.env,
  });
  return {
    status: result.status,
    out: `${result.stdout || ''}${result.stderr || ''}`.trim(),
  };
}

function images(slug) {
  const dir = path.join(packetDir(slug), 'screenshots');
  return fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((file) => file.endsWith('.png'))
    : [];
}

// Brings the scenes: list in state-matrix.yaml in line with the scenes in the code.
export function syncScenes(slug, request) {
  const dir = prototypeDir(request);
  const file = path.join(packetDir(slug), 'state-matrix.yaml');
  const result = { added: [], removed: [] };
  if (!fs.existsSync(dir) || !fs.existsSync(file)) {
    return result;
  }
  const inCode = sceneIds(dir);
  const matrix = loadYaml(file);
  const listed = (matrix.scenes || []).filter((scene) => scene.id);
  const known = new Set([
    ...listed.map((scene) => scene.id),
    ...(matrix.states || []).map((state) => state.scene).filter(Boolean),
    ...(loadCapture(slug)?.scenes || []).map((scene) => scene.id),
    ...images(slug).map((file) => file.split(/[.@]/)[0]),
  ]);
  result.removed = [...known].filter((id) => !inCode.includes(id));
  if (matrix.scenes || isStructured(request)) {
    result.added = inCode.filter(
      (id) => !listed.some((scene) => scene.id === id),
    );
    const kept = listed.filter((scene) => inCode.includes(scene.id));
    if (result.added.length || kept.length !== listed.length) {
      matrix.scenes = [
        ...kept,
        ...result.added.map((id) => ({ id, manifest: null, baseline: null })),
      ];
      saveYaml(file, matrix);
    }
  }
  return result;
}

export function reconcile(slug, { why, url, capture = true } = {}) {
  const request = loadRequest(slug);
  const completeFile = path.join(
    packetDir(slug),
    'emit',
    'design-complete.json',
  );
  if (!fs.existsSync(completeFile)) {
    die(
      'reconcile is for a packet whose run has finished. This packet has no emit/design-complete.json.',
    );
  }
  const sketch = JSON.parse(readText(completeFile)).label === 'options sketch';
  const lines = [];

  const scenes = syncScenes(slug, request);
  if (scenes.removed.length) {
    request.removed_scenes = [
      ...new Set([...(request.removed_scenes || []), ...scenes.removed]),
    ];
    saveRequest(slug, request);
  }
  lines.push(
    `Scenes in the code: ${sceneIds(prototypeDir(request)).join(', ') || 'none'}.`,
    `Scenes no longer in the code: ${scenes.removed.join(', ') || 'none'}.`,
    `Scenes added to state-matrix.yaml, each needing its manifest row: ${scenes.added.join(', ') || 'none'}.`,
  );

  if (capture) {
    const shot = script('screenshots.mjs', [
      slug,
      ...(url ? [`--url=${url}`] : []),
    ]);
    if (shot.status === 0) {
      const current = (loadCapture(slug)?.images || []).map(
        (image) => image.file,
      );
      const old = images(slug).filter((file) => !current.includes(file));
      for (const file of old) {
        fs.rmSync(path.join(packetDir(slug), 'screenshots', file));
      }
      lines.push(
        `Recaptured: ${current.length} images.${old.length ? ` Removed images of what is gone: ${old.join(', ')}.` : ''}`,
      );
    } else {
      lines.push(`Capture did not run: ${shot.out.split('\n')[0]}`);
    }
  } else {
    lines.push('Capture was not run (--no-capture).');
  }

  const strings = staleStrings(loadRequest(slug));
  lines.push(
    strings.length
      ? `copy.yaml strings not found word for word in the prototype code, to fix or remove by hand:\n${strings.map((id) => `  - ${id}`).join('\n')}`
      : 'Every copy.yaml string is in the prototype code.',
  );
  const stale = isStructured(request)
    ? []
    : staleFindings(loadRequest(slug), { force: true });
  if (stale.length) {
    lines.push(
      `The packet still describes what is gone:\n${stale.map((item) => `  - ${item}`).join('\n')}`,
    );
  }

  const check = script('check.mjs', [slug, ...(sketch ? [] : ['--final'])]);
  const passed = check.status === 0 && stale.length === 0;
  lines.push(
    check.status === 0
      ? 'design:check passes.'
      : `design:check fails:\n${check.out
          .split('\n')
          .filter((line) => line.startsWith('- '))
          .map((line) => `  ${line}`)
          .join('\n')}`,
  );
  if (sketch) {
    emitOptionsSketch(slug);
    lines.push(
      'Rewrote emit/pr-body.md (options sketch). Update the pull request description from it.',
    );
  } else if (passed) {
    emitPacket(slug);
    lines.push(
      'Rewrote emit/pr-body.md. Update the pull request description from it.',
    );
  } else {
    lines.push(
      'The pull request description was not rewritten. Fix what is listed above and run reconcile again.',
    );
  }

  const log = path.join(packetDir(slug), 'review-log.md');
  const head = spawnSync('git', ['rev-parse', '--short', 'HEAD'], {
    cwd: workRoot,
    encoding: 'utf8',
  }).stdout.trim();
  const entry = `## ${nowIso()} reconcile${head ? ` at ${head}` : ''}\n\n${why ? `Why: ${why}\n\n` : ''}${lines.map((line) => `- ${line}`).join('\n')}\n`;
  writeText(
    log,
    fs.existsSync(log)
      ? `${readText(log).trimEnd()}\n\n${entry}`
      : `# Review log\n\nWhat changed in the packet after the run, and why. \`npm run design:reconcile\` appends to it.\n\n${entry}`,
  );
  return { passed, lines };
}

function main() {
  const args = process.argv.slice(2);
  const slug = args.find(
    (arg, index) => !arg.startsWith('--') && args[index - 1] !== '--why',
  );
  if (!slug) {
    die(
      'usage: npm run design:reconcile -- <slug> [--why "<what changed and why>"] [--url=<base>] [--no-capture]',
    );
  }
  const whyAt = args.indexOf('--why');
  const result = reconcile(slug, {
    why: whyAt === -1 ? null : args[whyAt + 1],
    url: args.find((arg) => arg.startsWith('--url='))?.slice(6),
    capture: !args.includes('--no-capture'),
  });
  console.log(result.lines.map((line) => `- ${line}`).join('\n'));
  console.log(`Appended to design/${slug}/review-log.md`);
  if (!result.passed) {
    process.exit(1);
  }
}

if (isMain()) {
  main();
}
