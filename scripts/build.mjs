// Compiles the React components to dist/react.js, so apps do not have to compile JSX.
// The plain JavaScript stays outside the bundle and is shared with index.js. That
// matters: shared/setup.js remembers which elements are already set up.
import { build } from 'esbuild';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, relative, resolve } from 'node:path';
import { catalog } from '../catalog.js';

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

// Types for importing one file, such as small-replies/interactions/toast/toast.js.
for (const { id, create } of catalog) {
  if (!create) continue;
  const file = resolve(outdir, `interactions/${id}/${id}.d.ts`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `export { ${create} } from '../../../types/index.js';\nexport type * from '../../../types/index.js';\n`);
}
