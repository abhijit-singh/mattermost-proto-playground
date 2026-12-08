import fs from 'node:fs';
import path from 'node:path';
import {
  EVIDENCE,
  GROUNDS,
  bare,
  claimIds,
  frameTable,
  idList,
  isUnconfirmed,
  loadClaims,
  manifestRows,
  packetText,
} from './frame.mjs';
import { readFindings, readResponses } from './samples.mjs';
import {
  compassLayouts,
  isStructured,
  listFiles,
  loadCapture,
  loadYaml,
  mdSection,
  mdTable,
  packetDir,
  prototypeDir,
  prototypeHash,
  shippedStrings,
  readText,
  repoRoot,
  sceneIds,
  workRoot,
} from './lib.mjs';

function inCheckout(relative) {
  return [workRoot, repoRoot].some((root) =>
    fs.existsSync(path.join(root, relative)),
  );
}

// The frame tables a run on the current process version must fill.
export function frameFindings(request) {
  const failures = [];
  if (!isStructured(request) || request.stage_frame !== 'complete') {
    return failures;
  }
  const frame = packetText(request.slug, 'frame.md');
  if (frame == null) {
    return ['frame.md is missing.'];
  }
  failures.push(...baselineFailures(request, frame));
  failures.push(...manifestFailures(frame));
  failures.push(...controlFailures(frame));
  failures.push(...claimFailures(request, frame));
  failures.push(...decidedFailures(frame));
  if (mdSection(frame, 'Missing inputs') == null) {
    failures.push('frame.md has no ## Missing inputs section.');
  }
  for (const kept of request.kickoff_keep || []) {
    if (!(mdSection(frame, 'Decided') || '').includes(kept)) {
      failures.push(
        `The kickoff said this must not change, and the frame's Decided section does not carry it: "${kept}".`,
      );
    }
  }
  return failures;
}

function decidedFailures(frame) {
  const section = mdSection(frame, 'Decided');
  if (section == null) {
    return ['frame.md has no ## Decided section.'];
  }
  const failures = [];
  const rows = frameTable(frame, 'Decided');
  if (!rows.length && !/^none\b/im.test(section)) {
    failures.push(
      'Decided has no row. Copy the rules that apply from design/decisions/, or write "None: <why>".',
    );
  }
  for (const row of rows) {
    if (!bare(row.rule) || !bare(row.from)) {
      failures.push('A Decided row needs both the rule and where it is from.');
    }
  }
  for (const [file] of section.matchAll(/design\/decisions\/[\w./-]+\.md/g)) {
    if (!fs.existsSync(path.join(repoRoot, file))) {
      failures.push(`Decided cites ${file}, which does not exist.`);
    }
  }
  return failures;
}

function claimFailures(request, frame) {
  const failures = [];
  if (mdSection(frame, 'Claims') == null) {
    return ['frame.md has no ## Claims section.'];
  }
  const claims = loadClaims(request.slug);
  for (const claim of claims) {
    const label = claim.id || claim.claim || 'a claim';
    if (!claim.id) {
      failures.push(`Claim "${label}" has no ID.`);
    }
    if (!EVIDENCE.includes(claim.evidence)) {
      failures.push(
        `Claim ${label}: evidence "${claim.evidence}" is not one of ${EVIDENCE.join(', ')}.`,
      );
    } else if (claim.evidence !== 'assumed' && !claim.where) {
      failures.push(
        `Claim ${label} is tagged ${claim.evidence} and does not say where and when.`,
      );
    }
  }
  const unconfirmed = claims.filter(isUnconfirmed).map((claim) => claim.id);
  const rests = (label, text) => {
    for (const id of claimIds(text)) {
      if (unconfirmed.includes(id)) {
        failures.push(
          `${label} rests on ${id}, which is not confirmed. An unconfirmed claim cannot add a surface, a state, a treatment or a string. Ask it at the top of the pull request.`,
        );
      }
    }
  };
  for (const row of manifestRows(frame)) {
    rests(
      `Change manifest ${row.id}`,
      `${row.requiredBy} ${row.ground.raw} ${row.change}`,
    );
  }
  for (const row of frameTable(frame, 'Proposed controls')) {
    rests(`Proposed control "${bare(row.control)}"`, `${row.pick} ${row.why}`);
  }
  const copyFile = path.join(packetDir(request.slug), 'copy.yaml');
  const strings = fs.existsSync(copyFile)
    ? loadYaml(copyFile).strings || []
    : [];
  for (const entry of strings) {
    rests(`String ${entry.id}`, `${entry.claim || ''} ${entry.why || ''}`);
  }
  return failures;
}

function controlFailures(frame) {
  const failures = [];
  const section = mdSection(frame, 'Proposed controls');
  if (section == null) {
    return ['frame.md has no ## Proposed controls section.'];
  }
  const rows = frameTable(frame, 'Proposed controls');
  if (!rows.length && !/^none\b/im.test(section)) {
    failures.push(
      'Proposed controls has no row. List each control, message or screen the change proposes, or write "None: <why the change adds no control>".',
    );
  }
  for (const row of rows) {
    const label = bare(row.control) || 'a row';
    if (!bare(row['nearest existing'])) {
      failures.push(
        `Proposed control "${label}" names no nearest existing pattern. Write "none on this screen" if there is none.`,
      );
    }
    const candidates = bare(row.candidates)
      .split(';')
      .filter((item) => item.trim());
    if (candidates.length < 2) {
      failures.push(
        `Proposed control "${label}" needs two or three candidates, separated by ";".`,
      );
    }
    for (const field of ['pick', 'why']) {
      if (!bare(row[field])) {
        failures.push(`Proposed control "${label}" has no ${field}.`);
      }
    }
  }
  return failures;
}

function manifestFailures(frame) {
  const failures = [];
  if (mdSection(frame, 'Change manifest') == null) {
    return ['frame.md has no ## Change manifest section.'];
  }
  const rows = manifestRows(frame);
  if (!rows.length) {
    return [
      'The change manifest has no row. Build and explore draw only what it lists.',
    ];
  }
  const seen = new Set();
  for (const row of rows) {
    const label = row.id || row.element || 'a row';
    if (!row.id) {
      failures.push(`Change manifest: "${label}" has no ID.`);
    } else if (seen.has(row.id)) {
      failures.push(`Change manifest: ID ${row.id} is used twice.`);
    }
    seen.add(row.id);
    for (const field of ['surface', 'element', 'change']) {
      if (!row[field]) {
        failures.push(`Change manifest ${label}: no ${field}.`);
      }
    }
    if (!GROUNDS.includes(row.ground.kind)) {
      failures.push(
        `Change manifest ${label}: ground "${row.ground.raw}" is not one of ${GROUNDS.join(', ')}.`,
      );
    }
    if (row.ground.kind === 'source' && !row.requiredBy) {
      failures.push(
        `Change manifest ${label}: no source sentence under Required by. A change the source does not ask for needs a compliance or 3x ground, or it is a question for the pull request.`,
      );
    }
    if (['compliance', '3x'].includes(row.ground.kind)) {
      if (!row.ground.detail) {
        failures.push(
          `Change manifest ${label}: ground ${row.ground.kind} names no ${row.ground.kind === '3x' ? 'before and after' : 'control'}.`,
        );
      }
      if (!row.cost) {
        failures.push(
          `Change manifest ${label}: an exception states its cost in scenes, states and strings.`,
        );
      }
    }
  }
  return failures;
}

// Scenes, states and strings may only draw what the change manifest lists.
export function scopeFindings(request) {
  const failures = [];
  const dir = prototypeDir(request);
  if (
    !isStructured(request) ||
    !fs.existsSync(dir) ||
    !reviewStageDone(request)
  ) {
    return failures;
  }
  const rows = manifestRows(packetText(request.slug, 'frame.md') || '');
  const drawable = rows
    .filter((row) => row.ground.kind !== 'adjacent')
    .map((row) => row.id);
  const cites = (label, cell) => {
    const ids = idList(cell);
    if (!ids.length) {
      failures.push(`${label} has no change manifest row.`);
    }
    for (const id of ids) {
      if (!rows.some((row) => row.id === id)) {
        failures.push(`${label} cites ${id}, which is not in the manifest.`);
      } else if (!drawable.includes(id)) {
        failures.push(
          `${label} draws ${id}, which the manifest marks adjacent. Adjacent rows are follow-ups, not scenes.`,
        );
      }
    }
  };
  const states = matrix(request.slug);
  if (!states) {
    failures.push(
      'state-matrix.yaml is missing. It lists each scene with the manifest row it draws.',
    );
    return failures;
  }
  const listed = (states.scenes || []).filter((scene) => scene.id);
  for (const id of sceneIds(dir)) {
    const scene = listed.find((item) => item.id === id);
    if (!scene) {
      failures.push(
        `Scene ${id} is not listed under scenes: in state-matrix.yaml.`,
      );
    } else {
      cites(`Scene ${id}`, scene.manifest);
    }
  }
  for (const state of states.states || []) {
    if (state.scene && !state.reach) {
      failures.push(
        `State ${state.id} does not say how a user reaches it (reach:).`,
      );
    }
  }
  const copyFile = path.join(packetDir(request.slug), 'copy.yaml');
  const strings = fs.existsSync(copyFile)
    ? loadYaml(copyFile).strings || []
    : [];
  const shipped = shippedStrings();
  for (const entry of strings) {
    const was = shipped?.get(entry.id);
    if (entry.shipped === true) {
      if (shipped && was == null) {
        failures.push(
          `String ${entry.id} is marked shipped: true and en.json has no such key.`,
        );
      } else if (shipped && was !== entry.defaultMessage) {
        failures.push(
          `String ${entry.id} is marked shipped: true and its text differs from en.json ("${was}"). Use the shipped text, or give the change a manifest row.`,
        );
      }
      continue;
    }
    if (was != null && was !== entry.defaultMessage) {
      const ids = idList(entry.manifest);
      if (!ids.length || !entry.why) {
        failures.push(
          `String ${entry.id} overrides the shipped text ("${was}"). A shipped string stays as shipped unless a change manifest row and a why say otherwise.`,
        );
        continue;
      }
    }
    cites(`String ${entry.id}`, entry.manifest);
  }
  return failures;
}

const COMPASS_SEARCHED = ['guidelines/layouts', 'compass-proto'];

// A local composition says where it looked before deciding Compass has nothing.
export function compassFindings(request) {
  const failures = [];
  const warnings = [];
  const dir = prototypeDir(request);
  if (!isStructured(request) || !fs.existsSync(dir)) {
    return { failures, warnings };
  }
  const files = listFiles(dir, (file) => /\.(tsx|ts)$/.test(file));
  for (const file of files) {
    const name = path.relative(dir, file);
    const text = fs.readFileSync(file, 'utf8');
    const claim = /why no Compass fits[^\n]*(\n\s*(\/\/|\*)[^\n]*)*/i.exec(
      text,
    );
    if (claim) {
      const missing = COMPASS_SEARCHED.filter(
        (place) => !claim[0].includes(place),
      );
      if (missing.length) {
        failures.push(
          `${name} says "why no Compass fits" and does not list where it looked. Add "Looked in:" with the paths, including ../compass-design/src/guidelines/layouts/ and ../compass-design/packages/compass-proto.`,
        );
      }
    }
    if (/(Frame|Shell)\.tsx$/.test(name)) {
      const layouts = compassLayouts();
      if (layouts.length) {
        warnings.push(
          `${name} builds its own frame or shell. compass-design has layouts for: ${layouts.join(', ')}. Use the layout for this surface, as its specimen composes it.`,
        );
      }
    }
  }
  return { failures, warnings };
}

function baselineFailures(request, frame) {
  const failures = [];
  const section = mdSection(frame, 'Baseline images');
  if (section == null) {
    return ['frame.md has no ## Baseline images section.'];
  }
  if (mdSection(frame, 'Shipped behavior to keep') == null) {
    failures.push('frame.md has no ## Shipped behavior to keep section.');
  }
  for (const row of frameTable(frame, 'Shipped behavior to keep')) {
    const fate = bare(row.fate);
    if (!/^(kept$|(moved|dropped):\s*\S)/i.test(fate)) {
      failures.push(
        `Shipped behavior to keep: "${bare(row['interaction or string'])}" needs a Fate: kept, "moved: <where to>" or "dropped: <why>".`,
      );
    }
  }
  if (request.baseline_images !== 'present') {
    return failures;
  }
  const rows = mdTable(section);
  if (!rows.length) {
    failures.push(
      'baseline_images is present and the Baseline images table has no row.',
    );
  }
  for (const row of rows) {
    const image = bare(row.image);
    const label = bare(row.screen) || image;
    if (!image.startsWith('design/baselines/')) {
      failures.push(
        `Baseline image for "${label}" is not under design/baselines/. Copy it into the shared set.`,
      );
    } else if (!inCheckout(image)) {
      failures.push(`Baseline image ${image} does not exist.`);
    }
    for (const column of ['source', 'date', 'role and object']) {
      if (!bare(row[column])) {
        failures.push(`Baseline image for "${label}" has no ${column}.`);
      }
    }
  }
  return failures;
}

function isBuilt(request) {
  return (
    request.tier === 'prototype' ||
    (request.tier === 'tweak' && request.prototype === 'scenes')
  );
}

function matrix(slug) {
  const file = path.join(packetDir(slug), 'state-matrix.yaml');
  return fs.existsSync(file) ? loadYaml(file) : null;
}

// The comparison with shipped screens: which scene pairs with which image, and
// what the build says still differs.
export function parityFindings(request) {
  const failures = [];
  if (
    !isStructured(request) ||
    !isBuilt(request) ||
    request.stage_build !== 'complete'
  ) {
    return failures;
  }
  const listed = (matrix(request.slug)?.scenes || []).filter(
    (scene) => scene.id,
  );
  if (request.baseline_images !== 'present') {
    return failures;
  }
  const frame = packetText(request.slug, 'frame.md') || '';
  const known = mdTable(mdSection(frame, 'Baseline images')).map((row) =>
    bare(row.image),
  );
  for (const scene of listed) {
    if (scene.baseline && !known.includes(bare(scene.baseline))) {
      failures.push(
        `Scene ${scene.id} is paired with ${scene.baseline}, which is not in the frame's Baseline images table.`,
      );
    }
  }
  if (listed.length && !listed.some((scene) => scene.baseline)) {
    failures.push(
      'baseline_images is present and no scene in state-matrix.yaml is paired with a baseline image.',
    );
  }
  const changed = packetText(request.slug, 'changed-from-shipped.md');
  if (changed == null) {
    failures.push(
      'changed-from-shipped.md is missing. Build compares its captures with the baseline images and lists what differs.',
    );
  } else {
    for (const row of mdTable(changed)) {
      if (!bare(row['required by'])) {
        failures.push(
          `Changed from shipped: "${bare(row.difference)}" has no source sentence under Required by.`,
        );
      }
    }
  }
  if (request.stage_handoff === 'complete') {
    const name = handoffName(request);
    const artifact = packetText(request.slug, name) || '';
    if (mdSection(artifact, 'Changed from shipped') == null) {
      failures.push(`${name} has no ## Changed from shipped section.`);
    }
  }
  return failures;
}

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

// A round that follows a review says what it did with each finding.
export function findingsFindings(request) {
  const failures = [];
  if (!isStructured(request)) {
    return { failures, warnings: [] };
  }
  const dir = packetDir(request.slug);
  const due = request.findings_due || [];
  due.forEach((entry) => {
    const findings = readFindings(path.join(dir, entry.findings));
    const responses = readResponses(path.join(dir, entry.response));
    for (const finding of findings) {
      const response = responses.get(finding.id);
      if (finding.kind === 'add') {
        if (response?.changed) {
          failures.push(
            `${entry.response} says ${finding.id} was changed. ${finding.id} asks for something new, which is not built. It is a scope question for the pull request.`,
          );
        }
      } else if (!response) {
        failures.push(
          `${entry.response} does not answer ${finding.id} (${finding.kind}, ${finding.target}). Write "- ${finding.id}: changed" or "- ${finding.id}: not changed, because …".`,
        );
      } else if (!response.changed && !/^not changed/i.test(response.answer)) {
        failures.push(
          `${entry.response} answers ${finding.id} with "${response.answer}". A ${finding.kind} is "changed" or "not changed, because …".`,
        );
      }
    }
  });
  return { failures, warnings: [] };
}

// What explore records about the option set as a whole.
export function optionsFindings(request) {
  const failures = [];
  const options = packetText(request.slug, 'options.md');
  if (
    !isStructured(request) ||
    !options ||
    request.stage_explore !== 'complete'
  ) {
    return failures;
  }
  const line = (label) =>
    new RegExp(`^${label}:[ \\t]*(\\S.*)$`, 'im').exec(options)?.[1] || '';
  const merge = line('Merge considered');
  if (!merge || merge.startsWith('<')) {
    failures.push(
      'options.md has no "Merge considered:" line. Say whether a combined option was considered and why it was or was not written.',
    );
  }
  const hardest = line('Hardest control');
  if (!hardest || hardest.startsWith('<')) {
    failures.push(
      'options.md has no "Hardest control:" line. Name the one control that carries the design and the scene it is sketched in.',
    );
  }
  if (request.options_phase === 'merge' && !request.merged_option) {
    failures.push(
      'This is a merge round and merged_option is not set. Complete explore with --set merged_option=<id>.',
    );
  }
  return failures;
}

const SCENE_DOCS = ['design-note.md', 'handoff.md', 'changed-from-shipped.md'];

// The packet may not describe a scene that is no longer in the code.
export function staleFindings(request, { force = false } = {}) {
  const failures = [];
  const dir = prototypeDir(request);
  if ((!force && !isStructured(request)) || !fs.existsSync(dir)) {
    return failures;
  }
  const inCode = sceneIds(dir);
  const states = matrix(request.slug) || {};
  const gone = new Set(request.removed_scenes || []);
  for (const scene of (states.scenes || []).filter((item) => item.id)) {
    if (!inCode.includes(scene.id)) {
      gone.add(scene.id);
      failures.push(
        `state-matrix.yaml lists scene ${scene.id}, which is no longer in the prototype.`,
      );
    }
  }
  for (const state of states.states || []) {
    if (state.scene && !inCode.includes(state.scene)) {
      gone.add(state.scene);
      failures.push(
        `State ${state.id} points to scene ${state.scene}, which is no longer in the prototype.`,
      );
    }
  }
  for (const scene of loadCapture(request.slug)?.scenes || []) {
    gone.add(scene.id);
  }
  for (const name of SCENE_DOCS) {
    const text = packetText(request.slug, name);
    if (!text) {
      continue;
    }
    const shots = path.join(packetDir(request.slug), 'screenshots');
    for (const [, file] of text.matchAll(/screenshots\/([\w.@-]+\.png)/g)) {
      if (fs.existsSync(shots) && !fs.existsSync(path.join(shots, file))) {
        failures.push(
          `${name} points to screenshots/${file}, which does not exist.`,
        );
      }
    }
    for (const id of gone) {
      if (inCode.includes(id)) {
        continue;
      }
      const mention = new RegExp(
        `(?<![\\w-])${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w-])`,
      );
      if (mention.test(text)) {
        failures.push(
          `${name} names scene ${id}, which is no longer in the prototype. Run npm run design:reconcile -- ${request.slug} and bring the text up to date.`,
        );
      }
    }
  }
  return failures;
}

// copy.yaml strings whose text is not in the prototype code any more.
export function staleStrings(request) {
  const dir = prototypeDir(request);
  const copyFile = path.join(packetDir(request.slug), 'copy.yaml');
  if (!fs.existsSync(dir) || !fs.existsSync(copyFile)) {
    return [];
  }
  const code = listFiles(dir, (file) => /\.(tsx|ts|json)$/.test(file))
    .map((file) => fs.readFileSync(file, 'utf8'))
    .join('\n')
    .replace(/\s+/g, ' ');
  return (loadYaml(copyFile).strings || [])
    .filter((entry) => entry.id && entry.defaultMessage)
    .filter((entry) =>
      String(entry.defaultMessage)
        .split(/\{[^}]*\}/)
        .map((chunk) => chunk.replace(/\s+/g, ' ').trim())
        .filter((chunk) => chunk.length >= 4)
        .some((chunk) => !code.includes(chunk)),
    )
    .map((entry) => entry.id);
}

// Each role the route admits is drawn, or says which role it sees the same as.
export function roleFindings(request) {
  const failures = [];
  const states = matrix(request.slug);
  if (
    !isStructured(request) ||
    !isBuilt(request) ||
    request.stage_build !== 'complete' ||
    !states
  ) {
    return failures;
  }
  const roles = (states.roles || []).filter((role) => role.id);
  if (!roles.length) {
    failures.push(
      'state-matrix.yaml has no roles: row. List each role or license state the route admits, with the scene that draws it or an na_reason.',
    );
  }
  const scenes = (states.scenes || []).map((scene) => scene.id);
  for (const role of roles) {
    if (!role.scene && !role.na_reason) {
      failures.push(`Role ${role.id} has no scene and no n/a reason.`);
    } else if (role.scene && scenes.length && !scenes.includes(role.scene)) {
      failures.push(
        `Role ${role.id} points to scene ${role.scene}, which is not under scenes: in state-matrix.yaml.`,
      );
    }
  }
  for (const value of states.viewports || []) {
    if (!/^\d{3,4}x\d{3,4}$/.test(String(value).trim())) {
      failures.push(`Viewport "${value}" is not <width>x<height>.`);
    }
  }
  return failures;
}

const COVERAGE = ['built', 'changed', 'deferred', 'not done'];

export function handoffName(request) {
  return request.tier === 'tweak' ? 'design-note.md' : 'handoff.md';
}

export function coverageRows(request) {
  const artifact = packetText(request.slug, handoffName(request)) || '';
  return mdTable(mdSection(artifact, 'Source coverage')).map((row) => ({
    item: bare(row['source item']),
    status: bare(row.status).toLowerCase(),
    note: bare(row.note),
  }));
}

// Every source item is built, or says what became of it.
export function coverageFindings(request) {
  const failures = [];
  if (!isStructured(request)) {
    return failures;
  }
  const frame = packetText(request.slug, 'frame.md') || '';
  if (
    request.stage_frame === 'complete' &&
    /\[AI DRAFT\]/.test(mdSection(frame, 'Problem') || '') &&
    !/problem/i.test(mdSection(frame, 'Open questions') || '')
  ) {
    failures.push(
      'The frame wrote the problem statement itself ([AI DRAFT]) and does not ask about it under ## Open questions.',
    );
  }
  if (!isBuilt(request) || request.stage_handoff !== 'complete') {
    return failures;
  }
  const name = handoffName(request);
  const rows = coverageRows(request);
  if (!rows.length) {
    failures.push(
      `${name} has no row under ## Source coverage. List each thing the source asks for and what became of it.`,
    );
  }
  for (const row of rows) {
    if (!COVERAGE.includes(row.status)) {
      failures.push(
        `Source coverage: "${row.item}" has status "${row.status}". Use built, changed, deferred or not done.`,
      );
    } else if (row.status !== 'built' && !row.note) {
      failures.push(
        `Source coverage: "${row.item}" is ${row.status} and has no note saying why or where it went.`,
      );
    }
  }
  return failures;
}
