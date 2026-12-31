// Draws the share image and the icons in Chrome. Start `npm run demo` first.
// Needs Node 22, ffmpeg and Chrome; set CHROME if it is somewhere else.
import { spawn, execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const chrome = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const out = fileURLToPath(new URL('../landing/share/', import.meta.url));
const work = await mkdtemp(join(tmpdir(), 'reply-share-'));
const browser = spawn(chrome, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${join(work, 'profile')}`, '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });

try {
  const port = await new Promise((resolve, reject) => {
    browser.on('error', reject);
    browser.stderr.on('data', (d) => { const m = /ws:\/\/[^:]+:(\d+)/.exec(d); if (m) resolve(m[1]); });
  });
  const page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
  const socket = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve) => { socket.onopen = resolve; });
  const waiting = new Map();
  let id = 0;
  socket.onmessage = ({ data }) => { const m = JSON.parse(data); waiting.get(m.id)?.(m); waiting.delete(m.id); };
  const send = (method, params = {}) => new Promise((resolve) => { waiting.set(++id, resolve); socket.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => {
    const { result } = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description ?? expression);
    return result.result.value;
  };
  const shoot = async (file) => writeFile(file, Buffer.from((await send('Page.captureScreenshot', { format: 'png' })).result.data, 'base64'));
  const open = async (url, width, height, done) => {
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url });
    for (let i = 0; !(await run(done).catch(() => false)); i++) {
      if (i > 100) throw new Error(`${url} did not load. Is npm run demo running?`);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  };

  // Share image. The first frame is the finished picture, for apps that show only that one.
  await open('http://localhost:5199/scripts/share.html', 1200, 630, 'window.ready === true');
  const frames = join(work, 'frames');
  await mkdir(frames);
  const STEP = 70;
  const list = [];
  for (const half of [0, 1]) {
    for (let t = 0; t <= 1400; t += STEP) {
      await run(`seek(${half}, ${t})`);
      const file = join(frames, `${half}-${String(t).padStart(4, '0')}.png`);
      await shoot(file);
      list.push(`file '${file}'\nduration ${t === 0 ? 1.4 : STEP / 1000}`);
      if (half === 0 && t === 0) await writeFile(join(out, 'share.png'), await readFile(file));
    }
  }
  await writeFile(join(work, 'list.txt'), list.join('\n'));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(work, 'list.txt'), '-fps_mode', 'passthrough',
    '-filter_complex', '[0]split[a][b];[a]palettegen=max_colors=64:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', join(out, 'share.gif')]);

  // Icons for browsers without SVG icons, and for phone home screens.
  const svg = (await readFile(join(out, 'favicon.svg'), 'utf8')).replace(/<style>.*<\/style>/, '<style>rect{fill:#6547c7}circle{fill:#fdf9f6}</style>');
  const icon = async (size, scale, background, file) => {
    const html = `<body style="margin:0;display:grid;place-items:center;height:100vh;background:${background}"><div style="width:${scale * 100}%;line-height:0">${svg}</div>`;
    await open(`data:text/html,${encodeURIComponent(html)}`, size, size, 'document.querySelector("svg") !== null && innerWidth === ' + size);
    await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } });
    await shoot(join(out, file));
  };
  await icon(32, 1, 'transparent', 'favicon-32.png');
  await icon(180, 0.68, '#cfc3fb', 'apple-touch-icon.png');
  socket.close();
} finally {
  const closed = new Promise((resolve) => browser.once('exit', resolve));
  browser.kill();
  await closed;
  await rm(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
