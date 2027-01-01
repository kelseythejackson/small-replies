// Makes the pictures that links to the site show: landing/share/share.gif, and share.png for places that want a still one.
// The docs page of the complete button has its own: share/link-preview.png.
// Run `npm run build` first. Needs ffmpeg. It steps through the motion like create-gif.mjs, so no frame is late.
// The loop starts at the wave of color, because some apps only show the first picture.
import { execFile } from 'node:child_process';
import { copyFile, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { chrome, root, serve } from './browsers.mjs';

const FPS = 25;
const PAGES = 4; // each takes every fourth picture, which is faster
const LENGTH = 150; // pictures in the loop
const PRESS = 22; // at which picture
const WORK = 1300; // how long the spinner turns, in ms
const FIRST = 90; // the loop starts here, with the wave all around
const SITE = '<h1>Every press<br>deserves<br>an answer.</h1>';
const BUTTON = '<h1>Complete<br>button</h1><p>Shows its work is running,<br>then draws a check.</p>';
const html = (words) => `<!doctype html>
<html lang="en" data-theme="light">
<meta charset="utf-8">
<title>Preview</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400..700&family=Gabarito:wght@400..800&display=block">
<link rel="stylesheet" href="/landing/theme.css">
<link rel="stylesheet" href="/landing/landing.css">
<style>
  html { color-scheme: light; }
  body { width: 1200px; height: 630px; margin: 0; overflow: hidden; background: var(--page); color: var(--violet); }
  .backdrop { height: 630px; mask-image: none; }
  .name { position: absolute; left: 64px; top: 52px; display: flex; align-items: center; gap: 16px; font: 700 38px/1 var(--display); }
  h1 { position: absolute; left: 64px; top: 176px; margin: 0; font: 700 108px/1.02 var(--display); letter-spacing: -0.02em; }
  p { position: absolute; left: 68px; top: 424px; margin: 0; font: 400 36px/1.3 var(--text); }
  .try { position: absolute; left: 905px; top: 315px; translate: -50% -50%; }
  reply-complete-button { --reply-size: 112px; --reply-surface: var(--fill); --reply-text: #fff; font: 500 38px/1 var(--text); }
</style>
<svg class="backdrop art"></svg>
<div class="name"><svg viewBox="0 0 32 20" width="58" height="36"><rect x="1" y="1" width="30" height="18" rx="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="10" cy="10" r="5" fill="currentColor"/></svg>Small Replies</div>
${words}
<div class="try"><reply-complete-button>Send invite</reply-complete-button></div>
<script type="module" src="/dist/small-replies.min.js"></script>`;

/** Runs in the page: the pattern, and the wave that the button sends through it. */
async function setup(work) {
  const { drawField } = await import('/landing/bits.js?v=2');
  const button = document.querySelector('reply-complete-button');
  await document.fonts.ready;
  await button.updateComplete;
  const gap = (x, y, box) => Math.hypot(Math.max(box.left - x, 0, x - box.right), Math.max(box.top - y, 0, y - box.bottom));
  const text = [...document.querySelectorAll('h1, p, .name')].flatMap((one) => {
    const range = document.createRange();
    range.selectNodeContents(one);
    return [...range.getClientRects()];
  });
  const own = button.getBoundingClientRect();
  const bits = drawField(document.querySelector('.backdrop'), { width: 1200, height: 630, sizes: [44, 34, 24, 15], skip: (x, y, r) => gap(x, y, own) < r * 1.4 + 14 })
    .filter((bit) => !text.some((box) => gap(bit.x, bit.y, box) < bit.r * 1.4 + 26));
  button.addEventListener('reply-action', (event) => event.detail.waitUntil(new Promise((resolve) => { setTimeout(resolve, work); }).then(() => {
    for (const { x, y, element } of bits) {
      const away = Math.hypot(x - (own.left + own.right) / 2, y - (own.top + own.bottom) / 2);
      setTimeout(() => element.classList.add('on'), away);
      setTimeout(() => element.classList.remove('on'), away + 1500);
    }
  })));
}
/** Runs in the page: moves every animation on by `ms`. */
function step(ms) {
  const { shadowRoot } = document.querySelector('reply-complete-button');
  document.body.getBoundingClientRect(); // starts the transitions
  for (const one of new Set([...document.getAnimations(), ...shadowRoot.getAnimations()])) {
    if (one.at === undefined) { one.pause(); one.at = 0; }
    one.at += ms;
    if (one.at >= one.effect.getComputedTiming().endTime) one.finish(); else one.currentTime = one.at;
  }
}

/** Takes the pictures that `name(i)` has a file name for. */
async function record(browser, origin, words, name) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.clock.install();
  await page.route(`${origin}/preview`, (route) => route.fulfill({ contentType: 'text/html', body: html(words) }));
  await page.goto(`${origin}/preview`);
  await page.evaluate(setup, WORK);
  await page.clock.pauseAt(Date.now() + 60_000);
  for (let i = 0; i < LENGTH; i++) {
    if (i === PRESS) await page.locator('reply-complete-button button').dispatchEvent('click');
    await page.clock.runFor(1000 / FPS);
    await page.evaluate(step, 1000 / FPS);
    const path = name(i);
    if (path) await page.screenshot({ path });
  }
}

const frames = await mkdtemp(join(tmpdir(), 'small-replies-preview-'));
const server = await serve();
const browser = await chromium.launch(chrome);
try {
  const frame = (i) => join(frames, `${String((i - FIRST + LENGTH) % LENGTH).padStart(4, '0')}.png`);
  await Promise.all([
    ...Array.from({ length: PAGES }, (_, share) => record(browser, server.origin, SITE, (i) => i % PAGES === share && frame(i))),
    record(browser, server.origin, BUTTON, (i) => i === FIRST && join(root, 'share/link-preview.png')),
  ]);
  const gif = join(frames, 'share.gif');
  await promisify(execFile)('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(frames, '%04d.png'),
    '-filter_complex', 'split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', gif]);
  await copyFile(gif, join(root, 'landing/share/share.gif'));
  await copyFile(join(frames, '0000.png'), join(root, 'landing/share/share.png'));
  console.log('Made landing/share/share.gif, landing/share/share.png and share/link-preview.png');
} finally {
  await browser.close();
  server.close();
  await rm(frames, { recursive: true, force: true });
}
