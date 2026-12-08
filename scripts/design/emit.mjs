import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkpointSections } from './checkpoint.mjs';
import { manifestRows, packetText } from './frame.mjs';
import { coverageRows } from './packet-checks.mjs';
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
  mdSection,
  packetDir,
  printResult,
  saveRequest,
  stageMinutes,
  workingMinutes,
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
  const notices = checkpointSections(slug, request);
  const manifest = manifestRows(packetText(slug, 'frame.md') || '');
  if (request.craft === 'skipped') {
    notices.push(
      `**The craft pass was skipped.** ${request.craft_reason || ''} The chosen sketch had no review of its copy, states and load.`,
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
  const uncovered = coverageRows(request).filter(
    (row) => row.status !== 'built',
  );
  if (uncovered.length) {
    notices.push(
      `## In the source, not built as asked\n\n${uncovered
        .map((row) => `- ${row.item}: ${row.status}. ${row.note}`)
        .join('\n')}`,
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
  const person = request.assignee || request.decider;
  const assign = `Assign to: ${person}. If this pull request has no assignee, ${person} takes it.`;
  const top = notices.length ? `${notices.join('\n\n')}\n\n` : '';
  const approval = `Decider: ${request.decider}. The person who started this run is the decider and may assign the pull request to someone else.\n\n${designerText}\n`;
  writeText(
    path.join(dir, 'pr-body.md'),
    `# ${request.title}\n\n${assign}\n\n${top}Tier: ${request.tier}\nSize: ${request.size}\nCompliance: ${request.compliance}\nChosen option: ${request.chosen_option || 'n/a'}\nChosen by: ${request.chosen_by || 'n/a'}\nRisk: ${request.risk_score} (${request.approval_required})\n\n${followUps}${challengeText}## Approval\n\n${approval}\n## Needs confirmation\n\n${confirms || 'None.'}\n\nThis draft was not posted.\n`,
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
    working_minutes: Math.round(workingMinutes(request) * 10) / 10,
    waited_minutes: Number(request.waited_minutes || 0),
    stage_minutes: stageMinutes(request),
    craft: request.craft || null,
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

// An explore run that stops with nothing selected still leaves a draft a person can work from.
export function emitOptionsSketch(slug) {
  const request = loadRequest(slug);
  const dir = path.join(packetDir(slug), 'emit');
  const person = request.assignee || request.decider;
  const open = openFindings(slug, request);
  const parts = [
    `# Options sketch (draft): ${request.title}`,
    `Assign to: ${person}. If this pull request has no assignee, ${person} takes it.`,
    `**Draft. This is an options sketch. Nothing is selected.** The run stopped: ${request.stop_reason || 'no reason recorded.'}`,
    ...checkpointSections(slug, request),
  ];
  const scores = packetText(slug, 'critique-options.md');
  parts.push(
    scores
      ? `## Options and scores\n\nThe options are in \`design/${slug}/options.md\`. Scores are the median of three critics.\n\n${scores.replace(/^# .*\n/, '').trim()}`
      : `## Options\n\nThe options are in \`design/${slug}/options.md\`. They were not scored.`,
  );
  const evidence = (
    mdSection(packetText(slug, 'research.md') || '', 'Evidence not found') || ''
  ).trim();
  if (evidence) {
    parts.push(`## Evidence not found\n\n${evidence}`);
  }
  if (open.look.length) {
    parts.push(
      `## Reviewer should look at\n\nCritics raised these on the sketches.\n\n${open.look.join('\n')}`,
    );
  }
  if (open.asked.length) {
    parts.push(`## Asked for, not sketched\n\n${open.asked.join('\n')}`);
  }
  parts.push(
    `Tier: ${request.tier}\nRisk: ${request.risk_score} (${request.approval_required})`,
    'This draft was not posted.',
  );
  writeText(path.join(dir, 'pr-body.md'), `${parts.join('\n\n')}\n`);
  const complete = {
    slug,
    tier: request.tier,
    mode: request.mode,
    stop: 'escalate',
    stop_reason: request.stop_reason || '',
    prs: 1,
    targets: 'playground',
    draft: true,
    label: 'options sketch',
    posted: false,
    pull_request_opened: false,
    chosen_option: null,
    recommended_option: request.recommended_option || null,
    decider: request.decider,
    working_minutes: Math.round(workingMinutes(request) * 10) / 10,
    waited_minutes: Number(request.waited_minutes || 0),
    stage_minutes: stageMinutes(request),
  };
  writeText(
    path.join(dir, 'design-complete.json'),
    JSON.stringify(complete, null, 2),
  );
  request.prs = 1;
  saveRequest(slug, request);
  appendLog(
    slug,
    'emit options sketch',
    'Draft pull request body for an options sketch. Posted nothing.',
  );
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
