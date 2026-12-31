// Checks that importing one React component does not pull in the others. If this fails after
// you add a component, put /* @__PURE__ */ before its forwardRef() or createContext() call:
// without it, bundlers keep the component in every app, used or not.
// Also checks the web components and the bundled files for CDNs. Run `npm run build` first.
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

// Web components, without Lit. Importing one has to register it, and leave the others out.
const elements = {
  accordion: 3700, 'animated-number': 2800, button: 3200, 'copy-button': 4300, dialog: 4100, 'like-button': 4200,
  'loading-button': 4900, 'menu-button': 5600, 'notification-badge': 3100, 'progress-bar': 3000, 'segmented-control': 4100, tabs: 4000, tooltip: 2700,
};

// Elements that come with their parent.
const children = {
  accordion: ['accordion-item'], 'menu-button': ['menu-item'], 'segmented-control': ['segment'], tabs: ['tab', 'tab-panel'],
};

for (const [name, limit] of Object.entries(elements)) {
  const { outputFiles } = await build({
    stdin: { contents: `import 'small-replies/elements/${name}.js';`, resolveDir: fileURLToPath(new URL('../', import.meta.url)) },
    bundle: true, minify: true, write: false, format: 'esm', external: ['lit', 'lit/*'], logLevel: 'warning',
  });
  const [{ text, contents }] = outputFiles;
  const size = gzipSync(contents).length;
  const tags = [...text.matchAll(/\("(reply-[\w-]+)",[\w$]/g)].map(([, tag]) => tag).join(', '); // the calls of define()
  const ok = size <= limit && tags === [...(children[name] ?? []), name].map((one) => `reply-${one}`).join(', ');
  console[ok ? 'log' : 'error'](`${ok ? 'ok' : 'FAIL'}: the ${name} element alone is ${size} bytes gzipped, limit ${limit}, and registers ${tags || 'nothing'}`);
  if (!ok) process.exitCode = 1;
}

// Everything in one file. These grow with each interaction, so raise a limit when you add one.
const bundled = { 'small-replies.min.css': 8000, 'small-replies.min.js': 21000, 'small-replies-elements.min.js': 26500 };

for (const [file, limit] of Object.entries(bundled)) {
  const size = gzipSync(await readFile(new URL(`../dist/${file}`, import.meta.url))).length;
  const ok = size <= limit;
  console[ok ? 'log' : 'error'](`${ok ? 'ok' : 'FAIL'}: ${file} is ${size} bytes gzipped, limit ${limit}`);
  if (!ok) process.exitCode = 1;
}
