// Checks that importing one React component does not pull in the others. If this fails after
// you add a component, put /* @__PURE__ */ before its forwardRef() or createContext() call:
// without it, bundlers keep the component in every app, used or not. Run `npm run build` first.
import { build } from 'esbuild';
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
