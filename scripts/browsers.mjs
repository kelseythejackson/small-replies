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
export async function serve(folder = root) {
  const server = createServer(async ({ url }, response) => {
    let path = decodeURIComponent(new URL(url, 'http://localhost').pathname);
    if (path.endsWith('/')) path += 'index.html';
    const from = path.startsWith('/test/') ? root : folder;
    const file = normalize(join(from, path));
    try {
      if (!file.startsWith(from) || file.includes(`${sep}node_modules${sep}`)) throw new Error('Not served');
      const body = await readFile(file);
      response.writeHead(200, { 'content-type': `${types[extname(file)] ?? 'application/octet-stream'}; charset=utf-8` }).end(body);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { origin: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

// On a Mac, Chrome sometimes freezes as it starts, in a macOS call about App Nap. Playwright's Chromium does not.
export const mac = process.platform === 'darwin';
export const ownChromium = mac && existsSync(chromium.executablePath());
export const chrome = process.env.CHROME ? { executablePath: process.env.CHROME } : ownChromium ? {} : { channel: 'chrome' };
