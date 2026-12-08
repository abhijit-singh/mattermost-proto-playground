import fs from 'node:fs';
import {
  loadCapture,
  isStructured,
  prototypeDir,
  prototypeHash,
} from './lib.mjs';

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
