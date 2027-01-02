// Makes what a launch needs on social media, for every component: videos, GIFs, a cover, a picture of the states and slides.
// Run `npm run clips`, or `npm run clips -- otp-input` for one. Needs a build in dist/, and ffmpeg. The files go to share/clips/, which is not in git.
// It steps through the motion like create-gif.mjs, so no frame is late, and it checks that every loop ends on the picture it starts with.
import { execFile } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readFile, readdir, rm, stat } from 'node:fs/promises';
import { availableParallelism, tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { chrome, root, serve } from './browsers.mjs';

const FPS = 60;
const DOCS = 'kelseythejackson.github.io/small-replies';
const OUT = join(root, 'share/clips');
const AT_ONCE = Math.max(2, Math.min(6, Math.floor(availableParallelism() / 2)));

// A small window with many pixels, so the components are large and sharp without changing them.
const FORMATS = {
  '4x3': { width: 400, height: 300, scale: 4 }, // 1600 by 1200
  '4x5': { width: 360, height: 450, scale: 3 }, // 1080 by 1350
  '9x16': { width: 360, height: 640, scale: 3, hook: true }, // 1080 by 1920
  '16x9': { width: 640, height: 360, scale: 3 }, // 1920 by 1080
  cover: { width: 404, height: 316, scale: 4, still: true }, // 1616 by 1264
};

/* What happens in each clip. `mark` keeps a picture: `cover`, and the four states. */

const button = (look) => ({
  html: `<reply-complete-button appearance="${look}">Send invite</reply-complete-button>`,
  async play(take) {
    await take.page.evaluate(() => document.addEventListener('reply-action', (event) => event.detail.waitUntil(new Promise((resolve) => { setTimeout(resolve, 1500); }))));
    await take.wait(500);
    await take.mark('1');
    await take.move('reply-complete-button', 550);
    await take.wait(100);
    await take.down();
    await take.wait(80);
    await take.mark('2');
    await take.up();
    await take.wait(150);
    await take.leave(450);
    await take.wait(650);
    await take.mark('3');
    await take.until(() => document.querySelector('reply-complete-button').shadowRoot.querySelector('button').dataset.state === 'success');
    await take.wait(900);
    await take.mark('4');
    await take.mark('cover');
    await take.until(() => document.querySelector('reply-complete-button').shadowRoot.querySelector('button').dataset.state === 'idle');
    await take.wait(1200);
  },
});

const code = (right) => ({
  html: '<form><reply-otp-input></reply-otp-input></form>',
  async play(take) {
    await take.page.evaluate((ok) => document.addEventListener('reply-action', (event) => event.detail.waitUntil(new Promise((resolve, reject) => { setTimeout(ok ? resolve : reject, 1300); }))), right);
    await take.wait(500);
    await take.mark('1');
    await take.move('reply-otp-input [part~=cell]', 500);
    await take.click();
    await take.leave(400);
    for (const [i, digit] of [...'482913'].entries()) {
      await take.page.keyboard.press(digit);
      await take.wait(150);
      if (i === 3) await take.mark('2');
    }
    await take.wait(450);
    await take.mark('3');
    await take.until(() => document.querySelector('reply-otp-input').shadowRoot.querySelector('.row').dataset.state !== 'checking');
    await take.wait(right ? 200 : 700);
    await take.mark('cover');
    await take.wait(1000);
    await take.mark('4');
    await take.page.evaluate(() => { document.activeElement.blur(); document.querySelector('form').reset(); });
    await take.wait(1200);
  },
});

const TAKES = {
  'complete-button': {
    ...button('circle'),
    name: 'Complete button', docs: 'complete-button',
    hook: 'This button waits for your server.',
    problem: ['Pressed.', 'Did it work?'],
    states: ['Ready', 'Pressed', 'Working', 'Done'],
    detail: { state: '4', title: 'The check stays for 2.6 seconds.', text: 'Long enough to see it. Then the label is back.' },
    code: '<reply-complete-button>\n  Send invite\n</reply-complete-button>',
  },
  ...Object.fromEntries(['checkbox', 'fill', 'underline', 'key'].map((look) => [`complete-button-${look}`, { ...button(look), hook: 'This button waits for your server.' }])),
  'tab-group': {
    name: 'Sliding tabs', docs: 'tab-group',
    hook: 'Watch the line, not the tabs.',
    problem: ['The tab changed.', 'From where?'],
    states: ['At rest', 'Setting off', 'Arrived', 'Stretching back'],
    detail: { state: '4', title: 'Two edges, two speeds.', text: 'The front edge takes 0.28 seconds. The back one takes 0.5.' },
    code: '<reply-tab-group>\n  <reply-tab panel="plan">\n    Plan\n  </reply-tab>\n  <reply-tab-panel name="plan">\n    …\n  </reply-tab-panel>\n</reply-tab-group>',
    html: `<reply-tab-group class="wide" label="Trip">
      <reply-tab panel="plan">Plan</reply-tab><reply-tab panel="budget">Budget</reply-tab><reply-tab panel="people">People</reply-tab>
      <reply-tab-panel name="plan">Three days in Lisbon, by train.</reply-tab-panel>
      <reply-tab-panel name="budget">480 spent, and 120 left.</reply-tab-panel>
      <reply-tab-panel name="people">Four friends, and one dog.</reply-tab-panel>
    </reply-tab-group>`,
    async play(take) {
      await take.wait(500);
      await take.mark('1');
      await take.move('reply-tab >> nth=1', 500);
      await take.click();
      await take.wait(70);
      await take.mark('2');
      await take.wait(750);
      await take.move('reply-tab >> nth=2', 350);
      await take.click();
      await take.wait(900);
      await take.mark('3');
      await take.move('reply-tab >> nth=0', 500);
      await take.click();
      await take.wait(130);
      await take.mark('4');
      await take.mark('cover');
      await take.wait(500);
      await take.leave(450);
      await take.wait(900);
    },
  },
  'otp-input': {
    ...code(true),
    name: 'OTP input', docs: 'otp-input',
    hook: 'Six digits become one bar.',
    problem: ['Code entered.', 'Is it checking?'],
    states: ['Empty', 'Typing', 'Checking', 'Right'],
    detail: { state: '3', title: 'The digits ripple while it checks.', text: 'Each one starts 80 milliseconds after the last.' },
    code: '<reply-otp-input\n  name="code"\n></reply-otp-input>',
  },
  'otp-input-wrong': { ...code(false), hook: 'Wrong code? The digits drop out.' },
  'reorder-list': {
    name: 'Reorder list', docs: 'reorder-list',
    hook: 'See where it lands first.',
    problem: ['You drag a row.', 'Where will it go?'],
    states: ['At rest', 'Lifted', 'Making room', 'Landed'],
    detail: { state: '3', title: 'The slot shows where it will land.', text: 'The other rows make room in a quarter of a second.' },
    code: '<reply-reorder-list>\n  <reply-reorder-item>\n    Passport\n  </reply-reorder-item>\n</reply-reorder-list>',
    html: `<reply-reorder-list class="wide" label="Packing list">${['Passport', 'Phone charger', 'Rain jacket', 'Sunscreen'].map((one) => `<reply-reorder-item>${one}</reply-reorder-item>`).join('')}</reply-reorder-list>`,
    async play(take) {
      const handle = (i) => `reply-reorder-item >> nth=${i} >> [part~=handle]`;
      await take.wait(500);
      await take.mark('1');
      const [top, bottom] = [await take.middle(handle(0)), await take.middle(handle(3))];
      await take.move(bottom, 500);
      await take.down();
      await take.move({ x: bottom.x + 2, y: bottom.y - 12 }, 200);
      await take.mark('2');
      await take.move({ x: bottom.x + 6, y: (top.y + bottom.y) / 2 + 8 }, 450);
      await take.mark('3');
      await take.mark('cover');
      await take.move({ x: top.x + 2, y: top.y }, 450);
      await take.wait(150);
      await take.up();
      await take.wait(800);
      await take.mark('4');
      await take.down();
      await take.move(bottom, 900);
      await take.wait(150);
      await take.up();
      await take.wait(350);
      await take.leave(400);
      await take.wait(800);
    },
  },
  dropzone: {
    name: 'Drop zone', docs: 'dropzone',
    hook: 'The frame closes around your file.',
    problem: ['File dropped.', 'Did it take it?'],
    states: ['Empty', 'File over it', 'Uploading', 'Uploaded'],
    detail: { state: '2', title: 'The corners grow until they meet.', text: 'It takes 0.4 seconds, before you even let go.' },
    code: '<reply-dropzone\n  accept="image/*"\n  max-size="10"\n>\n  An image, up to 10 MB\n</reply-dropzone>',
    html: '<reply-dropzone class="wide" label="Drop a photo here">An image, up to 10 MB</reply-dropzone>',
    async play(take) {
      // A browser only starts a real file drag from outside the page, so the events are made here.
      await take.page.evaluate(() => {
        const element = document.querySelector('reply-dropzone');
        const zone = element.shadowRoot.querySelector('.zone');
        const files = new DataTransfer();
        files.items.add(new File([new Uint8Array(2_400_000)], 'holiday.jpg', { type: 'image/jpeg' }));
        window.drag = (type) => zone.dispatchEvent(new DragEvent(type, { dataTransfer: files, bubbles: true, cancelable: true, composed: true }));
        element.progress = 0;
        element.addEventListener('reply-action', (event) => {
          element.progress = 0; // or it pulses first
          event.detail.waitUntil(new Promise((resolve) => { window.uploaded = resolve; }));
        });
      });
      await take.settle(); // the change of progress above moves the fill, which nobody sees
      const at = await take.middle('reply-dropzone');
      await take.wait(500);
      await take.mark('1');
      await take.carry(true);
      let over = false;
      const edge = await take.page.locator('reply-dropzone').boundingBox();
      await take.move({ x: at.x + 20, y: at.y + 30 }, 800, async ({ y }) => {
        if (over || y > edge.y + edge.height) return;
        over = true;
        await take.page.evaluate(() => window.drag('dragenter'));
      });
      await take.wait(350);
      await take.mark('2');
      await take.carry(false);
      await take.page.evaluate(() => window.drag('drop'));
      await take.leave(450);
      for (let done = 8; done <= 100; done += 4) {
        await take.page.evaluate((to) => { document.querySelector('reply-dropzone').progress = to; }, done);
        await take.wait(65);
        if (done === 64) { await take.mark('3'); await take.mark('cover'); }
      }
      await take.wait(200);
      await take.page.evaluate(() => window.uploaded());
      await take.wait(1200);
      await take.mark('4');
      await take.move('reply-dropzone .empty', 500);
      await take.click();
      await take.wait(300);
      await take.page.evaluate(() => { document.querySelector('reply-dropzone').progress = 0; }); // as it was at first
      await take.leave(400);
      await take.wait(900);
    },
  },
  switch: {
    name: 'Switch', docs: 'switch',
    hook: 'It leans where it will go.',
    problem: ['You flip a switch.', 'Did it feel it?'],
    states: ['Off', 'Pressed', 'On', 'Pressed again'],
    detail: { state: '2', title: 'The thumb stretches before you let go.', text: 'It grows by a quarter, toward the other side.' },
    code: '<reply-switch>\n  Notifications\n</reply-switch>',
    html: '<reply-switch>Notifications</reply-switch>',
    async play(take) {
      const press = async (name) => {
        await take.down();
        await take.wait(450);
        await take.mark(name);
        if (name === '2') await take.mark('cover');
        await take.up();
        await take.wait(900);
      };
      await take.wait(500);
      await take.mark('1');
      await take.move('reply-switch [part~=track]', 550);
      await take.wait(100);
      await press('2');
      await take.mark('3');
      await press('4');
      await take.leave(450);
      await take.wait(700);
    },
  },
  'text-swap': {
    name: 'Text swap', docs: 'text-swap',
    hook: 'Every letter takes its turn.',
    problem: ['You point at a link.', 'It just sits there.'],
    states: ['At rest', 'Rolling up', 'The last ones land', 'All in place'],
    detail: { state: '2', title: 'Each letter rolls up. Its copy follows.', text: 'It starts 34 milliseconds after the one before it.' },
    code: '<a href="/work">\n  <reply-text-swap>\n    See our work\n  </reply-text-swap>\n</a>',
    html: '<a class="words" href="#work"><reply-text-swap>See our work</reply-text-swap></a>',
    async play(take) {
      await take.wait(500);
      await take.mark('1');
      const { x, y } = await take.middle('.words');
      await take.move({ x: x + 40, y: y + 52 }, 550); // in the padding, so the pointer does not cover the letters
      await take.mark('2');
      await take.mark('cover');
      await take.wait(200);
      await take.mark('3');
      await take.wait(1100);
      await take.mark('4');
      await take.leave(450);
      await take.wait(1300);
    },
  },
};

/* The page that is recorded. */

const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400..700&family=Atkinson+Hyperlegible+Mono:wght@400..700&family=Gabarito:wght@400..800&display=block">';
const BASE = `
  * { box-sizing: border-box; }
  html { color-scheme: light; }
  body { margin: 0; height: 100vh; overflow: hidden; background: #fdf9f6; color: #2b1d57; font: 17px/1.5 'Atkinson Hyperlegible Next', system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
  h1 { margin: 0; color: #4b2f9e; font: 700 40px/1.08 Gabarito, system-ui, sans-serif; letter-spacing: -0.01em; text-wrap: balance; }`;
const html = (take, { hook, width }) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Clip</title>
${FONTS}
<style>${BASE}
  body { display: grid; place-content: center; place-items: center; gap: 44px; ${hook ? 'padding: 84px 32px 134px;' : ''} }
  h1 { max-width: 296px; text-align: center; }
  .wide { width: ${width > 600 ? 300 : 272}px; }
  reply-complete-button { --reply-size: ${width > 600 ? 84 : 72}px; font-size: ${width > 600 ? 28 : 24}px; }
  reply-otp-input { --reply-size: ${width > 600 ? 52 : 43}px; }
  reply-switch { --reply-size: ${width > 600 ? 112 : 96}px; font-size: ${width > 600 ? 28 : 24}px; }
  .words { padding: 60px 20px; color: #4b2f9e; font: 700 ${width > 600 ? 64 : 42}px/1.2 Gabarito, system-ui, sans-serif; text-decoration: none; white-space: nowrap; }
  form { height: ${width > 600 ? 86 : 77}px; } /* so the message does not move the field */
  .pointer { position: fixed; z-index: 9; left: 0; top: 0; pointer-events: none; }
  .pointer > svg { display: block; width: 24px; filter: drop-shadow(0 1px 2px rgb(0 0 0 / 0.3)); transform-origin: 3px 2px; }
  .pointer.down > svg { scale: 0.86; }
  .pointer span { display: none; position: absolute; left: 16px; top: 20px; padding: 4px 10px; border: 1px solid #cfc3f1; border-radius: 8px; background: #fff; font-size: 13px; white-space: nowrap; }
  .pointer.carry span { display: block; }
</style>
${hook ? `<h1>${take.hook}</h1>` : ''}
${take.html}
<div class="pointer"><svg viewBox="0 0 24 24"><path d="M4 2.5v16.2l4.3-3.9 2.8 6.3 3-1.3-2.8-6.2 5.9-.5z" fill="#1b1140" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg><span>holiday.jpg</span></div>
<script type="module" src="/dist/small-replies.min.js"></script>`;

/** Runs in the page: puts the pointer in its place, and moves every animation on by `ms`. */
function step({ ms, x, y }) {
  document.querySelector('.pointer').style.translate = `${x - 4}px ${y - 2}px`;
  document.body.getBoundingClientRect(); // starts the transitions
  const roots = [document, ...[...document.querySelectorAll('*')].map((one) => one.shadowRoot).filter(Boolean)];
  for (const one of new Set(roots.flatMap((from) => from.getAnimations()))) {
    if (one.at === undefined) { one.pause(); one.at = 0; }
    one.at += ms;
    if (one.at >= one.effect.getComputedTiming().endTime) one.finish(); else one.currentTime = one.at;
  }
}

const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);

/** One recording of a clip. Everything that takes time goes through `tick`, one frame at a time. */
class Take {
  frames = 0;
  constructor(page, format, folder) {
    Object.assign(this, { page, folder, still: format.still });
    this.home = { x: format.width * 0.72, y: format.height + 60 }; // out of the picture
    Object.assign(this, this.home);
  }
  async tick() {
    const i = this.frames++;
    await this.page.clock.runFor(Math.round((i + 1) * 1000 / FPS) - Math.round(i * 1000 / FPS));
    await this.page.evaluate(step, { ms: 1000 / FPS, x: this.x, y: this.y });
    if (!this.still) await this.page.screenshot({ path: join(this.folder, `${String(i).padStart(4, '0')}.png`) });
  }
  /** Lets what is moving arrive, before the first picture. */
  async settle() {
    await this.page.clock.runFor(1000);
    for (let i = 0; i < 3; i++) await this.page.evaluate(step, { ms: 1000, x: this.x, y: this.y });
  }
  async wait(ms) { for (let i = 0; i < Math.round(ms * FPS / 1000); i++) await this.tick(); }
  async until(done) {
    for (let i = 0; !await this.page.evaluate(done); i++) {
      if (i > FPS * 10) throw new Error('What the clip waits for does not happen');
      await this.tick();
    }
  }
  async mark(name) { await this.page.screenshot({ path: join(this.folder, `mark-${name}.png`) }); }
  async middle(selector) {
    const { x, y, width, height } = await this.page.locator(selector).first().boundingBox();
    return { x: x + width / 2, y: y + height / 2 };
  }
  async move(to, ms, each) {
    const from = { x: this.x, y: this.y };
    const end = typeof to === 'string' ? await this.middle(to) : to;
    const count = Math.round(ms * FPS / 1000);
    for (let i = 1; i <= count; i++) {
      const t = ease(i / count);
      this.x = from.x + (end.x - from.x) * t;
      this.y = from.y + (end.y - from.y) * t;
      if (!this.carries) await this.page.mouse.move(this.x, this.y); // nothing is hovered while a file is dragged
      await each?.(this);
      await this.tick();
    }
  }
  leave(ms) { return this.move(this.home, ms); }
  async down() { await this.page.mouse.down(); await this.look('down', true); }
  async up() { await this.page.mouse.up(); await this.look('down', false); }
  async click() { await this.down(); await this.wait(80); await this.up(); }
  carry(on) { this.carries = on; return this.look('carry', on); }
  look(name, on) { return this.page.evaluate(([one, is]) => document.querySelector('.pointer').classList.toggle(one, is), [name, on]); }
}

/** The most that any color of any pixel differs between two pictures, from 0 to 255. */
async function difference(one, other) {
  const { stdout } = await promisify(execFile)('ffmpeg', ['-loglevel', 'error', '-i', one, '-i', other,
    '-filter_complex', '[0]format=gbrp[a];[1]format=gbrp[b];[a][b]blend=all_mode=difference', '-f', 'rawvideo', '-'], { encoding: 'buffer', maxBuffer: 2 ** 26 });
  return stdout.reduce((most, value) => Math.max(most, value), 0);
}

async function record(browser, origin, id, name, folder) {
  const format = FORMATS[name];
  const page = await browser.newPage({ viewport: { width: format.width, height: format.height }, deviceScaleFactor: format.scale });
  try {
    await page.clock.install();
    await page.route(`${origin}/clip`, (route) => route.fulfill({ contentType: 'text/html', body: html(TAKES[id], format) }));
    await page.goto(`${origin}/clip`);
    await page.evaluate(() => document.fonts.ready.then(() => {}));
    await page.clock.pauseAt(Date.now() + 60_000);
    const take = new Take(page, format, folder);
    await TAKES[id].play(take);
    if (format.still) return;
    const [first, last] = [0, take.frames - 1].map((i) => join(folder, `${String(i).padStart(4, '0')}.png`));
    if (await difference(first, last) <= 2) return; // of 255, because browsers round the edges of text now and then
    await copyFile(first, join(OUT, id, `${name}-first.png`));
    await copyFile(last, join(OUT, id, `${name}-last.png`));
    throw new Error(`${id} ${name} does not end on the picture it starts with. Compare the two in share/clips/${id}/`);
  } finally {
    await page.close();
  }
}

/* The files. */

const ffmpeg = (...args) => promisify(execFile)('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
// Without this, players guess the colors, and the background shifts.
const filter = (size = 'iw:ih') => `scale=${size}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p,setparams=range=tv:colorspace=bt709:color_primaries=bt709:color_trc=bt709`;

async function encode(name, folder, out) {
  const frames = ['-framerate', String(FPS), '-i', join(folder, '%04d.png')];
  const mp4 = (file, size) => ffmpeg(...frames, '-vf', filter(size), '-c:v', 'libx264', '-crf', '16', '-preset', 'slow', '-movflags', '+faststart', '-an', file);
  const gif = (file, size) => ffmpeg(...frames, '-filter_complex', // 25 a second, because a GIF counts in hundredths
    `fps=25,scale=${size}:flags=lanczos,split[a][b];[a]palettegen=max_colors=128[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, '-loop', '0', file);
  if (name === '9x16') { // a reel plays the loop three times
    await mp4(join(folder, 'once.mp4'));
    await ffmpeg('-stream_loop', '2', '-i', join(folder, 'once.mp4'), '-c', 'copy', '-movflags', '+faststart', join(out, '9x16.mp4'));
    return;
  }
  await mp4(join(out, `${name}.mp4`));
  if (name === '16x9') await mp4(join(out, '16x9-1280.mp4'), '1280:720'); // the widest video Behance takes
  if (name === '4x3') {
    await gif(join(out, '4x3.gif'), '800:600');
    await gif(join(out, '4x3-large.gif'), '1600:1200');
    await ffmpeg(...frames, '-vf', filter(), '-c:v', 'libvpx-vp9', '-crf', '24', '-b:v', '0', '-an', join(out, '4x3.webm'));
  }
}

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
const image = async (folder, state) => `data:image/png;base64,${(await readFile(join(folder, `mark-${state}.png`))).toString('base64')}`;

/** Takes a picture of a page with words and the kept pictures. */
async function still(browser, { width, height, scale }, style, body, file) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
  try {
    await page.setContent(`<!doctype html><html lang="en"><meta charset="utf-8">${FONTS}<style>${BASE}${style}</style>${body}`);
    await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((one) => one.decode())]).then(() => {}));
    const over = await page.evaluate(() => [...document.querySelectorAll('h1, p, pre')].some((one) => { const { right, bottom } = one.getBoundingClientRect(); return right > innerWidth || bottom > innerHeight || one.scrollWidth > one.clientWidth + 1; }));
    if (over) throw new Error(`The words do not fit in ${file}`);
    await page.screenshot({ path: file, ...(file.endsWith('.jpg') && { type: 'jpeg', quality: 92 }) });
  } finally {
    await page.close();
  }
}

async function states(browser, { states: names }, folder, out) {
  const cells = await Promise.all(names.map(async (name, i) => `<figure><img src="${await image(folder, i + 1)}"><figcaption>${name}</figcaption></figure>`));
  await still(browser, { width: 1400, height: 1050, scale: 2 }, `
    body { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; }
    figure { position: relative; margin: 0; overflow: hidden; }
    img { display: block; width: 100%; }
    figcaption { position: absolute; inset: auto 0 26px; color: #4b2f9e; text-align: center; font: 700 30px/1 Gabarito, system-ui, sans-serif; }`, cells.join(''), join(out, 'states.png'));
}

async function slides(browser, take, folder, out) {
  const picture = async (state) => `<img src="${await image(folder, state)}">`;
  const small = await Promise.all(take.states.map(async (name, i) => `<figure>${await picture(i + 1)}<figcaption>${name}</figcaption></figure>`));
  const all = [
    `<h1>${take.hook}</h1>${await picture('cover')}`,
    `<h1>${take.problem.join('<br>')}</h1>${await picture('1')}`,
    `<h1>Every step has an answer.</h1><div class="states">${small.join('')}</div>`,
    `<h1>${take.detail.title}</h1>${await picture(take.detail.state)}<p>${take.detail.text}</p>`,
    `<h1>One tag. Any framework.</h1><pre>${escape(take.code)}</pre><p>Plain HTML, React, Vue and Svelte.</p>`,
    `<h1>${take.name}, from Small Replies</h1><p class="end">Free and open source.<br><strong>Link in bio</strong></p><p class="url">${DOCS}</p>`,
  ];
  await Promise.all(all.map((body, i) => still(browser, { width: 360, height: 450, scale: 3 }, `
    body { position: relative; padding: 36px 30px; }
    h1 { position: relative; z-index: 1; font-size: 36px; }
    body > img { position: absolute; left: 0; bottom: ${i === 3 ? 42 : -25}px; width: 360px; height: 330px; object-fit: cover; }
    .states { position: absolute; inset: 128px 14px 24px; display: grid; grid-template-columns: 1fr 1fr; gap: 6px; }
    figure { margin: 0; overflow: hidden; text-align: center; }
    figure img { display: block; width: 124%; height: 124px; margin-left: -12%; object-fit: cover; }
    figcaption { color: #4b2f9e; font: 700 15px/1.2 Gabarito, system-ui, sans-serif; }
    p { position: absolute; z-index: 1; left: 30px; right: 30px; bottom: 36px; margin: 0; font-size: 18px; line-height: 1.4; }
    pre { position: absolute; left: 30px; right: 30px; top: 138px; margin: 0; padding: 18px 16px; border-radius: 16px; background: #341f75; color: #f6ecdf; font: 500 13px/1.6 'Atkinson Hyperlegible Mono', ui-monospace, monospace; }
    .end { bottom: 150px; font-size: 22px; }
    .url { font-size: 15px; }`, body, join(out, `slide-${i + 1}.jpg`))));
}

/* Runs it. */

const asked = process.argv.slice(2);
const wanted = Object.keys(TAKES).filter((id) => !asked.length || asked.some((one) => id === one || id.startsWith(`${one}-`)));
const unknown = asked.filter((one) => !Object.keys(TAKES).some((id) => id === one || id.startsWith(`${one}-`)));
if (unknown.length) throw new Error(`There is no clip called ${unknown.join(' or ')}. There are: ${Object.keys(TAKES).join(', ')}`);
await promisify(execFile)('ffmpeg', ['-version']).catch(() => { throw new Error('Creating clips needs ffmpeg. On a Mac: brew install ffmpeg'); });

const temporary = await mkdtemp(join(tmpdir(), 'small-replies-clips-'));
const server = await serve();
const browser = await chromium.launch(chrome);
try {
  const jobs = wanted.flatMap((id) => Object.keys(FORMATS).map((name) => ({ id, name, folder: join(temporary, id, name) })));
  for (const id of wanted) {
    await rm(join(OUT, id), { recursive: true, force: true });
    await mkdir(join(OUT, id), { recursive: true });
  }
  const queue = [...jobs];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { id, name, folder } = job;
      await mkdir(folder, { recursive: true });
      await record(browser, server.origin, id, name, folder);
      if (!FORMATS[name].still) await encode(name, folder, join(OUT, id));
      for (const file of await readdir(folder)) if (!file.startsWith('mark-')) await rm(join(folder, file)); // or they fill the disk
      console.log(`${id} ${name}`);
    }
  }));
  for (const id of wanted) {
    const out = join(OUT, id);
    await copyFile(join(temporary, id, 'cover/mark-cover.png'), join(out, 'cover.png'));
    if (TAKES[id].states) {
      await states(browser, TAKES[id], join(temporary, id, '4x3'), out);
      await slides(browser, TAKES[id], join(temporary, id, '4x5'), out);
    }
    const sizes = await Promise.all((await readdir(out)).map(async (file) => `${file} ${((await stat(join(out, file))).size / 1e6).toFixed(2)} MB`));
    console.log(`\nshare/clips/${id}/\n  ${sizes.join('\n  ')}`);
  }
} finally {
  await browser.close();
  server.close();
  await rm(temporary, { recursive: true, force: true });
}
