import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  appendLog,
  die,
  loadRequest,
  packetDir,
  printResult,
  readText,
  saveRequest,
  writeText,
} from './lib.mjs';

function isMain() {
  return (
    process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
  );
}

function confirmsText(request) {
  const confirms = (request.needs_confirmation || [])
    .map(
      (item) => `- ${item.field}: ${item.value} (added_by: ${item.added_by})`,
    )
    .join('\n');
  return confirms || 'None.';
}

function approvalText(request) {
  const designer = request.designer_recommendation;
  const designerText = designer
    ? `${designer.involve ? 'A designer should be involved' : 'A designer is not required'}. ${designer.reason} This is a recommendation, not a gate.`
    : 'No designer recommendation was recorded.';
  return `Decider: ${request.decider}. The person who started this run is the decider and may assign the pull request to someone else.\n\n${designerText}\n`;
}

function optionScores(slug) {
  const file = path.join(packetDir(slug), 'critique-options.md');
  if (!fs.existsSync(file)) {
    return 'No options critique was merged.';
  }
  const text = readText(file);
  const start = text.search(/^## Option /m);
  if (start === -1) {
    return 'No options critique was merged.';
  }
  return text
    .slice(start)
    .split(/^preferred:/m)[0]
    .trim();
}

function sketchBody(slug, request, stopReason) {
  const status = request.chosen_option
    ? `Chosen option: ${request.chosen_option} (${request.chosen_by || 'n/a'})`
    : `**Draft. Nothing is selected.** The run stopped: ${stopReason}`;
  return `# Options sketch (draft): ${request.title}\n\n${status}\n\n## Options and scores\n\nThe options are in \`design/${slug}/options.md\`. Median scores from \`critique-options.md\`:\n\n${optionScores(slug)}\n\nTier: ${request.tier}\nRisk: ${request.risk_score} (${request.approval_required})\n\n## Approval\n\n${approvalText(request)}\n## Needs confirmation\n\n${confirmsText(request)}\n\nThis draft was not posted.\n`;
}

function completeRecord(slug, request, extra) {
  return {
    slug,
    tier: request.tier,
    mode: request.mode,
    posted: false,
    pull_request_opened: false,
    risk_score: request.risk_score,
    approval_required: request.approval_required,
    chosen_option: request.chosen_option,
    chosen_by: request.chosen_by,
    decider: request.decider,
    designer_recommendation: request.designer_recommendation || null,
    needs_confirmation: request.needs_confirmation || [],
    ...extra,
  };
}

export function hasOptions(slug) {
  return fs.existsSync(path.join(packetDir(slug), 'options.md'));
}

export function emitOptionsSketch(slug, stopReason) {
  const request = loadRequest(slug);
  const dir = path.join(packetDir(slug), 'emit');
  const bodyFile = path.join(dir, 'pr-body.md');
  const completeFile = path.join(dir, 'design-complete.json');
  const body = sketchBody(slug, request, stopReason);
  if (
    request.prs === 1 &&
    fs.existsSync(completeFile) &&
    fs.existsSync(bodyFile) &&
    readText(bodyFile) === body
  ) {
    return JSON.parse(readText(completeFile));
  }
  writeText(bodyFile, body);
  const complete = completeRecord(slug, request, {
    stop: request.chosen_option ? 'emit' : 'escalate',
    prs: 1,
    targets: 'playground',
    draft: true,
  });
  writeText(completeFile, JSON.stringify(complete, null, 2));
  request.prs = 1;
  saveRequest(slug, request);
  appendLog(
    slug,
    'emit options sketch',
    'Draft pull request body only. Posted nothing.',
  );
  return complete;
}

export function emitPacket(slug) {
  const request = loadRequest(slug);
  if (request.check_ok !== true) {
    die('Refusing to emit before a passing final design:check.');
  }
  const built =
    request.tier === 'prototype' ||
    (request.tier === 'tweak' && request.prototype === 'scenes');
  const sketch =
    request.tier === 'explore' &&
    request.chosen_option != null &&
    hasOptions(slug);
  const dir = path.join(packetDir(slug), 'emit');
  const approval = approvalText(request);
  writeText(
    path.join(dir, 'pr-body.md'),
    sketch
      ? sketchBody(slug, request, '')
      : `# ${request.title}\n\nTier: ${request.tier}\nSize: ${request.size}\nCompliance: ${request.compliance}\nChosen option: ${request.chosen_option || 'n/a'}\nChosen by: ${request.chosen_by || 'n/a'}\nRisk: ${request.risk_score} (${request.approval_required})\n\n## Approval\n\n${approval}\n## Needs confirmation\n\n${confirmsText(request)}\n\nThis draft was not posted.\n`,
  );
  writeText(
    path.join(dir, 'source-comment.md'),
    `Design Pass prepared a ${request.tier} result for ${request.source_ref}.\n\n${approval}\nThis comment was not posted.\n`,
  );
  writeText(
    path.join(dir, 'seed-log.md'),
    `# Seed log draft\n\nslug: ${slug}\noutcome: ${request.outcome_headline}\n\nA person opens any Seed pull request. This file was not written to internal-product-knowledge.\n`,
  );
  const opens = built || sketch;
  const complete = completeRecord(slug, request, {
    stop: 'emit',
    prs: opens ? 1 : 0,
    targets: opens ? 'playground' : 'none',
    ...(sketch ? { draft: true } : {}),
  });
  writeText(
    path.join(dir, 'design-complete.json'),
    JSON.stringify(complete, null, 2),
  );
  request.prs = complete.prs;
  saveRequest(slug, request);
  appendLog(slug, 'emit', 'Drafts only. Posted nothing.');
  return complete;
}

function main() {
  const slug = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
  if (!slug) {
    die('usage: npm run design:emit -- <slug>');
  }
  const complete = emitPacket(slug);
  printResult({
    slug,
    wrote: 'design/' + slug + '/emit/',
    posted: false,
    prs: complete.prs,
    targets: complete.targets,
  });
}

if (isMain()) {
  main();
}
