// What the scripts that open pages in a browser share.
import { createServer } from 'node:http';
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

export const root = fileURLToPath(new URL('../', import.meta.url));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml' };

/** Serves a folder. The files in test/ always come from this checkout, also when the folder is another version. */
export async function serve(folder = root, port = 0, { addToPages = {}, actions = {} } = {}) {
  const server = createServer(async ({ url, method, headers }, response) => {
    const { pathname, searchParams } = new URL(url, 'http://localhost');
    let path = decodeURIComponent(pathname);
    if (method === 'POST') {
      // Only from its own pages, or any site you visit could start one.
      const allowed = headers.origin === `http://${headers.host}` && Object.hasOwn(actions, path);
      if (!allowed) return response.writeHead(404).end();
      try {
        const { type, body } = await actions[path](searchParams);
        return response.writeHead(200, { 'content-type': type }).end(body);
      } catch (error) {
        console.error(error);
        return response.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' }).end(error.message);
      }
    }
    if (path.endsWith('/')) path += 'index.html';
    const from = path.startsWith('/test/') ? root : folder;
    const file = normalize(join(from, path));
    try {
      if (!file.startsWith(from) || file.includes(`${sep}node_modules${sep}`)) throw new Error('Not served');
      let body = await readFile(file);
      if (Object.hasOwn(addToPages, path)) body = String(body).replace('</body>', () => `${addToPages[path]}\n</body>`);
      response.writeHead(200, { 'content-type': `${types[extname(file)] ?? 'application/octet-stream'}; charset=utf-8`, 'cache-control': 'no-store' }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve, reject) => { server.on('error', reject); server.listen(port, 'localhost', resolve); });
  return { origin: `http://localhost:${server.address().port}`, close: () => server.close() };
}

// On a Mac, Chrome sometimes freezes as it starts, in a macOS call about App Nap. Playwright's Chromium does not.
export const mac = process.platform === 'darwin';
export const ownChromium = mac && existsSync(chromium.executablePath());
export const chrome = process.env.CHROME ? { executablePath: process.env.CHROME } : ownChromium ? {} : { channel: 'chrome' };
