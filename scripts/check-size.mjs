// Checks the size of what people load, minified and gzipped. Run `npm run build` first.
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const alone = async (name) => (await build({
  entryPoints: [at(`dist/${name}.js`)], bundle: true, minify: true, write: false, format: 'esm', external: ['lit', 'lit/*'],
})).outputFiles[0].contents;
for (const [name, contents, limit] of [
  ['the button, without Lit', await alone('complete-button'), 3700],
  ['the OTP input, without Lit', await alone('otp-input'), 3600],
  ['the drop zone, without Lit', await alone('dropzone'), 4700],
  ['the reorder list, without Lit', await alone('reorder-list'), 4500],
  ['the switch, without Lit', await alone('switch'), 1900],
  ['the tabs, without Lit', await alone('tab-group'), 3000],
  ['the text swap, without Lit', await alone('text-swap'), 2200],
  ['small-replies.min.js, with Lit', await readFile(at('dist/small-replies.min.js')), 22900],
]) {
  const size = gzipSync(contents).length;
  const ok = size <= limit;
  console[ok ? 'log' : 'error'](`${ok ? 'ok' : 'FAIL'}: ${name} is ${size} bytes gzipped, limit ${limit}`);
  if (!ok) process.exitCode = 1;
}
