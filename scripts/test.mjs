// Runs the test pages in Chrome, WebKit and Firefox, and opens the landing and demo pages. React 18 runs in Chrome only.
// On a Mac, Playwright's Chromium stands in for Chrome if you have it. Set CHROME to use another Chromium browser.
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, firefox, webkit } from 'playwright-core';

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
// On a Mac, Chrome sometimes freezes as it starts, in a macOS call about App Nap. Playwright's Chromium does not.
const mac = process.platform === 'darwin';
const ownChromium = mac && existsSync(chromium.executablePath());
const chrome = process.env.CHROME ? { executablePath: process.env.CHROME } : ownChromium ? {} : { channel: 'chrome' };

/** Longest time for one check, in ms. They take about a minute, and all run at once. */
const limit = 120_000;
let stuck = false;
/** Fails a check that takes too long, such as when its browser hangs. The others go on. */
async function limited(name, check) {
  let timer;
  const late = new Promise((resolve) => {
    timer = setTimeout(() => {
      stuck = true;
      failures += 1;
      console.error(`FAIL, ${name}: not finished after ${limit / 1000} seconds, so the browser may be stuck. Run it again.`);
      resolve();
    }, limit);
  });
  try {
    await Promise.race([check, late]);
  } finally {
    clearTimeout(timer);
  }
}

/** Opens one test page and reports what failed. A browser each, so no page is in the background and slowed down. */
async function runPage(name, engine, options, path, { context, react } = {}) {
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage(context);
    page.on('pageerror', (error) => { failures += 1; console.error(`Page error, ${name}: ${error.message}`); });
    await page.goto(`http://127.0.0.1:${server.address().port}/test/${path}`);
    await page.waitForFunction(() => Array.isArray(window.results), null, { timeout: 90_000 });
    const { results, version } = await page.evaluate(() => ({ results: window.results, version: window.reactVersion }));
    if (react && !version?.startsWith(`${react}.`)) { failures += 1; console.error(`${name}: expected React ${react}, got ${version}`); }
    const failed = results.filter((result) => !result.pass);
    failed.forEach((result) => console.error(`FAIL, ${name}: ${result.name}: ${result.error}`));
    failures += failed.length;
    console.log(`${name}: ${results.length - failed.length} of ${results.length} passed`);
  } finally {
    await browser.close();
  }
}
const run = (name, ...rest) => limited(name, runPage(name, ...rest));
const runReact = (name, engine, options, react) => run(`${name}, React ${react}`, engine, options, `?react=${react}`, { react });
/** Every interaction, with the system asking for less motion. */
const runReducedMotion = (name, engine, options) => run(`${name}, reduced motion`, engine, options, 'reduced-motion.html', { context: { reducedMotion: 'reduce' } });

/**
 * The landing and demo pages read tokens from the CSS, and Safari runs scripts before the CSS is
 * there. `late` makes the CSS slow, which is enough to show that in WebKit. Chrome would wait,
 * except when a script adds the stylesheets, so there it does that too.
 */
async function openBoth(name, engine, options, late) {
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
const openPages = (name, ...rest) => limited(`${name}, landing and demo pages`, openBoth(name, ...rest));

const suites = {
  chrome: () => [
    runReact('Chrome', chromium, chrome, '19'),
    runReact('Chrome', chromium, chrome, '18'),
    runReducedMotion('Chrome', chromium, chrome),
    openPages('Chrome', chromium, chrome, false),
    openPages('Chrome, late styles', chromium, chrome, true),
  ],
  // Safari's engine
  webkit: () => [
    runReact('WebKit', webkit, {}, '19'),
    runReducedMotion('WebKit', webkit, {}),
    openPages('WebKit, late styles', webkit, {}, true),
  ],
  firefox: () => [
    runReact('Firefox', firefox, {}, '19'),
    runReducedMotion('Firefox', firefox, {}),
    openPages('Firefox', firefox, {}, false),
  ],
};
// BROWSER=webkit runs only that one, and fails without it. Otherwise: Chrome, and the others if you have them.
const only = process.env.BROWSER;
if (only && !suites[only]) throw new Error(`BROWSER is ${only}, but has to be ${Object.keys(suites).join(', ')}`);
const names = only ? [only] : Object.keys(suites).filter((name) => {
  const engine = { webkit, firefox }[name];
  if (!engine || existsSync(engine.executablePath())) return true;
  console.log(`Skipped ${name}. To add it: npx playwright-core install ${name}`);
  return false;
});
if (mac && !process.env.CHROME && names.includes('chrome')) {
  console.log(ownChromium ? 'Chrome checks run in Playwright’s Chromium' : 'Chrome may freeze as it starts on a Mac. To avoid that: npx playwright-core install chromium');
}

try {
  await Promise.all(names.flatMap((name) => suites[name]()));
} finally {
  server.close();
}
if (failures) process.exitCode = 1;
if (stuck) process.exit(); // a stuck browser would keep this running; Playwright kills it on exit
