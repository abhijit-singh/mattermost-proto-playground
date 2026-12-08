import fs from 'node:fs';
import path from 'node:path';
import {
  isStructured,
  loadCapture,
  loadYaml,
  mdSection,
  mdTable,
  packetDir,
  prototypeDir,
  prototypeHash,
  readText,
  repoRoot,
  sceneIds,
  workRoot,
} from './lib.mjs';

function packetText(slug, name) {
  const file = path.join(packetDir(slug), name);
  return fs.existsSync(file) ? readText(file) : null;
}

function inCheckout(relative) {
  return [workRoot, repoRoot].some((root) =>
    fs.existsSync(path.join(root, relative)),
  );
}

function bare(cell) {
  return String(cell || '')
    .replace(/`/g, '')
    .trim();
}

// The frame tables a run on the current process version must fill.
export function frameFindings(request) {
  const failures = [];
  if (!isStructured(request) || request.stage_frame !== 'complete') {
    return failures;
  }
  const frame = packetText(request.slug, 'frame.md');
  if (frame == null) {
    return ['frame.md is missing.'];
  }
  failures.push(...baselineFailures(request, frame));
  return failures;
}

function baselineFailures(request, frame) {
  const failures = [];
  const section = mdSection(frame, 'Baseline images');
  if (section == null) {
    return ['frame.md has no ## Baseline images section.'];
  }
  if (mdSection(frame, 'Shipped behavior to keep') == null) {
    failures.push('frame.md has no ## Shipped behavior to keep section.');
  }
  if (request.baseline_images !== 'present') {
    return failures;
  }
  const rows = mdTable(section);
  if (!rows.length) {
    failures.push(
      'baseline_images is present and the Baseline images table has no row.',
    );
  }
  for (const row of rows) {
    const image = bare(row.image);
    const label = bare(row.screen) || image;
    if (!image.startsWith('design/baselines/')) {
      failures.push(
        `Baseline image for "${label}" is not under design/baselines/. Copy it into the shared set.`,
      );
    } else if (!inCheckout(image)) {
      failures.push(`Baseline image ${image} does not exist.`);
    }
    for (const column of ['source', 'date', 'role and object']) {
      if (!bare(row[column])) {
        failures.push(`Baseline image for "${label}" has no ${column}.`);
      }
    }
  }
  return failures;
}

function isBuilt(request) {
  return (
    request.tier === 'prototype' ||
    (request.tier === 'tweak' && request.prototype === 'scenes')
  );
}

function matrix(slug) {
  const file = path.join(packetDir(slug), 'state-matrix.yaml');
  return fs.existsSync(file) ? loadYaml(file) : null;
}

// The comparison with shipped screens: which scene pairs with which image, and
// what the build says still differs.
export function parityFindings(request) {
  const failures = [];
  if (
    !isStructured(request) ||
    !isBuilt(request) ||
    request.stage_build !== 'complete'
  ) {
    return failures;
  }
  const states = matrix(request.slug);
  const dir = prototypeDir(request);
  const listed = (states?.scenes || []).filter((scene) => scene.id);
  if (states && fs.existsSync(dir)) {
    for (const id of sceneIds(dir)) {
      if (!listed.some((scene) => scene.id === id)) {
        failures.push(
          `Scene ${id} is not listed under scenes: in state-matrix.yaml.`,
        );
      }
    }
  }
  if (request.baseline_images !== 'present') {
    return failures;
  }
  const frame = packetText(request.slug, 'frame.md') || '';
  const known = mdTable(mdSection(frame, 'Baseline images')).map((row) =>
    bare(row.image),
  );
  for (const scene of listed) {
    if (scene.baseline && !known.includes(bare(scene.baseline))) {
      failures.push(
        `Scene ${scene.id} is paired with ${scene.baseline}, which is not in the frame's Baseline images table.`,
      );
    }
  }
  if (listed.length && !listed.some((scene) => scene.baseline)) {
    failures.push(
      'baseline_images is present and no scene in state-matrix.yaml is paired with a baseline image.',
    );
  }
  const changed = packetText(request.slug, 'changed-from-shipped.md');
  if (changed == null) {
    failures.push(
      'changed-from-shipped.md is missing. Build compares its captures with the baseline images and lists what differs.',
    );
  } else {
    for (const row of mdTable(changed)) {
      if (!bare(row['required by'])) {
        failures.push(
          `Changed from shipped: "${bare(row.difference)}" has no source sentence under Required by.`,
        );
      }
    }
  }
  if (request.stage_handoff === 'complete') {
    const name = request.tier === 'tweak' ? 'design-note.md' : 'handoff.md';
    const artifact = packetText(request.slug, name) || '';
    if (mdSection(artifact, 'Changed from shipped') == null) {
      failures.push(`${name} has no ## Changed from shipped section.`);
    }
  }
  return failures;
}

function reviewStageDone(request) {
  return request.tier === 'explore'
    ? request.stage_explore === 'complete'
    : request.stage_build === 'complete';
}

// What the scripted capture saw in the rendered prototype.
export function renderedFindings(request) {
  const failures = [];
  const warnings = [];
  const dir = prototypeDir(request);
  if (!fs.existsSync(dir)) {
    return { failures, warnings };
  }
  const capture = loadCapture(request.slug);
  if (!capture) {
    if (request.captures === 'unavailable') {
      warnings.push(
        `The rendered prototype was not captured: ${request.captures_reason || 'no reason recorded'}.`,
      );
    } else if (reviewStageDone(request) && isStructured(request)) {
      failures.push(
        `No captures. Run node scripts/design/screenshots.mjs ${request.slug}.`,
      );
    }
    return { failures, warnings };
  }
  if (capture.source_hash !== prototypeHash(dir)) {
    failures.push(
      `Captures are older than the prototype code. Run node scripts/design/screenshots.mjs ${request.slug} again.`,
    );
  }
  for (const item of capture.checks.unclickable) {
    failures.push(
      `Cannot be clicked in scene ${item.scene} (${item.view}, ${item.viewport}): ${item.item}.`,
    );
  }
  for (const item of capture.checks.notes_in_frame) {
    failures.push(
      `Reviewer note inside the product frame in scene ${item.scene}: "${item.item}". Move it to the design note or a [data-design-note] element outside the frame.`,
    );
  }
  for (const item of capture.checks.switcher_covered) {
    const message = `Scene ${item.scene} covers the scene switcher (${item.viewport}): ${item.item}.`;
    if (item.opening) {
      failures.push(
        `${message} The opening scene must leave the switcher usable.`,
      );
    } else {
      warnings.push(message);
    }
  }
  return { failures, warnings };
}
