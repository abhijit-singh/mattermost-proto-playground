import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  arguedExceptions,
  bare,
  frameTable,
  isUnconfirmed,
  loadClaims,
  manifestRows,
  packetText,
} from './frame.mjs';
import {
  appendLog,
  die,
  loadRequest,
  mdSection,
  packetDir,
  writeText,
} from './lib.mjs';

function isMain() {
  return (
    process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
  );
}

function filled(section) {
  const text = (section || '').trim();
  return text && !/^none\b/i.test(text) ? text : '';
}

// What a person needs to read first: the questions, what is missing, and the scope.
// Written after the frame, and again as the opening of the pull request.
export function checkpointSections(slug, request) {
  const frame = packetText(slug, 'frame.md') || '';
  const manifest = manifestRows(frame);
  const sections = [];

  const questions = filled(mdSection(frame, 'Open questions'));
  if (questions) {
    sections.push(
      `## Questions for you\n\nEach has the answer the run went with. Nothing waits on them: the prototype is the narrowest reading.\n\n${questions}`,
    );
  }
  const exceptions = arguedExceptions(manifest);
  if (exceptions.length) {
    sections.push(
      `## Beyond the source\n\nThe source does not ask for these. Each is in the prototype on the ground given. Strike any you do not want.\n\n${exceptions
        .map(
          (row) =>
            `- ${row.id} ${row.surface}, ${row.element}: ${row.change}. Ground: ${row.ground.raw}. Cost: ${row.cost}.`,
        )
        .join('\n')}`,
    );
  }
  const dropped = frameTable(frame, 'Shipped behavior to keep').filter((row) =>
    /^dropped/i.test(bare(row.fate)),
  );
  if (dropped.length) {
    sections.push(
      `## Removed from the shipped screen\n\nThe change takes these away. Say if any must stay.\n\n${dropped
        .map(
          (row) =>
            `- ${bare(row.screen)}: ${bare(row['interaction or string'])} (${bare(row.fate)})`,
        )
        .join('\n')}`,
    );
  }
  const unconfirmed = loadClaims(slug).filter(isUnconfirmed);
  if (unconfirmed.length) {
    sections.push(
      `## Not confirmed\n\nThe run could not confirm these statements about how the product behaves. Nothing in the design rests on them. Please say whether each is right.\n\n${unconfirmed
        .map(
          (claim) =>
            `- ${claim.id}: ${claim.claim} (${claim.evidence}${claim.where ? `: ${claim.where}` : ''})`,
        )
        .join('\n')}`,
    );
  }

  const missing = [];
  if (request.baseline_images === 'missing') {
    missing.push(
      '- **Not compared with shipped screens.** No baseline image was found for the screens this change touches, so the Shipped parity rubric line was not scored. Attach screenshots of the shipped screens to compare.',
    );
  }
  if (request.captures === 'unavailable') {
    missing.push(
      `- **The rendered prototype was not captured.** ${request.captures_reason || ''} Reviewers scored from the code alone.`,
    );
  }
  const inputs = filled(mdSection(frame, 'Missing inputs'));
  if (inputs) {
    missing.push(inputs);
  }
  if (missing.length) {
    sections.push(`## Missing\n\n${missing.join('\n')}`);
  }

  const drawn = manifest.filter(
    (row) => row.ground.kind !== 'adjacent' && row.ground.kind !== 'later',
  );
  if (drawn.length) {
    sections.push(
      `## What this changes\n\n${drawn
        .map(
          (row) => `- ${row.id} ${row.surface}, ${row.element}: ${row.change}`,
        )
        .join('\n')}`,
    );
  }
  const controls = frameTable(frame, 'Proposed controls');
  if (controls.length) {
    sections.push(
      `## Controls\n\n${controls
        .map(
          (row) =>
            `- ${bare(row.control)}: ${bare(row.pick)}. ${bare(row.why)} Considered: ${bare(row.candidates)}.`,
        )
        .join('\n')}`,
    );
  }
  return sections;
}

export function writeCheckpoint(slug) {
  const request = loadRequest(slug);
  const sections = checkpointSections(slug, request);
  const file = path.join(packetDir(slug), 'checkpoint.md');
  writeText(
    file,
    `# Checkpoint: ${request.title}\n\nWritten after the frame. The pull request opens with the same sections.\n\n${sections.join('\n\n') || 'The frame has no questions, no change manifest and no proposed controls yet.'}\n`,
  );
  appendLog(slug, 'checkpoint', `design/${slug}/checkpoint.md`);
  return file;
}

function main() {
  const slug = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
  if (!slug) {
    die('usage: node scripts/design/checkpoint.mjs <slug>');
  }
  writeCheckpoint(slug);
  console.log(packetText(slug, 'checkpoint.md'));
}

if (isMain()) {
  main();
}
