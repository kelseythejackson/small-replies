// Compiles src/ to dist/: the components for apps, with Lit outside, and one file with Lit inside for CDNs. Then makes the docs.
import { spawnSync } from 'node:child_process';
import { readFile, rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const { version } = JSON.parse(await readFile(at('package.json'), 'utf8'));
const shared = {
  bundle: true, format: 'esm', target: 'es2022',
  tsconfig: at('src/tsconfig.json'), logLevel: 'warning',
};

await rm(at('dist'), { recursive: true, force: true });
const entryPoints = ['index', 'complete-button', 'dropzone', 'otp-input', 'reorder-list', 'switch', 'tab-group', 'text-swap'].map((name) => at(`src/${name}.ts`));
await build({ ...shared, entryPoints, outdir: at('dist'), splitting: true, chunkNames: 'shared-[hash]', external: ['lit', 'lit/*'] });
await build({ ...shared, entryPoints: [at('src/index.ts')], outfile: at('dist/small-replies.min.js'), minify: true, banner: { js: `/*! small-replies ${version} | MIT */` } });

const { status } = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', 'src'], { cwd: at('.'), stdio: 'inherit' });
if (status !== 0) throw new Error('src/ has type errors');

await import('./build-manifest.mjs');
await import('./build-docs.mjs');
