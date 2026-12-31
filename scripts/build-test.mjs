// Renders the web components as a server would, into test/server.html.
// Bundles the tests of the web components, and the React tests twice, with React 19 and 18. They test the files in dist/ that people install.
import { writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import { fileURLToPath } from 'node:url';
import './build.mjs';
import { markup } from '../test/server-markup.js';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const old = at('../test/react-18/node_modules/');

const bundle = (outfile, alias) => build({
  entryPoints: [at('../test/react.jsx')], outfile: at(`../test/${outfile}`), alias,
  bundle: true, format: 'esm', jsx: 'automatic', logLevel: 'warning',
});

await Promise.all(['elements', 'server'].map((name) => build({
  entryPoints: [at(`../test/${name}.js`)], outfile: at(`../test/${name}.bundle.js`),
  bundle: true, format: 'esm', logLevel: 'warning',
})));
await bundle('react.bundle.js', {});
await bundle('react-18.bundle.js', { react: `${old}react`, 'react-dom': `${old}react-dom` });

await import('small-replies/elements'); // not at the top, as build.mjs has to make it first
await writeFile(at('../test/server.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8"><title>Small Replies server rendering tests</title><link rel="icon" href="data:,">
  <link rel="stylesheet" href="../index.css">
</head>
<body>
  <h1>Web components from a server</h1>
  <p id="summary">Running…</p>
  <div id="server">${await collectResult(render(markup))}</div>
  <template id="markup">${markup.strings[0]}</template>
  <div id="fixture"></div>
  <ol id="results"></ol>
  <script type="module" src="server.bundle.js"></script>
</body>
</html>
`);
