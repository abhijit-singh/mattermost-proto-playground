import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  die,
  loadCapture,
  loadRequest,
  loadYaml,
  packetDir,
  readText,
} from './lib.mjs';

const KINDS = ['critique', 'critique-options', 'verify', 'persona', 'craft'];

// The one control explore says carries the design.
function hardestControl(options) {
  const match = /^Hardest control:[ \t]*(\S.*)$/im.exec(options);
  return match ? `Hardest control: ${match[1]}` : '';
}

function isMain() {
  return (
    process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
  );
}

function section(markdown, heading) {
  const pattern = new RegExp(`^## ${heading}\\s*$`, 'im');
  const match = pattern.exec(markdown);
  if (!match) {
    return '';
  }
  const rest = markdown.slice(match.index);
  const next = rest.slice(1).search(/^## /m);
  return next === -1 ? rest.trim() : rest.slice(0, next + 1).trim();
}

function chosenOption(markdown, optionId) {
  if (!optionId) {
    return '';
  }
  const parts = markdown.split(/^## Option /m).slice(1);
  const found = parts.find((part) => part.trim().startsWith(optionId));
  return found ? `## Option ${found.trim()}` : '';
}

// Each scene's captures beside the shipped image it is compared with.
function imagePairs(slug, request) {
  if (request.baseline_images !== 'present') {
    return `baseline_images: ${request.baseline_images || 'not recorded'}\nThere is no shipped image to compare with. Shipped parity is not scored.`;
  }
  const matrixFile = path.join(packetDir(slug), 'state-matrix.yaml');
  const scenes = fs.existsSync(matrixFile)
    ? loadYaml(matrixFile).scenes || []
    : [];
  const images = loadCapture(slug)?.images || [];
  const lines = scenes
    .filter((scene) => scene.id)
    .map((scene) => {
      const captures = images
        .filter((image) => image.scene === scene.id)
        .map((image) => `design/${slug}/screenshots/${image.file}`);
      const shown = captures.length ? captures.join(', ') : 'not captured';
      return scene.baseline
        ? `- ${scene.id}: ${shown} <-> ${scene.baseline}`
        : `- ${scene.id}: ${shown} <-> no baseline, this screen is new`;
    });
  return [
    'baseline_images: present',
    '## Image pairs',
    lines.length
      ? lines.join('\n')
      : 'state-matrix.yaml lists no scenes. Pair the captures with the Baseline images table yourself.',
    'Known Compass gaps, reported and not scored: design/baselines/known-compass-gaps.md',
  ].join('\n\n');
}

function packetFile(dir, name) {
  const file = path.join(dir, name);
  return fs.existsSync(file) ? readText(file).trim() : '';
}

export function buildBrief(slug, kind, persona) {
  const request = loadRequest(slug);
  const dir = packetDir(slug);
  const frame = fs.existsSync(path.join(dir, 'frame.md'))
    ? readText(path.join(dir, 'frame.md'))
    : '';
  const research = fs.existsSync(path.join(dir, 'research.md'))
    ? readText(path.join(dir, 'research.md'))
    : '';
  const options = fs.existsSync(path.join(dir, 'options.md'))
    ? readText(path.join(dir, 'options.md'))
    : '';
  const header = [
    `slug: ${slug}`,
    `kind: ${kind}`,
    `tier: ${request.tier}`,
    `size: ${request.size}`,
    `risk_score: ${request.risk_score}`,
    `approval_required: ${request.approval_required}`,
    `chosen_option: ${request.chosen_option || ''}`,
    kind === 'critique-options'
      ? 'This brief omits the explorer recommendation and any earlier critique. Read options.md for the options.'
      : 'This brief omits the other options, the explorer recommendation, persona.md, and any earlier critique.',
  ].join('\n');
  if (kind === 'persona') {
    return [
      header,
      section(frame, 'Problem'),
      section(frame, 'Outcome'),
      section(frame, 'Users'),
      section(frame, 'Decided'),
      section(frame, 'Claims'),
      section(research, 'Claims'),
      section(frame, 'Assumptions'),
      request.tier === 'explore' ? hardestControl(options) : '',
      request.tier === 'explore'
        ? chosenOption(options, request.chosen_option)
        : '',
      persona ? `persona: ${persona}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }
  const parts = [
    header,
    section(frame, 'Problem'),
    section(frame, 'Outcome'),
    section(frame, 'Baseline map'),
    section(frame, 'Baseline images'),
    section(frame, 'Shipped behavior to keep'),
    section(frame, 'Decided'),
    section(frame, 'Claims'),
    section(research, 'Claims'),
    section(frame, 'Change manifest'),
    section(frame, 'Proposed controls'),
    'Standing design rules: design/standing-rules.md',
    imagePairs(slug, request),
    section(frame, 'Assumptions'),
    section(research, 'Prior decisions'),
    section(research, 'Sibling work'),
    section(research, 'Control table'),
  ];
  if (kind === 'critique-options') {
    return parts.filter(Boolean).join('\n\n');
  }
  parts.push(
    chosenOption(options, request.chosen_option),
    packetFile(dir, 'changed-from-shipped.md'),
  );
  if (kind === 'craft') {
    parts.push(
      hardestControl(options),
      'This is the advisory craft pass on a sketch. Score only lines 2, 4, 6 and 8.',
    );
  }
  if (kind === 'verify') {
    const check = path.join(dir, 'check.md');
    parts.push(
      fs.existsSync(check) ? readText(check) : 'design:check output: none yet',
    );
  }
  return parts.filter(Boolean).join('\n\n');
}

function main() {
  const args = process.argv.slice(2).filter((arg) => arg !== '--json');
  const [slug, kind, persona] = args;
  if (!slug || !KINDS.includes(kind)) {
    die(
      'usage: node scripts/design/brief.mjs <slug> critique|critique-options|verify|craft|persona <persona>',
    );
  }
  if (kind === 'persona' && !persona) {
    die('persona brief requires the persona slug.');
  }
  console.log(buildBrief(slug, kind, persona));
}

if (isMain()) {
  main();
}
