import fs from 'node:fs';
import path from 'node:path';
import { mdSection, packetDir } from './lib.mjs';

// Every reviewer sample in the packet, in round order.
export function allSamples(slug) {
  const rounds = path.join(packetDir(slug), 'rounds');
  if (!fs.existsSync(rounds)) {
    return [];
  }
  return fs
    .readdirSync(rounds)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .flatMap((round) => {
      const dir = path.join(rounds, round);
      if (!fs.statSync(dir).isDirectory()) {
        return [];
      }
      return fs
        .readdirSync(dir)
        .filter((name) => /\.(sample-\d+|[a-z0-9-]+)\.md$/.test(name))
        .filter((name) =>
          /^(critique|critique-options|verify|persona)\./.test(name),
        )
        .sort()
        .map((name) => ({
          round,
          name,
          text: fs.readFileSync(path.join(dir, name), 'utf8'),
        }));
    });
}

// The bullets under a heading, without an explicit "none".
export function sectionBullets(markdown, heading) {
  const section = mdSection(markdown, heading);
  if (!section) {
    return [];
  }
  return section
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => /^[-*] /.test(line))
    .map((line) => line.slice(2).trim())
    .filter((line) => line && !/^none\b/i.test(line));
}

// Findings that ask to undo a recorded decision, once each.
export function challenges(slug) {
  const seen = new Map();
  for (const sample of allSamples(slug)) {
    for (const item of sectionBullets(sample.text, 'Challenges a decision')) {
      const key = item.toLowerCase();
      if (!seen.has(key)) {
        seen.set(key, { text: item, from: [] });
      }
      seen.get(key).from.push(`rounds/${sample.round}/${sample.name}`);
    }
  }
  return [...seen.values()];
}

// Removals are taken first, then defects. A request for something new is not built.
export const FINDING_KINDS = ['remove', 'defect', 'add'];
const FINDING = /^\[(remove|defect|add)\]\s*([^:]+):\s*(.+)$/i;
const RESPONSE =
  /^[-*]\s*([A-Z]+\d+-\d+):\s*(changed|not changed, because\s+\S.*|not built\b.*)$/i;

export function parseFindings(markdown) {
  const found = [];
  const malformed = [];
  for (const item of sectionBullets(markdown, 'Findings')) {
    const match = FINDING.exec(item);
    if (match) {
      found.push({
        kind: match[1].toLowerCase(),
        target: match[2].trim(),
        text: match[3].trim(),
      });
    } else {
      malformed.push(item);
    }
  }
  return { found, malformed };
}

// One group per kind and target, most reviewers first.
export function groupFindings(samples, prefix) {
  const groups = new Map();
  for (const sample of samples) {
    for (const finding of parseFindings(sample.text).found) {
      const key = `${finding.kind}|${finding.target.toLowerCase().replace(/\s+/g, ' ')}`;
      if (!groups.has(key)) {
        groups.set(key, {
          kind: finding.kind,
          target: finding.target,
          texts: [],
          from: [],
        });
      }
      const group = groups.get(key);
      if (!group.texts.includes(finding.text)) {
        group.texts.push(finding.text);
      }
      if (!group.from.includes(sample.name)) {
        group.from.push(sample.name);
      }
    }
  }
  const ordered = [...groups.values()].sort(
    (a, b) =>
      FINDING_KINDS.indexOf(a.kind) - FINDING_KINDS.indexOf(b.kind) ||
      b.from.length - a.from.length,
  );
  return ordered.map((group, index) => ({
    id: `${prefix}-${index + 1}`,
    ...group,
  }));
}

const HEADINGS = {
  remove: 'Remove',
  defect: 'Defects',
  add: 'Asked for, not built',
};
const cell = (text) => String(text).replace(/\|/g, '/').replace(/\s+/g, ' ');

export function renderFindings(title, groups) {
  const parts = [
    `# Open findings: ${title}`,
    'Every fix a critic suggested and every friction a persona reported, grouped by where it is and how many reviewers raised it. The next build or explore round answers each removal and each defect in `findings-response.md` before it changes anything, removals first. A request for something new is not built: it is a scope question for the pull request.',
  ];
  if (!groups.length) {
    parts.push('None.');
  }
  for (const kind of FINDING_KINDS) {
    const rows = groups.filter((group) => group.kind === kind);
    if (!rows.length) {
      continue;
    }
    parts.push(
      `## ${HEADINGS[kind]}\n\n| ID | Where | Finding | Raised by |\n| --- | --- | --- | --- |\n${rows
        .map(
          (row) =>
            `| ${row.id} | ${cell(row.target)} | ${cell(row.texts.join(' / '))} | ${row.from.length}: ${row.from.join(', ')} |`,
        )
        .join('\n')}`,
    );
  }
  return `${parts.join('\n\n')}\n`;
}

// Reads a file renderFindings wrote.
export function readFindings(file) {
  if (!fs.existsSync(file)) {
    return [];
  }
  const found = [];
  let kind = null;
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const heading = /^## (.+)$/.exec(line.trim());
    if (heading) {
      kind = FINDING_KINDS.find((name) => HEADINGS[name] === heading[1]);
      continue;
    }
    const cells = line
      .split('|')
      .slice(1, -1)
      .map((part) => part.trim());
    if (kind && cells.length === 4 && /^[A-Z]+\d+-\d+$/.test(cells[0])) {
      found.push({
        id: cells[0],
        kind,
        target: cells[1],
        text: cells[2],
        count: Number.parseInt(cells[3], 10) || 1,
      });
    }
  }
  return found;
}

// id -> { changed, reason } from a findings-response.md.
export function readResponses(file) {
  const responses = new Map();
  if (!fs.existsSync(file)) {
    return responses;
  }
  for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
    const match = RESPONSE.exec(line.trim());
    if (match) {
      responses.set(match[1], {
        changed: /^changed$/i.test(match[2]),
        answer: match[2],
      });
    }
  }
  return responses;
}

export function findingsFiles(slug) {
  const rounds = path.join(packetDir(slug), 'rounds');
  if (!fs.existsSync(rounds)) {
    return [];
  }
  return fs
    .readdirSync(rounds)
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .map((round) => `rounds/${round}/open-findings.md`)
    .filter((file) => fs.existsSync(path.join(packetDir(slug), file)));
}
