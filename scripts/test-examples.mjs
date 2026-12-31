// Runs the apps in examples/ the way people would: installs the packed library in a copy of each, builds
// it, and uses it in Chrome. Run `npm run build` first. The framework pages in docs/ show the same code.
import { execFile, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { cp, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { chrome, root, serve } from './browsers.mjs';

const run = promisify(execFile);
const work = await mkdtemp(join(tmpdir(), 'small-replies-'));
const cleanUps = [];
let failures = 0;
const ok = (value, message) => { if (!value) throw new Error(message); };

/** Copies an example, and installs the packed library and the rest in it. */
async function install(name) {
  const folder = join(work, name);
  await cp(join(root, 'examples', name), folder, { recursive: true, filter: (path) => !/node_modules|\/dist$/.test(path.slice(root.length)) });
  await run('npm', ['install', packed, '--no-audit', '--no-fund'], { cwd: folder });
  return folder;
}
async function built(name) {
  const folder = await install(name);
  await run('npm', ['run', 'build'], { cwd: folder });
  const server = await serve(join(folder, 'dist'));
  cleanUps.push(server.close);
  return server.origin;
}
async function started(name) {
  const child = spawn(process.execPath, ['server.js'], { cwd: await install(name), env: { ...process.env, PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'] });
  cleanUps.push(() => child.kill());
  return new Promise((resolve, reject) => {
    child.stdout.on('data', (text) => resolve(String(text).trim()));
    child.on('exit', (code) => reject(new Error(`The server stopped with code ${code}`)));
  });
}
/** The files in dist/, in place of those on jsDelivr. */
async function localCdn(page) {
  await page.route('https://cdn.jsdelivr.net/npm/small-replies@*/**', async (route) => {
    const path = new URL(route.request().url()).pathname.replace(/^\/npm\/small-replies@[^/]+\//, '');
    if (existsSync(join(root, path))) return route.fulfill({ path: join(root, path) });
    console.error(`Not in the package: ${path}`);
    return route.fulfill({ status: 404 });
  });
}

/** Likes, and checks the styles, the number and that it stays. */
async function like(button) {
  await button.waitFor();
  ok((await button.boundingBox()).height >= 44, 'the like button has no styles');
  ok((await button.textContent()).includes('5'), 'does not start at 5');
  await button.click();
  await button.page().waitForTimeout(600); // the save
  ok((await button.textContent()).includes('6'), 'does not count to 6');
  ok(await button.getAttribute('aria-pressed') === 'true', 'is not liked');
}

const examples = {
  async html(open) {
    const server = await serve(join(root, 'examples/html'));
    cleanUps.push(server.close);
    const page = await open();
    await localCdn(page);
    await page.goto(`${server.origin}/index.html`);
    await like(page.locator('reply-like-button button'));
    await page.goto(`${server.origin}/classes.html`);
    await page.locator('.reply-button').focus();
    await page.locator('.reply-tooltip:popover-open').waitFor();
  },
  async react(open) {
    const origin = await built('react');
    const page = await open();
    await page.goto(origin);
    const buttons = page.locator('.reply-like-button');
    await buttons.nth(1).waitFor();
    ok(await buttons.count() === 2, 'expected the component and the web component');
    await like(buttons.nth(0));
    await like(buttons.nth(1));
  },
  async svelte(open) {
    const origin = await built('svelte');
    const page = await open();
    await page.goto(origin);
    await like(page.locator('reply-like-button button'));
  },
  async express(open) {
    const origin = await started('express');
    const page = await open();
    await page.goto(origin);
    await like(page.locator('reply-like-button button'));
    await page.reload();
    ok((await page.locator('reply-like-button button').textContent()).includes('6'), 'the like is gone after a reload');
    const plain = await open({ javaScriptEnabled: false });
    await plain.goto(origin);
    await plain.locator('#text').fill('<b>Hi</b>');
    await plain.locator('.reply-button').click();
    await plain.waitForURL(`${origin}/`);
    ok(await plain.locator('#comment').textContent() === '<b>Hi</b>', 'the comment was not sent without JavaScript');
  },
};

let packed;
let browser;
try {
  const { stdout } = await run('npm', ['pack', '--ignore-scripts', '--json', '--pack-destination', work], { cwd: root });
  packed = join(work, stdout.match(/"filename": "([^"]+)"/)[1]);
  browser = await chromium.launch(chrome);
  await Promise.all(Object.entries(examples).map(async ([name, check]) => {
    try {
      await check(async (options) => {
        const page = await browser.newPage(options);
        page.setDefaultTimeout(15_000);
        page.on('pageerror', (error) => { failures += 1; console.error(`Page error, ${name}: ${error.message}`); });
        return page;
      });
      console.log(`ok: ${name}`);
    } catch (error) {
      failures += 1;
      console.error(`FAIL: ${name}: ${error.message}\n${error.stdout ?? ''}${error.stderr ?? ''}`);
    }
  }));
} finally {
  await browser?.close();
  cleanUps.forEach((cleanUp) => cleanUp());
  await rm(work, { recursive: true, force: true });
}
if (failures) process.exitCode = 1;
