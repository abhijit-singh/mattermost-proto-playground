import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  die,
  kebab,
  loadRequest,
  manifestRows,
  packetDir,
  readText,
  sectionTable,
} from './lib.mjs';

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

const OPTION_FIELD =
  /^(#{1,3} |(Interaction model|Precedent or novelty|Compass component map|Roadmap doors):)/i;

function afterFlow(option) {
  const lines = option.split(/\r?\n/);
  const start = lines.findIndex((line) => /^#{2,3} After-flow\s*$/i.test(line));
  if (start === -1) {
    return '';
  }
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => OPTION_FIELD.test(line));
  return (end === -1 ? rest : rest.slice(0, end)).join('\n').trim();
}

export function reviewScope(frame, option) {
  const rows = manifestRows(frame).filter(
    (row) => !/^adjacent\b/i.test(row.ground || ''),
  );
  if (rows.length) {
    return [
      '## Review scope',
      'Score only what these change manifest rows add or alter. Everything else is shipped.',
      [
        '| ID | Surface | Element | Change |',
        '| --- | --- | --- | --- |',
        ...rows.map(
          (row) =>
            `| ${row.id} | ${row.surface} | ${row.element} | ${row.change} |`,
        ),
      ].join('\n'),
    ].join('\n\n');
  }
  const flow = afterFlow(option);
  return [
    '## Review scope',
    'Score only what the chosen option adds or alters. Everything else is shipped.',
    flow
      ? `After-flow of the chosen option:\n\n${flow}`
      : 'The chosen option has no after-flow. Score only what its section says changes.',
  ].join('\n\n');
}

export function baselinePairs(frame, captures) {
  const rows = sectionTable(frame, 'Baseline images').filter(
    (row) => row.image,
  );
  if (!rows.length) {
    return '';
  }
  const keys = rows.map((row) => kebab(row.screen || ''));
  const owner = new Map();
  for (const file of captures) {
    const stem = path
      .basename(file)
      .replace(/\.[^.]+$/, '')
      .toLowerCase();
    let best = -1;
    keys.forEach((key, index) => {
      const fits = key && (stem === key || stem.startsWith(`${key}-`));
      if (fits && (best === -1 || key.length > keys[best].length)) {
        best = index;
      }
    });
    if (best !== -1) {
      owner.set(file, best);
    }
  }
  const lines = rows.map((row, index) => {
    const matched = captures.filter((file) => owner.get(file) === index);
    return `| ${row.screen} | ${row.image} | ${matched.join(', ') || 'no capture'} |`;
  });
  const unpaired = captures.filter((file) => !owner.has(file));
  return [
    '## Baseline pairs',
    'Open both images of each pair and score line 2 against them. Line 2 is must-pass.',
    [
      '| Screen | Baseline | Build capture |',
      '| --- | --- | --- |',
      ...lines,
    ].join('\n'),
    unpaired.length ? `Captures with no baseline: ${unpaired.join(', ')}` : '',
  ]
    .filter(Boolean)
    .join('\n\n');
}

function captureFiles(slug) {
  const dir = path.join(packetDir(slug), 'screenshots');
  return fs.existsSync(dir)
    ? fs
        .readdirSync(dir)
        .filter((name) => /\.(png|jpe?g|webp)$/i.test(name))
        .sort()
        .map((name) => `design/${slug}/screenshots/${name}`)
    : [];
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
    `risk_score: ${request.risk_score}`,
    `approval_required: ${request.approval_required}`,
    `chosen_option: ${request.chosen_option || ''}`,
    'This brief omits the other options, the explorer recommendation, persona.md, and any earlier critique.',
  ].join('\n');
  if (kind === 'persona') {
    return [
      header,
      section(frame, 'Problem'),
      section(frame, 'Outcome'),
      section(frame, 'Users'),
      section(frame, 'Assumptions'),
      section(research, 'Prior decisions'),
      persona ? `persona: ${persona}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');
  }
  const option = chosenOption(options, request.chosen_option);
  const parts = [
    header,
    reviewScope(frame, option),
    request.baseline_images === 'present'
      ? baselinePairs(frame, captureFiles(slug))
      : '',
    section(frame, 'Problem'),
    section(frame, 'Outcome'),
    section(frame, 'Baseline map'),
    section(frame, 'Assumptions'),
    section(research, 'Prior decisions'),
    section(research, 'Sibling work'),
    section(research, 'Control table'),
    option,
  ];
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
  if (!slug || !['critique', 'verify', 'persona'].includes(kind)) {
    die(
      'usage: node scripts/design/brief.mjs <slug> critique|verify|persona <persona>',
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
