// Records one press of the button from dist/ as a looping GIF. Needs ffmpeg.
// It steps through the motion instead of filming it, so no frame is late, and it starts and ends on the same picture.
import { execFile } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { chrome, root, serve } from './browsers.mjs';

const FPS = 30;
const PAGES = 3; // each takes every third picture, which is faster
const WORK = 1500; // how long the spinner turns, in ms
const AT = { over: 17, down: 24, up: 28, away: 45 }; // what the mouse does, and at which frame
const APPEARANCES = ['circle', 'checkbox', 'fill', 'underline', 'key'];
const html = (appearance) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>GIF</title>
<style>
  html { color-scheme: light; }
  body { margin: 0; height: 100vh; display: grid; place-items: center; background: #fdf9f6; font-family: system-ui, sans-serif; }
</style>
<script type="module" src="/dist/small-replies.min.js"></script>
<reply-complete-button appearance="${appearance}">Complete</reply-complete-button>`;

/** Runs in the page: moves every animation on by `ms`, and returns the state of the button. */
function step(ms) {
  const button = document.querySelector('reply-complete-button').shadowRoot.querySelector('button');
  button.getBoundingClientRect(); // starts the transitions
  for (const one of button.getAnimations({ subtree: true })) {
    if (one.at === undefined) { one.pause(); one.at = 0; }
    one.at += ms;
    if (one.at >= one.effect.getComputedTiming().endTime) one.finish(); else one.currentTime = one.at;
  }
  return button.dataset.state;
}

async function record(browser, origin, frames, share, appearance) {
  const page = await browser.newPage({ viewport: { width: 384, height: 216 }, deviceScaleFactor: 2.5 }); // 960 by 540
  await page.clock.install();
  await page.route(`${origin}/gif`, (route) => route.fulfill({ contentType: 'text/html', body: html(appearance) }));
  await page.goto(`${origin}/gif`);
  await page.locator('reply-complete-button button').waitFor();
  await page.clock.pauseAt(Date.now() + 60_000);
  await page.evaluate((ms) => {
    document.addEventListener('reply-action', (event) => event.detail.waitUntil(new Promise((resolve) => { setTimeout(resolve, ms); })));
  }, WORK);
  let rest = 0; // pictures of the button back at rest
  for (let i = 0; rest < FPS; i++) {
    if (i > FPS * 20) throw new Error('The button did not come back to its label');
    if (i === AT.over) await page.mouse.move(192, 108);
    if (i === AT.down) await page.mouse.down();
    if (i === AT.up) await page.mouse.up();
    if (i === AT.away) await page.mouse.move(4, 4);
    await page.clock.runFor(Math.round((i + 1) * 1000 / FPS) - Math.round(i * 1000 / FPS));
    const state = await page.evaluate(step, 1000 / FPS);
    if (i % PAGES === share) await page.screenshot({ path: join(frames, `${String(i).padStart(4, '0')}.png`) });
    if (i > AT.away && state === 'idle') rest += 1;
  }
}

async function create(appearance) {
  if (!APPEARANCES.includes(appearance)) throw new Error(`There is no look called ${appearance}`);
  const frames = await mkdtemp(join(tmpdir(), 'small-replies-gif-'));
  const file = join(root, `share/complete-button-${appearance}.gif`);
  const server = await serve();
  let browser;
  try {
    browser = await chromium.launch(chrome);
    await Promise.all(Array.from({ length: PAGES }, (_, share) => record(browser, server.origin, frames, share, appearance)));
    await mkdir(join(root, 'share'), { recursive: true });
    await promisify(execFile)('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(frames, '%04d.png'),
      '-filter_complex', 'split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', file]);
    return await readFile(file);
  } catch (error) {
    throw error.code === 'ENOENT' && error.path === 'ffmpeg' ? new Error('Creating a GIF needs ffmpeg. On a Mac: brew install ffmpeg') : error;
  } finally {
    await browser?.close();
    server.close();
    await rm(frames, { recursive: true, force: true });
  }
}

const running = new Map();
/** Writes share/complete-button-<appearance>.gif and returns it. A second call for the same look while it runs waits for the first. */
export function createGif(appearance) {
  if (!running.has(appearance)) running.set(appearance, create(appearance).finally(() => running.delete(appearance)));
  return running.get(appearance);
}
