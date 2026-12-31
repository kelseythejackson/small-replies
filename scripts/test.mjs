// Runs the test page in Chrome, for both React versions at once. Set CHROME to use another Chromium browser.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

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
async function run(react) {
  // A browser each, so neither page is in the background and slowed down.
  const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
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

try {
  await Promise.all(['19', '18'].map(run));
} finally {
  server.close();
}
if (failures) process.exitCode = 1;
