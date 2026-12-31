// Bundles the tests of the web components, and the React tests twice, with React 19 and 18. They test the files in dist/ that people install.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import './build.mjs';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const old = at('../test/react-18/node_modules/');

const bundle = (outfile, alias) => build({
  entryPoints: [at('../test/react.jsx')], outfile: at(`../test/${outfile}`), alias,
  bundle: true, format: 'esm', jsx: 'automatic', logLevel: 'warning',
});

await build({
  entryPoints: [at('../test/elements.js')], outfile: at('../test/elements.bundle.js'),
  bundle: true, format: 'esm', logLevel: 'warning',
});
await bundle('react.bundle.js', {});
await bundle('react-18.bundle.js', { react: `${old}react`, 'react-dom': `${old}react-dom` });
