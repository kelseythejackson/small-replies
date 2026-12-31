// Bundles the React tests twice, with React 19 and 18. They test dist/react.js, the file people install.
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';
import './build.mjs';

const at = (path) => fileURLToPath(new URL(path, import.meta.url));
const old = at('../test/react-18/node_modules/');

const bundle = (outfile, alias) => build({
  entryPoints: [at('../test/react.jsx')], outfile: at(`../test/${outfile}`), alias,
  bundle: true, format: 'esm', jsx: 'automatic', logLevel: 'warning',
});

await bundle('react.bundle.js', {});
await bundle('react-18.bundle.js', { react: `${old}react`, 'react-dom': `${old}react-dom` });
