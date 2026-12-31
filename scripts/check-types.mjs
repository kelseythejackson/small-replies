// Checks the types, and that they still match the code: every export of the two entry
// points, and every option, prop and method that catalog.js documents.
import { readFile, writeFile } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
import { catalog } from '../catalog.js';

const root = new URL('../', import.meta.url);
const exportsOf = async (path) => {
  const source = await readFile(new URL(path, root), 'utf8');
  return [...source.matchAll(/^export \{([^}]+)\}/gm)].flatMap(([, names]) => names.split(',').map((name) => name.trim()))
    .concat([...source.matchAll(/^export function (\w+)/gm)].map(([, name]) => name));
};
const plain = await exportsOf('index.js');
const react = await exportsOf('react/index.js');

const lines = [
  '// Written by scripts/check-types.mjs. An error here means types/ and the code disagree.',
  "import type * as Plain from 'small-replies';",
  "import type * as React from 'small-replies/react';",
  '',
  'type Has<T, Name extends keyof T> = Name;',
  'type Options<F extends (...args: any[]) => unknown> = NonNullable<Parameters<F>[F extends typeof Plain.createToaster ? 0 : 1]>;',
  'type PropsOf<C> = C extends React.ForwardRefExoticComponent<infer P> ? P : C extends (props: infer P) => unknown ? P : never;',
  `export const plain: Record<keyof typeof Plain, true> = { ${plain.map((name) => `${name}: true`).join(', ')} };`,
  `export const react: Record<keyof typeof React, true> = { ${react.map((name) => `${name}: true`).join(', ')} };`,
  '',
];
const names = (rows = []) => rows.map(([name]) => name);
const union = (list) => list.map((name) => `'${name}'`).join(' | ');
for (const c of catalog) {
  if (c.uses) continue; // a recipe has no names of its own
  const key = c.id.replace(/\W/g, '_');
  const add = (what, type, list) => { if (list.length) lines.push(`export type ${key}_${what} = Has<${type}, ${union(list)}>;`); };
  if (c.create) {
    add('options', `Options<typeof Plain.${c.create}>`, names(c.options));
    add('returns', `ReturnType<typeof Plain.${c.create}>`, ['destroy', ...names(c.returns).map((name) => name.match(/^\w+/)[0])]);
  }
  // A toaster's container cannot be set from React.
  const props = [...names(c.options), ...names(c.props)].filter((name) => name !== 'container');
  const component = c.react.replace('.jsx', '');
  if (component.startsWith('use')) continue;
  const owner = component === 'Toast' ? 'ToastProvider' : component;
  const own = names(c.props?.filter(([, , , text]) => text.startsWith('On `Field`')));
  add('props', `PropsOf<typeof React.${owner}>`, props.filter((name) => !own.includes(name)));
  add('field_props', 'PropsOf<typeof React.Field>', own);
}
lines[2] += "\nimport type { ForwardRefExoticComponent } from 'react';";
await writeFile(new URL('test/names.generated.ts', root), `${lines.join('\n').replace('React.ForwardRefExoticComponent', 'ForwardRefExoticComponent')}\n`);

const { status } = spawnSync(process.execPath, ['node_modules/typescript/bin/tsc', '-p', '.'], { cwd: root, stdio: 'inherit' });
if (status === 0) console.log('Types match the code');
process.exitCode = status ?? 1;
