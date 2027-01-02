// Runs test/test.js in Chrome, WebKit (Safari's engine) and Firefox, with and without reduced motion, and tries the landing page and the docs.
// Run `npm run build` first. BROWSER=webkit runs only that one. Browsers you do not have are skipped, except Chrome.
import { existsSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';
import { chromium, firefox, webkit } from 'playwright-core';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import 'small-replies'; // registers the button, for rendering it here as a server would
import { markup } from '../test/server-markup.js';
import { chrome, serve } from './browsers.mjs';

const at = (path) => fileURLToPath(new URL(`../test/${path}`, import.meta.url));
await build({ entryPoints: [at('test.js')], outfile: at('test.bundle.js'), bundle: true, format: 'esm', logLevel: 'warning' });
await writeFile(at('server.html'), `<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>Tests</title><link rel="icon" href="data:,"></head>
<body style="padding-bottom: 60vh"><!-- so that a test can have its element in the middle of the window -->
  <h1>Tests</h1>
  <div id="server">${await collectResult(render(markup))}</div>
  <div id="fixture"></div>
  <script type="module" src="test.bundle.js"></script>
</body>
</html>
`);

const engines = { chrome: [chromium, chrome], webkit: [webkit, {}], firefox: [firefox, {}] };
const only = process.env.BROWSER;
if (only && !engines[only]) throw new Error(`BROWSER is ${only}, but has to be ${Object.keys(engines).join(', ')}`);
const names = only ? [only] : Object.keys(engines).filter((name) => {
  if (name === 'chrome' || existsSync(engines[name][0].executablePath())) return true;
  console.log(`Skipped ${name}. To add it: npx playwright-core install ${name}`);
  return false;
});

const server = await serve();
const fail = (message) => { process.exitCode = 1; console.error(`FAIL, ${message}`); };

async function open(name, context, path, check) {
  const [engine, options] = engines[name];
  const browser = await engine.launch(options);
  try {
    const page = await browser.newPage(context);
    page.setDefaultTimeout(60_000);
    page.on('pageerror', (error) => fail(`${name}: ${error.message}`));
    await page.exposeFunction('pressKey', (key) => page.keyboard.press(key)); // a real key, which a page cannot send itself
    await page.exposeFunction('mouse', (action, ...at) => page.mouse[action](...at));
    await page.exposeFunction('keyboard', (action, key) => page.keyboard[action](key));
    await page.goto(server.origin + path);
    await check(page);
  } catch (error) {
    fail(`${name}, ${path}: ${error.message}`);
  } finally {
    await browser.close();
  }
}
const tests = (name, reducedMotion) => open(name, { reducedMotion }, '/test/server.html', async (page) => {
  const results = await (await page.waitForFunction(() => window.results)).jsonValue();
  const failed = results.filter((one) => !one.pass);
  failed.forEach((one) => fail(`${name}: ${one.name}: ${one.error}`));
  console.log(`${name}${reducedMotion === 'reduce' ? ', reduced motion' : ''}: ${results.length - failed.length} of ${results.length} passed`);
});
/** Every link leads somewhere, nothing sticks out sideways, and axe finds no problems. */
async function sound(page) {
  const broken = await page.evaluate(async () => {
    const links = new Set([...document.querySelectorAll('a[href]')].map((a) => a.href).filter((href) => new URL(href).origin === location.origin));
    const pages = {};
    const get = (path) => { pages[path] ??= fetch(path).then((response) => (response.ok ? response.text() : '')); return pages[path]; };
    const missing = await Promise.all([...links].map(async (href) => {
      const { pathname, hash } = new URL(href);
      const text = await get(pathname);
      return text && (!hash || new DOMParser().parseFromString(text, 'text/html').querySelector(hash)) ? [] : [href];
    }));
    return missing.flat();
  });
  if (broken.length) throw new Error(`Links to nothing: ${broken}`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) throw new Error('The page is wider than the window');
  await page.addScriptTag({ path: fileURLToPath(import.meta.resolve('axe-core/axe.min.js')) });
  await page.waitForTimeout(700); // colors fade
  // A pressed button shows its label again after a while, and halfway through that fade the text is pale.
  await page.waitForFunction(() => [...document.querySelectorAll('reply-complete-button')].every(({ shadowRoot }) => (
    !shadowRoot.querySelector('[data-state=loading], [data-state=success]') && !shadowRoot.getAnimations().length)));
  const problems = await page.evaluate(async () => (await window.axe.run()).violations.map(({ id, nodes }) => `${id}: ${nodes[0].html.slice(0, 120)}`));
  if (problems.length) throw new Error(`Accessibility problems: ${problems.join('; ')}`);
}
const landing = (name) => open(name, {}, '/', async (page) => {
  for (let press = 0; press < 3; press += 1) {
    await page.locator('#plain').click();
    await page.locator('#reply').click();
  }
  await page.getByText('Your friend got 3 invites.').waitFor();
  await page.getByText('One press, one invite').waitFor();
  const lit = (count) => page.waitForFunction((least) => { const on = document.querySelectorAll('#backdrop .on').length; return least ? on >= least : !on; }, count);
  await lit(20); // the wave
  await page.getByRole('button', { name: 'Pause background' }).click();
  await page.mouse.move(0, 0);
  await lit(0);
  await page.waitForTimeout(1200); // three turns
  if (await page.locator('#backdrop .on').count()) throw new Error('The background did not pause');
  await page.getByRole('button', { name: 'Play background' }).click();
  await page.mouse.move(0, 0);
  await lit(1);
  const sent = await page.locator('.tally strong').allInnerTexts();
  if (sent.join() !== '3,1') throw new Error(`The two buttons sent ${sent}, not 3,1`);
  await page.getByText('Script tag').click();
  await page.locator('#get code').filter({ hasText: 'cdn.jsdelivr.net' }).waitFor();
  const word = page.locator('#word-box');
  await page.locator('#egg').click();
  await word.locator('.bit').first().waitFor();
  await page.keyboard.press('Escape');
  await word.waitFor({ state: 'hidden' });
  await page.keyboard.type('click');
  await word.waitFor();
  await page.locator('#word-close').click();
  await page.locator('#complete').getByRole('button').click();
  await page.locator('#complete [data-state=success]').waitFor();
  await page.getByText('Green').click();
  await page.locator('#theme-code').filter({ hasText: '#1f7048' }).waitFor();
  const color = await page.locator('#complete .pill').evaluate((el) => getComputedStyle(el).getPropertyValue('--reply-accent'));
  if (!color.includes('#1f7048')) throw new Error(`The button did not get the color: ${color}`);
  await page.getByRole('tab', { name: 'Vue' }).click();
  await page.getByText('isCustomElement').waitFor();
  await page.setViewportSize({ width: 2400, height: 900 });
  await page.waitForFunction(() => [...document.querySelectorAll('#backdrop .bit')].some((bit) => bit.getBoundingClientRect().right > 2300)); // also after the window grows
  await page.setViewportSize({ width: 1280, height: 720 });
  await sound(page);
  await page.locator('#night').click();
  await page.waitForFunction(() => getComputedStyle(document.documentElement).colorScheme === 'dark');
  await sound(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#pause').waitFor({ state: 'hidden' });
  console.log(`${name}: tried the landing page`);
});
/** What to try on each page of the docs. They use the one file for CDNs. */
const docs = {
  '': async (page) => page.getByRole('heading', { name: 'Installation' }).waitFor(),
  'frameworks/': async (page) => page.getByText('isCustomElement').waitFor(),
  'complete-button/': async (page) => {
    const play = page.locator('.play');
    const said = (selector, text) => play.locator(selector).filter({ hasText: text }).waitFor({ state: 'attached' });
    const press = () => play.locator('reply-complete-button button').click();
    await press();
    await said('reply-complete-button [role=status]', 'Completed');
    await play.getByLabel('checkbox', { exact: true }).check();
    await play.getByLabel('Label').fill('A & B');
    await said('pre', '<reply-complete-button appearance="checkbox">A &amp; B</reply-complete-button>');
    await play.getByLabel('Make it fail').check();
    await press();
    await said('[role=alert]', 'Try again');
  },
  'tab-group/': async (page) => {
    const play = page.locator('.play');
    await play.getByRole('tab', { name: 'People' }).click();
    await play.getByRole('tabpanel', { name: 'People' }).waitFor();
    await play.getByLabel('Turn off Budget').check();
    await play.locator('pre').filter({ hasText: 'panel="budget" disabled' }).waitFor();
  },
  'otp-input/': async (page) => {
    const play = page.locator('.play');
    await play.getByLabel('Verification code').fill('111111');
    await play.getByText('That code didn’t work').waitFor();
    await play.getByLabel('Digits').fill('4');
    await play.getByLabel('Verification code').fill('1234');
    await play.getByText('Code accepted').waitFor({ state: 'attached' });
  },
  'reorder-list/': async (page) => {
    const row = (text) => page.locator('.play reply-reorder-item').filter({ hasText: text });
    const handle = row('Passport').getByRole('button').first();
    await handle.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }));
    const [first, last] = [await handle.boundingBox(), await row('Good book').boundingBox()];
    await page.mouse.move(first.x + 20, first.y + 20);
    await page.mouse.down();
    await page.mouse.move(first.x + 20, last.y + last.height, { steps: 8 });
    await page.mouse.up();
    await page.getByText('Passport, 4 of 4').waitFor({ state: 'attached' });
  },
  'dropzone/': async (page) => {
    await page.locator('.play reply-dropzone input').setInputFiles({ name: 'photo.png', mimeType: 'image/png', buffer: Buffer.alloc(2000) });
    await page.getByText('photo.png is uploaded').waitFor({ state: 'attached' });
  },
  'switch/': async (page) => {
    const play = page.locator('.play');
    const toggle = play.getByRole('switch');
    await play.locator('reply-switch').click();
    await page.waitForFunction(() => document.querySelector('.play reply-switch').checked);
    if (!await toggle.isChecked()) throw new Error('The switch is not on for screen readers');
    await play.getByLabel('Disabled').check();
    await play.locator('pre').filter({ hasText: '<reply-switch disabled>' }).waitFor();
  },
  'text-swap/': async (page) => {
    const swapped = (count) => page.waitForFunction((letters) => document.querySelector('.play reply-text-swap').shadowRoot.querySelectorAll('.swapped .letter').length === letters, count);
    await page.locator('.play .preview a').hover();
    await swapped(10);
    await page.locator('.play').getByLabel('button', { exact: true }).check();
    await page.locator('.play').getByLabel('Text').fill('A & B');
    await page.locator('.play pre').filter({ hasText: '<button type="button"><reply-text-swap>A &amp; B</reply-text-swap></button>' }).waitFor();
    await page.locator('.play .preview button').hover();
    await swapped(3);
  },
};
const tryDocs = (name) => open(name, {}, '/docs/', async (page) => {
  for (const [path, check] of Object.entries(docs)) {
    try {
      await page.goto(`${server.origin}/docs/${path}`);
      await check(page);
      await sound(page);
    } catch (error) {
      throw new Error(`docs/${path}: ${error.message}`, { cause: error });
    }
  }
  await page.setViewportSize({ width: 375, height: 800 });
  await page.getByRole('link', { name: 'OTP input' }).waitFor({ state: 'hidden' });
  await page.getByRole('button', { name: 'All pages' }).click();
  await page.getByRole('link', { name: 'OTP input' }).click();
  await page.waitForURL('**/docs/otp-input/');
  await sound(page);
  await page.goto(`${server.origin}/demo/`); // the address before the docs
  await page.waitForURL('**/docs/complete-button/');
  console.log(`${name}: tried every page of the docs`);
});

try {
  await Promise.all(names.flatMap((name) => [tests(name, 'no-preference'), tests(name, 'reduce'), tryDocs(name), landing(name)]));
} finally {
  server.close();
}
