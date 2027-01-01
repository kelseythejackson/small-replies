// Serves the landing page and the docs, where the button's page gets a button to create a GIF. The browser keeps no copies, so a reload always shows the last build.
import { connect } from 'node:net';
import { serve } from './browsers.mjs';
import { createGif } from './create-gif.mjs';

/** Two servers can share a port, one on each kind of localhost address, and browsers differ in which they open. So ask both. */
const inUse = async (port) => (await Promise.all(['127.0.0.1', '::1'].map((host) => new Promise((resolve) => {
  const socket = connect({ port, host });
  const answer = (used) => { socket.destroy(); resolve(used); };
  socket.once('connect', () => answer(true)).once('error', () => answer(false));
})))).includes(true);

let port = 5199;
while (await inUse(port)) port += 1;
const { origin } = await serve(undefined, port, {
  addToPages: { '/docs/complete-button/index.html': '<script type="module" src="/scripts/gif-button.js"></script>' },
  actions: { '/create-gif': async (asked) => ({ type: 'image/gif', body: await createGif(asked.get('appearance') ?? 'circle') }) },
});
if (port !== 5199) console.log('Port 5199 is in use, maybe by an older demo, so this one has another address.');
console.log(`Open ${origin}/ for the landing page, or ${origin}/docs/ for the docs.`);
