import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  arguedExceptions,
  isUnconfirmed,
  loadClaims,
  manifestRows,
  packetText,
} from './frame.mjs';
import {
  challenges,
  findingsFiles,
  readFindings,
  readResponses,
} from './samples.mjs';
import {
  appendLog,
  die,
  loadRequest,
  packetDir,
  printResult,
  saveRequest,
  writeText,
} from './lib.mjs';

function isMain() {
  return (
    process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
  );
}

// What reviewers raised that the run did not act on, most reviewers first.
function openFindings(slug, request) {
  const dir = packetDir(slug);
  const due = request.findings_due || [];
  const answeredFiles = new Set(due.map((entry) => entry.findings));
  const look = new Map();
  const asked = new Map();
  const add = (map, finding, note) => {
    const key = `${finding.kind}|${finding.target.toLowerCase()}`;
    const reviewers = `${finding.count} ${finding.count === 1 ? 'reviewer' : 'reviewers'}`;
    map.set(key, {
      count: finding.count,
      line: `- ${finding.target}: ${finding.text} (${finding.kind}, ${reviewers})${note ? ` ${note}` : ''}`,
    });
  };
  for (const entry of due) {
    const responses = readResponses(path.join(dir, entry.response));
    for (const finding of readFindings(path.join(dir, entry.findings))) {
      const response = responses.get(finding.id);
      if (finding.kind === 'add') {
        add(asked, finding);
      } else if (response && !response.changed) {
        add(look, finding, `Build answered: ${response.answer}.`);
      }
    }
  }
  for (const file of findingsFiles(slug)) {
    if (answeredFiles.has(file)) {
      continue;
    }
    for (const finding of readFindings(path.join(dir, file))) {
      add(finding.kind === 'add' ? asked : look, finding);
    }
  }
  const lines = (map) =>
    [...map.values()]
      .sort((a, b) => b.count - a.count)
      .map((item) => item.line);
  return { look: lines(look), asked: lines(asked) };
}

export function emitPacket(slug) {
  const request = loadRequest(slug);
  if (request.check_ok !== true) {
    die('Refusing to emit before a passing final design:check.');
  }
  const built =
    request.tier === 'prototype' ||
    (request.tier === 'tweak' && request.prototype === 'scenes');
  const dir = path.join(packetDir(slug), 'emit');
  const confirms = (request.needs_confirmation || [])
    .map(
      (item) => `- ${item.field}: ${item.value} (added_by: ${item.added_by})`,
    )
    .join('\n');
  const designer = request.designer_recommendation;
  const designerText = designer
    ? `${designer.involve ? 'A designer should be involved' : 'A designer is not required'}. ${designer.reason} This is a recommendation, not a gate.`
    : 'No designer recommendation was recorded.';
  const notices = [];
  if (request.baseline_images === 'missing') {
    notices.push(
      '**Not compared with shipped screens.** No baseline image was found for the screens this change touches, so the Shipped parity rubric line was not scored. Attach screenshots of the shipped screens to compare.',
    );
  }
  if (request.captures === 'unavailable') {
    notices.push(
      `**The rendered prototype was not captured.** ${request.captures_reason || ''} Reviewers scored from the code alone.`,
    );
  }
  const manifest = manifestRows(packetText(slug, 'frame.md') || '');
  const exceptions = arguedExceptions(manifest);
  if (exceptions.length) {
    notices.push(
      `## Beyond the source\n\nThe source does not ask for these. Each is in the prototype on the ground given. Strike any you do not want.\n\n${exceptions
        .map(
          (row) =>
            `- ${row.id} ${row.surface}, ${row.element}: ${row.change}. Ground: ${row.ground.raw}. Cost: ${row.cost}.`,
        )
        .join('\n')}`,
    );
  }
  const unconfirmed = loadClaims(slug).filter(isUnconfirmed);
  if (unconfirmed.length) {
    notices.push(
      `## Not confirmed\n\nThe run could not confirm these statements about how the product behaves. Nothing in the design rests on them. Please say whether each is right.\n\n${unconfirmed
        .map(
          (claim) =>
            `- ${claim.id}: ${claim.claim} (${claim.evidence}${claim.where ? `: ${claim.where}` : ''})`,
        )
        .join('\n')}`,
    );
  }
  const open = openFindings(slug, request);
  if (open.look.length) {
    notices.push(
      `## Reviewer should look at\n\nReviewers raised these and they are still in the prototype.\n\n${open.look.join('\n')}`,
    );
  }
  if (open.asked.length) {
    notices.push(
      `## Asked for, not built\n\nReviewers asked for these. The source does not, so none was built. Say if you want one.\n\n${open.asked.join('\n')}`,
    );
  }
  const later = manifest.filter((row) => row.ground.kind === 'later');
  if (later.length) {
    notices.push(
      `## Kept for later\n\nDrawn apart from the main flow because a person asked for them.\n\n${later
        .map(
          (row) => `- ${row.id} ${row.surface}, ${row.element}: ${row.change}.`,
        )
        .join('\n')}`,
    );
  }
  const adjacent = manifest.filter((row) => row.ground.kind === 'adjacent');
  const followUps = adjacent.length
    ? `## Follow-ups, not drawn\n\n${adjacent
        .map((row) => `- ${row.surface}, ${row.element}: ${row.change}.`)
        .join('\n')}\n\n`
    : '';
  const challenged = challenges(slug);
  const challengeText = challenged.length
    ? `## Challenges a decision\n\nReviewers asked to undo a recorded decision. Nothing was built for these. They are listed because a decision can be wrong.\n\n${challenged
        .map(
          (item) =>
            `- ${item.text} (${item.from.length} of the reviewers: ${item.from.join(', ')})`,
        )
        .join('\n')}\n\n`
    : '';
  const top = notices.length ? `${notices.join('\n\n')}\n\n` : '';
  const approval = `Decider: ${request.decider}. The person who started this run is the decider and may assign the pull request to someone else.\n\n${designerText}\n`;
  writeText(
    path.join(dir, 'pr-body.md'),
    `# ${request.title}\n\n${top}Tier: ${request.tier}\nSize: ${request.size}\nCompliance: ${request.compliance}\nChosen option: ${request.chosen_option || 'n/a'}\nChosen by: ${request.chosen_by || 'n/a'}\nRisk: ${request.risk_score} (${request.approval_required})\n\n${followUps}${challengeText}## Approval\n\n${approval}\n## Needs confirmation\n\n${confirms || 'None.'}\n\nThis draft was not posted.\n`,
  );
  writeText(
    path.join(dir, 'source-comment.md'),
    `Design Pass prepared a ${request.tier} result for ${request.source_ref}.\n\n${approval}\nThis comment was not posted.\n`,
  );
  writeText(
    path.join(dir, 'seed-log.md'),
    `# Seed log draft\n\nslug: ${slug}\noutcome: ${request.outcome_headline}\n\nA person opens any Seed pull request. This file was not written to internal-product-knowledge.\n`,
  );
  const complete = {
    slug,
    tier: request.tier,
    mode: request.mode,
    stop: 'emit',
    prs: built ? 1 : 0,
    targets: built ? 'playground' : 'none',
    posted: false,
    pull_request_opened: false,
    risk_score: request.risk_score,
    approval_required: request.approval_required,
    chosen_option: request.chosen_option,
    chosen_by: request.chosen_by,
    decider: request.decider,
    designer_recommendation: request.designer_recommendation || null,
    needs_confirmation: request.needs_confirmation || [],
  };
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
