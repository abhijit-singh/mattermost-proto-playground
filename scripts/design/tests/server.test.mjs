import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { repoRoot } from '../lib.mjs';
import { launchBrowser } from '../screenshots.mjs';
import { test } from './harness.mjs';

const read = (file) => fs.readFileSync(path.join(repoRoot, file), 'utf8');
const server = JSON.parse(read('scripts/design/server.json'));
const script = read(server.start);
const scriptDefault = (name) =>
  new RegExp(`\\$\\{${name}:-([^}]+)\\}`).exec(script)?.[1];

test('the server script, server.json and the instructions name the same server', () => {
  const instructions = read('.cursor/design-pass/cursor.md');
  assert.equal(scriptDefault('MM_URL'), server.url);
  assert.equal(scriptDefault('MM_TEAM'), server.team);
  assert.ok(instructions.includes(`Address: \`${server.url}\``));
  assert.ok(instructions.includes(`Team: \`${server.team}\``));
  for (const [name, label] of [
    ['admin', 'System admin'],
    ['member', 'Member'],
  ]) {
    const user = server.users[name];
    const prefix = `MM_${name.toUpperCase()}`;
    assert.equal(scriptDefault(`${prefix}_USERNAME`), user.username);
    assert.equal(scriptDefault(`${prefix}_PASSWORD`), user.password);
    assert.ok(
      instructions.includes(
        `${label}: \`${user.username}\` / \`${user.password}\``,
      ),
      `cursor.md does not give the ${name} login`,
    );
  }
});

test('the Design Pass image carries the images the server script runs', () => {
  const dockerfile = read('.cursor/design-pass/Dockerfile');
  for (const [arg, name] of [
    ['MATTERMOST_IMAGE', 'MATTERMOST_IMAGE'],
    ['MATTERMOST_IMAGE_TAG', 'MATTERMOST_IMAGE_TAG'],
    ['POSTGRES_IMAGE', 'POSTGRES_IMAGE'],
    ['POSTGRES_IMAGE_TAG', 'POSTGRES_IMAGE_TAG'],
  ]) {
    const built = new RegExp(`^ARG ${arg}=(.+)$`, 'm').exec(dockerfile)?.[1];
    assert.equal(built, scriptDefault(name), arg);
  }
});

test('only the Design Pass environment starts the server', () => {
  assert.ok(read('.cursor/design-pass/start.sh').includes(server.start));
  for (const shared of [
    '.cursor/scripts/cloud-agent-start.sh',
    '.cursor/environment.json',
    '.cursor/Dockerfile',
  ]) {
    assert.ok(
      !/mattermost-server|8065|dockerd/.test(read(shared)),
      `${shared} is shared with other playground agents and must not start a server`,
    );
  }
  const ports = JSON.parse(
    read('.cursor/design-pass/environment.json'),
  ).ports.map((entry) => entry.port);
  assert.ok(ports.includes(Number(new URL(server.url).port)));
});

test('no license is stored with the server script', () => {
  assert.ok(script.includes('-e MM_LICENSE)'));
  assert.ok(!/MM_LICENSE=/.test(script));
  assert.ok(!/MM_LICENSE/.test(read('.cursor/design-pass/environment.json')));
  assert.ok(!/MM_LICENSE/.test(read('.cursor/design-pass/Dockerfile')));
});

// Answers the four calls design:shipped makes, the way a Mattermost server does.
function standIn() {
  const json = (response, body, headers = {}) => {
    response.writeHead(200, { 'content-type': 'application/json', ...headers });
    response.end(JSON.stringify(body));
  };
  const instance = http.createServer((request, response) => {
    const url = new URL(request.url, 'http://localhost');
    const signedIn = /MMAUTHTOKEN=ok/.test(request.headers.cookie || '');
    if (url.pathname === '/api/v4/system/ping') {
      json(response, { status: 'OK' });
    } else if (url.pathname === '/api/v4/users/login') {
      let body = '';
      request.on('data', (chunk) => (body += chunk));
      request.on('end', () => {
        const sent = JSON.parse(body);
        // A Mattermost server sets its cookies only for a browser-style request.
        if (
          sent.password !== server.users.admin.password ||
          request.headers['x-requested-with'] !== 'XMLHttpRequest'
        ) {
          response.writeHead(401).end('{}');
          return;
        }
        json(
          response,
          { username: sent.login_id },
          {
            'set-cookie': 'MMAUTHTOKEN=ok; Path=/; HttpOnly',
          },
        );
      });
    } else if (url.pathname === '/api/v4/config/client') {
      json(response, { Version: '12.2.0' });
    } else if (url.pathname === '/api/v4/license/client') {
      json(response, { IsLicensed: 'true', SkuShortName: 'entry' });
    } else if (url.pathname === '/login' || signedIn) {
      response.writeHead(200, { 'content-type': 'text/html' });
      response.end(`<h1>${url.pathname}</h1><button>Add policy</button>`);
    } else {
      response.writeHead(302, { location: '/login' }).end();
    }
  });
  return new Promise((resolve) => {
    instance.listen(0, '127.0.0.1', () => resolve(instance));
  });
}

// Not spawnSync: the stand-in server lives in this process and has to keep answering.
function shipped(args, env) {
  return new Promise((resolve) => {
    const child = spawn(
      process.execPath,
      [path.join(repoRoot, 'scripts/design/shipped.mjs'), ...args],
      { env: { ...process.env, ...env } },
    );
    let out = '';
    child.stdout.on('data', (chunk) => (out += chunk));
    child.stderr.on('data', (chunk) => (out += chunk));
    child.on('close', (status) => resolve({ status, out }));
  });
}

test('design:shipped logs in, saves the image and adds its index row', async () => {
  let browser;
  try {
    browser = await launchBrowser();
  } catch {
    return 'skipped, no browser on this machine';
  }
  await browser.close();
  const instance = await standIn();
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'design-shipped-'));
  const dir = path.join(root, 'design', 'baselines', 'system-console');
  const env = {
    DESIGN_PASS_WORK_ROOT: root,
    MM_URL: `http://127.0.0.1:${instance.address().port}`,
  };
  const args = [
    'system-console',
    'policies--default',
    '--path',
    '/admin_console/policies',
    '--shows',
    'policy list',
    '--click',
    'Add policy',
    '--viewport',
    '800x600',
  ];
  try {
    const first = await shipped(args, env);
    assert.equal(first.status, 0, first.out);
    assert.match(
      first.out,
      /from http:\/\/127\.0\.0\.1:\d+\/admin_console\/policies\n/,
    );
    assert.ok(fs.statSync(path.join(dir, 'policies--default.png')).size > 0);
    assert.match(
      first.out,
      /\| `policies--default\.png` \| policies \| default \| system admin: policy list \| local server \| \d{4}-\d\d-\d\d \| 12\.2\.0 \(entry\) \|\n/,
    );
    assert.match(
      first.out,
      /\| policies \| `design\/baselines\/system-console\/policies--default\.png` \| local server \|/,
    );
    await shipped(args, env);
    const index = fs.readFileSync(path.join(dir, 'index.md'), 'utf8');
    assert.equal(index.match(/policies--default\.png/g).length, 1, index);

    const refused = await shipped(
      [
        'system-console',
        'policies--member',
        ...args.slice(2),
        '--user',
        'member',
      ],
      { ...env, MM_MEMBER_PASSWORD: 'not the password' },
    );
    assert.equal(refused.status, 1, refused.out);
    assert.match(refused.out, /Login as member failed \(401\)/);
    assert.ok(!fs.existsSync(path.join(dir, 'policies--member.png')));
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
    await new Promise((resolve) => instance.close(resolve));
  }
});
