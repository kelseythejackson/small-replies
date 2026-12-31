// Runs the test page in Chrome, for both React versions at once, and opens the landing and demo pages. Set CHROME to use another Chromium browser.
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, webkit } from 'playwright-core';

const root = fileURLToPath(new URL('../', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

const server = createServer(async ({ url }, response) => {
  let path = decodeURIComponent(new URL(url, 'http://localhost').pathname);
  if (path.endsWith('/')) path += 'index.html';
  const file = normalize(join(root, path));
  try {
    if (!file.startsWith(root) || file.includes(`${sep}node_modules${sep}`)) throw new Error('Not served');
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': `${types[extname(file)] ?? 'application/octet-stream'}; charset=utf-8` }).end(body);
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));

let failures = 0;
const chrome = process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' };
async function run(react) {
  // A browser each, so neither page is in the background and slowed down.
  const browser = await chromium.launch(chrome);
  try {
    const page = await browser.newPage();
    page.on('pageerror', (error) => { failures += 1; console.error(`Page error, React ${react}: ${error.message}`); });
    await page.goto(`http://127.0.0.1:${server.address().port}/test/?react=${react}`);
    await page.waitForFunction(() => Array.isArray(window.results), null, { timeout: 90_000 });
    const { results, version } = await page.evaluate(() => ({ results: window.results, version: window.reactVersion }));
    if (!version?.startsWith(`${react}.`)) { failures += 1; console.error(`Expected React ${react}, got ${version}`); }
    const failed = results.filter((result) => !result.pass);
    failed.forEach(({ name, error }) => console.error(`FAIL, React ${react}: ${name}: ${error}`));
    failures += failed.length;
    console.log(`React ${version}: ${results.length - failed.length} of ${results.length} passed`);
  } finally {
    await browser.close();
  }
}

/** Each interaction, with the system asking for less motion. */
async function runReducedMotion() {
  const browser = await chromium.launch(chrome);
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    page.on('pageerror', (error) => { failures += 1; console.error(`Page error, reduced motion: ${error.message}`); });
    await page.goto(`http://127.0.0.1:${server.address().port}/test/reduced-motion.html`);
    await page.waitForFunction(() => Array.isArray(window.results), null, { timeout: 90_000 });
    const results = await page.evaluate(() => window.results);
    const failed = results.filter((result) => !result.pass);
    failed.forEach(({ name, error }) => console.error(`FAIL, reduced motion: ${name}: ${error}`));
    failures += failed.length;
    console.log(`Reduced motion: ${results.length - failed.length} of ${results.length} passed`);
  } finally {
    await browser.close();
  }
}

/**
 * The landing and demo pages read tokens from the CSS, and Safari runs scripts before the CSS is
 * there. `late` makes the CSS slow, which is enough to show that in WebKit. Chrome would wait,
 * except when a script adds the stylesheets, so there it does that too.
 */
async function openPages(name, engine, options, late) {
  const browser = await engine.launch(options);
  try {
    await Promise.all(['/', '/demo/'].map(async (path) => {
      const fail = (message) => { failures += 1; console.error(`FAIL, ${name}, ${path}: ${message}`); };
      const page = await browser.newPage();
      page.on('pageerror', (error) => fail(error.message));
      const { origin } = new URL(`http://127.0.0.1:${server.address().port}`);
      await page.route((url) => url.origin !== origin, (route) => route.abort()); // web fonts
      if (late) {
        await page.route('**/*.css*', async (route) => {
          await new Promise((resolve) => setTimeout(resolve, 100));
          await route.continue();
        });
        if (engine === chromium) await page.route(origin + path, async (route) => {
          const response = await route.fetch();
          const body = (await response.text()).replace(/^ *(<link rel="stylesheet" .*>)$/gm, (_, link) => `<script>document.head.append(document.createRange().createContextualFragment('${link}'))</script>`);
          await route.fulfill({ response, body });
        });
      }
      await page.goto(origin + path);
      await page.waitForTimeout(1000);
      const { curves, times, theme } = await page.evaluate(() => ({
        curves: [...document.querySelectorAll('#curves path, .timing path')].map((el) => el.getAttribute('d')),
        times: [...document.querySelectorAll('[data-token], .timing dd')].map((el) => el.textContent),
        theme: document.querySelector('#theme-code')?.textContent,
      }));
      if (new Set(curves).size < 4) fail(`expected 4 different curves, got ${new Set(curves).size}`);
      const wrong = times.filter((time) => !/^[1-9]/.test(time) && !/^0ms( linear)?$/.test(time));
      if (!times.length || wrong.length) fail(`times without a number: ${wrong.slice(0, 3).join(', ') || 'none shown'}`);
      if (path === '/' && !theme) fail('no theme code');
    }));
    console.log(`${name}: opened the landing and demo pages`);
  } finally {
    await browser.close();
  }
}

try {
  await Promise.all([
    ...['19', '18'].map(run),
    runReducedMotion(),
    openPages('Chrome', chromium, chrome, false),
    openPages('Chrome, late styles', chromium, chrome, true),
    // Safari's engine, if you have it: npx playwright-core install webkit
    existsSync(webkit.executablePath()) && openPages('WebKit, late styles', webkit, {}, true),
  ]);
} finally {
  server.close();
}
if (failures) process.exitCode = 1;
