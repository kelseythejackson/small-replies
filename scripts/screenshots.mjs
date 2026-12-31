// Compares how the library looks with how it looked before, and shows what changed. There are no
// stored images: it draws both versions here, so fonts and machines make no difference.
// `npm run screenshots` compares your files with where your branch left main. BASE=v0.5.1 picks another version.
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { chrome, root, serve } from './browsers.mjs';

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1e8 }).trim();
const base = process.env.BASE || git('merge-base', 'HEAD', 'origin/main');
const out = join(root, 'test/screenshots');
const views = {
  light: { colorScheme: 'light' },
  dark: { colorScheme: 'dark' },
  'right to left': { colorScheme: 'light', dir: 'rtl' },
};
const size = { width: 480, height: 360 };

/** Runs in a page: the number of pixels that differ, and a picture with them in red. */
async function compare([before, after]) {
  const pixels = async (data) => {
    const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${data}`)).blob());
    const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height });
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    return { canvas, context, image: context.getImageData(0, 0, image.width, image.height) };
  };
  const [a, b] = [await pixels(before), await pixels(after)];
  let count = 0;
  for (let i = 0; i < a.image.data.length; i += 4) {
    const differs = [0, 1, 2].some((c) => Math.abs(a.image.data[i + c] - b.image.data[i + c]) > 3); // rounding is not a change
    if (differs) count++;
    const gray = 255 - (255 - b.image.data[i]) * 0.25;
    b.image.data.set(differs ? [220, 0, 40, 255] : [gray, gray, gray, 255], i);
  }
  b.context.putImageData(b.image, 0, 0);
  return { count, diff: b.canvas.toDataURL('image/png').split(',')[1] };
}

await rm(out, { recursive: true, force: true });
const old = await mkdtemp(join(tmpdir(), 'small-replies-'));
const servers = [];
let browser;
const changed = [];
const added = [];
const broken = [];
let same = 0;
try {
  const tar = execFileSync('git', ['archive', base, 'index.css', 'index.js', 'catalog.js', 'interactions', 'shared', 'tokens'], { cwd: root, maxBuffer: 1e8 });
  execFileSync('tar', ['-x', '-C', old], { input: tar });
  servers.push(await serve(old), await serve());
  browser = await chromium.launch(chrome);

  await Promise.all(Object.entries(views).map(async ([view, { colorScheme, dir }]) => {
    const [before, after] = await Promise.all(servers.map(async ({ origin }) => {
      const page = await browser.newPage({ viewport: size, deviceScaleFactor: 2, colorScheme });
      await page.goto(`${origin}/test/screenshots.html`);
      await page.waitForFunction(() => Array.isArray(window.shots), null, { timeout: 15_000 });
      if (dir) await page.evaluate((value) => { document.documentElement.dir = value; }, dir);
      return page;
    }));
    const judge = await browser.newPage();
    const take = async (page, name) => {
      await page.evaluate((shot) => window.shoot(shot), name);
      return page.screenshot();
    };
    for (const name of await after.evaluate(() => window.shots)) {
      const [was, is] = await Promise.allSettled([take(before, name), take(after, name)]);
      const title = `${name}, ${view}`;
      if (is.status === 'rejected') { broken.push(`${title}: ${is.reason.message.split('\n')[0]}`); continue; }
      if (was.status === 'rejected') { added.push({ title, after: is.value }); continue; }
      if (was.value.equals(is.value)) { same++; continue; }
      const { count, diff } = await judge.evaluate(compare, [was.value.toString('base64'), is.value.toString('base64')]);
      if (count) changed.push({ title, count, before: was.value, after: is.value, diff: Buffer.from(diff, 'base64') });
      else same++;
    }
  }));
} finally {
  await browser?.close();
  servers.forEach((server) => server.close());
  await rm(old, { recursive: true, force: true });
}

const pictures = [...changed, ...added].sort((a, b) => a.title.localeCompare(b.title));
if (pictures.length) {
  await mkdir(out, { recursive: true });
  const rows = await Promise.all(pictures.map(async ({ title, count, ...images }) => {
    const cells = await Promise.all(['before', 'after', 'diff'].map(async (kind) => {
      if (!images[kind]) return '<td>–</td>';
      const file = `${title.replace(/\W+/g, '-')}-${kind}.png`;
      await writeFile(join(out, file), images[kind]);
      return `<td><img src="${file}" width="${size.width}" alt="${title}, ${kind}"></td>`;
    }));
    return `<tr><th colspan="3">${title}${count ? `: ${count} pixels` : ': new'}</th></tr><tr>${cells.join('')}</tr>`;
  }));
  await writeFile(join(out, 'index.html'), `<!doctype html><meta charset="utf-8"><title>What looks different</title>
<style>body { font: 16px/1.5 system-ui; margin: 24px; } th { text-align: start; padding-block: 24px 8px; } img { border: 1px solid #ccc; }</style>
<h1>What looks different from ${base.slice(0, 12)}</h1><table><thead><tr><th>Before</th><th>After</th><th>Difference in red</th></tr></thead>${rows.join('\n')}</table>`);
}
changed.forEach(({ title, count }) => console.error(`CHANGED: ${title}, ${count} pixels`));
broken.forEach((message) => console.error(`FAIL: ${message}`));
console.log(`Compared with ${base.slice(0, 12)}: ${same} the same, ${changed.length} changed, ${added.length} new, ${broken.length} broken`);
if (pictures.length) console.log('To see them, open test/screenshots/index.html');
if (changed.length) console.log('If you meant to change this, all is well. Say so in the changelog.');
if (changed.length || broken.length) process.exitCode = 1;
