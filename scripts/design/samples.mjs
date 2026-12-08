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
