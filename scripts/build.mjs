// Compiles the React components to dist/react.js, so apps do not have to compile JSX.
// The plain JavaScript stays outside the bundle and is shared with index.js. That
// matters: shared/setup.js remembers which elements are already set up.
// It also compiles the web components to dist/elements/, one file each, with their types.
// And it puts all the CSS in one file and all the plain JavaScript in another, for pages that load them from a CDN.
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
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

const { version } = JSON.parse(await readFile(resolve(root, 'package.json'), 'utf8'));
const banner = `/*! small-replies ${version} | MIT */`;
await build({
  entryPoints: { 'small-replies.min': resolve(root, 'index.js') },
  outdir, bundle: true, format: 'esm', target: 'es2022', banner: { js: banner },
  minify: true, keepNames: true, // error messages say which create function failed
  logLevel: 'warning',
});
await build({
  entryPoints: { 'small-replies.min': resolve(root, 'index.css') },
  outdir, bundle: true, banner: { css: banner },
  minifyWhitespace: true, // and nothing else, so a token of 150ms does not become .15s
  logLevel: 'warning',
});

// The web components hold their CSS as text. Lit and the plain JavaScript stay outside, for the same
// reason as above. A new element needs a line here and in elements/index.ts.
const elements = {
  bundle: true, format: 'esm', target: 'es2022', loader: { '.css': 'text' },
  tsconfig: resolve(root, 'elements/tsconfig.json'), logLevel: 'warning',
};
await build({
  ...elements,
  entryPoints: [
    'index', 'accordion', 'animated-number', 'button', 'copy-button', 'dialog', 'like-button', 'loading-button', 'menu-button',
    'notification-badge', 'progress-bar', 'segmented-control', 'tabs', 'tooltip',
  ].map((name) => resolve(root, `elements/${name}.ts`)),
  outdir: resolve(outdir, 'elements'), splitting: true, chunkNames: 'chunk-[hash]',
  external: ['lit', 'lit/*', 'small-replies', 'small-replies/*'],
});
await build({
  ...elements,
  entryPoints: { 'small-replies-elements.min': resolve(root, 'elements/cdn.ts') },
  outdir, minify: true, banner: { js: banner }, // for CDNs, with Lit and the styles inside
});

// Types for importing one file, such as small-replies/interactions/toast/toast.js.
for (const { id, create } of catalog) {
  if (!create) continue;
  const file = resolve(outdir, `interactions/${id}/${id}.d.ts`);
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `export { ${create} } from '../../../types/index.js';\nexport type * from '../../../types/index.js';\n`);
}

// Types of the web components. Last, because they use the ones above.
const { status } = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'elements'], { cwd: root, stdio: 'inherit' });
if (status !== 0) throw new Error('The web components have type errors');

await import('./build-manifest.mjs');
