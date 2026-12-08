import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  die,
  nowIso,
  readText,
  repoRoot,
  workRoot,
  writeText,
} from './lib.mjs';
import { launchBrowser } from './screenshots.mjs';

const server = JSON.parse(
  readText(path.join(repoRoot, 'scripts/design/server.json')),
);
const INDEX_HEAD =
  '| Image | Screen | State | Role and object | Source | Date | Server version |\n| --- | --- | --- | --- | --- | --- | --- |\n';
const NO_SERVER = 'no server';
const USAGE =
  'usage: npm run design:shipped -- <surface> <screen>--<state> --path <url path> --shows "<what the image shows>" [--user admin|member] [--click "<text or selector>"]... [--hover "<text or selector>"] [--viewport <width>x<height>] [--full]';

function isMain() {
  return (
    process.argv[1] &&
    fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
  );
}

export function serverUrl() {
  return (process.env.MM_URL || server.url).replace(/\/$/, '');
}

export function account(name) {
  const user = server.users[name];
  if (!user) {
    die(
      `No sample account "${name}". Use one of: ${Object.keys(server.users).join(', ')}.`,
    );
  }
  const prefix = `MM_${name.toUpperCase()}`;
  return {
    ...user,
    username: process.env[`${prefix}_USERNAME`] || user.username,
    password: process.env[`${prefix}_PASSWORD`] || user.password,
  };
}

async function ping(base) {
  try {
    const response = await fetch(`${base}/api/v4/system/ping`, {
      signal: AbortSignal.timeout(5000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

// The environment starts the server at boot. This covers a run that got ahead of it.
async function ensureServer(base) {
  if (await ping(base)) {
    return true;
  }
  const script = path.join(repoRoot, server.start);
  if (fs.existsSync(script)) {
    spawnSync('bash', [script], { stdio: ['ignore', 'ignore', 'inherit'] });
  }
  return ping(base);
}

function parseArgs(argv) {
  const options = { user: 'admin', clicks: [], viewport: '1440x900' };
  const positional = [];
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--path') {
      options.path = argv[++index];
    } else if (arg === '--shows') {
      options.shows = argv[++index];
    } else if (arg === '--user') {
      options.user = argv[++index];
    } else if (arg === '--click') {
      options.clicks.push(argv[++index]);
    } else if (arg === '--hover') {
      options.hover = argv[++index];
    } else if (arg === '--viewport') {
      options.viewport = argv[++index];
    } else if (arg === '--full') {
      options.full = true;
    } else {
      positional.push(arg);
    }
  }
  const [surface, name] = positional;
  const size = /^(\d{3,4})x(\d{3,4})$/.exec(options.viewport || '');
  if (
    !surface ||
    !/^[a-z0-9-]+--[a-z0-9-]+$/.test(name || '') ||
    !options.path?.startsWith('/') ||
    !options.shows ||
    !size
  ) {
    die(USAGE);
  }
  return {
    ...options,
    surface,
    name,
    width: Number(size[1]),
    height: Number(size[2]),
  };
}

function target(page, value) {
  return /^[.#[]|^[a-z]+[.#[]/.test(value)
    ? page.locator(value).first()
    : page.getByText(value, { exact: true }).first();
}

async function settle(page) {
  await page
    .waitForLoadState('networkidle', { timeout: 15000 })
    .catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(500);
}

async function serverVersion(request, base) {
  const config = await (
    await request.get(`${base}/api/v4/config/client?format=old`)
  ).json();
  const license = await (
    await request.get(`${base}/api/v4/license/client?format=old`)
  ).json();
  const sku =
    license.IsLicensed === 'true'
      ? license.SkuShortName || 'licensed'
      : 'no license';
  return `${config.Version} (${sku})`;
}

export async function captureShipped(options) {
  const base = serverUrl();
  if (!(await ensureServer(base))) {
    throw new Error(
      `Nothing answers at ${base}, and bash ${server.start} did not start it. Write that under "Missing inputs" in the frame, complete with baseline_images=missing if no other image exists, and continue. Do not wait for a server.`,
      { cause: NO_SERVER },
    );
  }
  const user = account(options.user);
  const browser = await launchBrowser();
  try {
    const context = await browser.newContext({
      viewport: { width: options.width, height: options.height },
    });
    const login = await context.request.post(`${base}/api/v4/users/login`, {
      data: { login_id: user.username, password: user.password },
      // The server sets its session cookies only for a browser-style request.
      headers: { 'X-Requested-With': 'XMLHttpRequest' },
    });
    if (!login.ok()) {
      throw new Error(
        `Login as ${user.username} failed (${login.status()}). Run bash ${server.start} to add the sample accounts.`,
      );
    }
    // Without this the web app asks whether to open the desktop app.
    await context.addInitScript(() =>
      localStorage.setItem('__landingPageSeen__', 'true'),
    );
    const page = await context.newPage();
    await page.goto(`${base}${options.path}`, { waitUntil: 'load' });
    await settle(page);
    for (const click of options.clicks) {
      await target(page, click).click({ timeout: 10000 });
      await settle(page);
    }
    if (options.hover) {
      await target(page, options.hover).hover({ timeout: 10000 });
      await page.waitForTimeout(500);
    }
    const landed = new URL(page.url()).pathname;
    if (/^\/(login|landing)\b/.test(landed)) {
      throw new Error(
        `${options.path} ended at ${landed}, not at the screen. No image was saved.`,
      );
    }
    if (landed !== options.path.split(/[?#]/)[0]) {
      console.error(
        `The server sent ${options.path} to ${landed}. Look at the image before you cite it: this account or license may not have the screen.`,
      );
    }
    const dir = path.join(workRoot, 'design', 'baselines', options.surface);
    const file = `${options.name}.png`;
    fs.mkdirSync(dir, { recursive: true });
    await page.screenshot({
      path: path.join(dir, file),
      fullPage: Boolean(options.full),
    });

    const [screen, state] = options.name.split('--');
    const day = nowIso().slice(0, 10);
    const who = `${user.role}: ${options.shows}`;
    const row = `| \`${file}\` | ${screen} | ${state} | ${who} | local server | ${day} | ${await serverVersion(context.request, base)} |\n`;
    const index = path.join(dir, 'index.md');
    const rows = fs.existsSync(index)
      ? readText(index)
          .split('\n')
          .filter((line) => !line.startsWith(`| \`${file}\` |`))
          .join('\n')
          .trimEnd()
      : `# ${options.surface}\n\n${INDEX_HEAD.trimEnd()}`;
    writeText(index, `${rows}\n${row}`);
    const image = path.relative(workRoot, path.join(dir, file));
    return {
      image,
      url: page.url(),
      row: row.trim(),
      frameRow: `| ${screen} | \`${image}\` | local server | ${day} | ${who} |`,
    };
  } finally {
    await browser.close();
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  try {
    const result = await captureShipped(options);
    console.log(
      `${result.image}\nfrom ${result.url}\nindex.md row, added:\n${result.row}\nframe.md row, for ## Baseline images:\n${result.frameRow}`,
    );
  } catch (error) {
    console.error(error.message);
    process.exit(error.cause === NO_SERVER ? 2 : 1);
  }
}

if (isMain()) {
  await main();
}
