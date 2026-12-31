// Checks that importing one React component does not pull in the others. If this fails after
// you add a component, put /* @__PURE__ */ before its forwardRef() or createContext() call:
// without it, bundlers keep the component in every app, used or not.
// Also checks the two bundled files for CDNs. Run `npm run build` first.
import { build } from 'esbuild';
import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { fileURLToPath } from 'node:url';

// Bytes, minified and gzipped, without React. Button is small, so anything extra shows.
const limits = { Button: 800, Toggle: 3000 };

for (const [name, limit] of Object.entries(limits)) {
  const { outputFiles } = await build({
    stdin: { contents: `export { ${name} } from './dist/react.js';`, resolveDir: fileURLToPath(new URL('../', import.meta.url)) },
    bundle: true, minify: true, write: false, format: 'esm', external: ['react', 'react-dom'], logLevel: 'warning',
  });
  const size = gzipSync(outputFiles[0].contents).length;
  const ok = size <= limit;
  console[ok ? 'log' : 'error'](`${ok ? 'ok' : 'FAIL'}: ${name} alone is ${size} bytes gzipped, limit ${limit}`);
  if (!ok) process.exitCode = 1;
}

// Everything in one file. These grow with each interaction, so raise a limit when you add one.
const bundled = { 'small-replies.min.css': 8000, 'small-replies.min.js': 21000 };

for (const [file, limit] of Object.entries(bundled)) {
  const size = gzipSync(await readFile(new URL(`../dist/${file}`, import.meta.url))).length;
  const ok = size <= limit;
  console[ok ? 'log' : 'error'](`${ok ? 'ok' : 'FAIL'}: ${file} is ${size} bytes gzipped, limit ${limit}`);
  if (!ok) process.exitCode = 1;
}
