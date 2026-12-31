// Compiles the React components to dist/react.js, so apps do not have to compile JSX.
// The plain JavaScript stays outside the bundle and is shared with index.js. That
// matters: shared/setup.js remembers which elements are already set up.
import { build } from 'esbuild';
import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { relative, resolve } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const outdir = resolve(root, 'dist');

const sharePlainFiles = {
  name: 'share-plain-files',
  setup({ onResolve }) {
    onResolve({ filter: /^\..*\.js$/ }, ({ path, resolveDir }) => {
      const file = resolve(resolveDir, path);
      const fromRoot = relative(root, file).replaceAll('\\', '/');
      if (!/^(interactions|shared)\//.test(fromRoot)) return undefined;
      return { path: `../${fromRoot}`, external: true };
    });
  },
};

await rm(outdir, { recursive: true, force: true });
await build({
  entryPoints: [resolve(root, 'react/index.js')],
  outfile: resolve(outdir, 'react.js'),
  bundle: true,
  format: 'esm',
  jsx: 'automatic',
  target: 'es2022',
  external: ['react', 'react-dom'],
  banner: { js: "'use client';" },
  plugins: [sharePlainFiles],
  logLevel: 'warning',
});
