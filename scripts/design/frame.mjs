import fs from 'node:fs';
import path from 'node:path';
import { mdSection, mdTable, packetDir, readText } from './lib.mjs';

export const GROUNDS = ['source', 'compliance', '3x', 'later', 'adjacent'];

export function bare(cell) {
  return String(cell || '')
    .replace(/`/g, '')
    .trim();
}

export function packetText(slug, name) {
  const file = path.join(packetDir(slug), name);
  return fs.existsSync(file) ? readText(file) : null;
}

export function frameTable(frame, heading) {
  return mdTable(mdSection(frame || '', heading));
}

// "compliance: AC-3 cannot be met on the list" -> { kind, detail }
function parseGround(cell) {
  const text = bare(cell);
  const match = /^([a-z0-9]+)\s*(?::\s*(.*))?$/is.exec(text);
  const kind = match ? match[1].toLowerCase() : '';
  return { kind, detail: match?.[2]?.trim() || '', raw: text };
}

export function manifestRows(frame) {
  return frameTable(frame, 'Change manifest').map((row) => ({
    id: bare(row.id),
    surface: bare(row.surface),
    element: bare(row.element),
    change: bare(row.change),
    requiredBy: bare(row['required by']),
    ground: parseGround(row.ground),
    cost: bare(row.cost),
  }));
}

// Rows the run went beyond the source for; a person may strike them.
export function arguedExceptions(rows) {
  return rows.filter((row) => ['compliance', '3x'].includes(row.ground.kind));
}

// Ids in a cell such as "M1, M3".
export function idList(cell) {
  return bare(cell)
    .split(/[,\s]+/)
    .filter(Boolean);
}

export const EVIDENCE = ['seen', 'read', 'stated', 'assumed'];
const CLAIM_ID = /\b(?:RC|C)\d+\b/g;

function claimRows(markdown) {
  return frameTable(markdown, 'Claims').map((row) => ({
    id: bare(row.id),
    claim: bare(row.claim),
    evidence: bare(row.evidence).toLowerCase(),
    where: bare(row['where and when']),
  }));
}

// Claims about product behavior from the frame and from research.
export function loadClaims(slug) {
  return [
    ...claimRows(packetText(slug, 'frame.md')),
    ...claimRows(packetText(slug, 'research.md')),
  ];
}

// Read in code or assumed: nobody has confirmed it on the product.
export function isUnconfirmed(claim) {
  return claim.evidence === 'read' || claim.evidence === 'assumed';
}

export function claimIds(text) {
  return String(text || '').match(CLAIM_ID) || [];
}
