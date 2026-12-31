// Writes what is made from the source of the web components:
// - dist/custom-elements.json, the manifest that editors and tools read
// - dist/elements/react-jsx.d.ts and svelte.d.ts, the types for using them there
// It stops when something public has no type, so nothing is left out quietly.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { create, ts } from '@custom-elements-manifest/analyzer';
import { litPlugin } from '@custom-elements-manifest/analyzer/src/features/framework-plugins/lit/lit.js';

const root = new URL('../', import.meta.url);
/** Elements that people import together with their parent. */
const within = { 'menu-item': 'menu-button' };

/** Reads the tags from the calls of define(), which the analyzer does not know. */
function tagsPlugin() {
  const tags = new Map();
  return {
    name: 'tags',
    analyzePhase({ node }) {
      if (!ts.isCallExpression(node) || node.expression.getText() !== 'define') return;
      const [tag, element] = node.arguments;
      tags.set(element.getText(), tag.text);
    },
    packageLinkPhase({ customElementsManifest: { modules } }) {
      for (const declaration of modules.flatMap((module) => module.declarations ?? [])) {
        if (tags.has(declaration.name)) declaration.tagName = tags.get(declaration.name);
      }
    },
  };
}

const files = (await readdir(new URL('elements/', root))).filter((name) => name.endsWith('.ts') && !name.endsWith('.d.ts')).sort();
const { modules } = create({
  modules: await Promise.all(files.map(async (name) => (
    ts.createSourceFile(`elements/${name}`, await readFile(new URL(`elements/${name}`, root), 'utf8'), ts.ScriptTarget.ES2022, true)
  ))),
  plugins: [...litPlugin(), tagsPlugin()],
  context: { dev: false },
});

/** Only what people can use: no private members, and none that only the browser calls. */
const isPublic = ({ name, privacy, static: isStatic }) => !privacy && !isStatic && !name.endsWith('Callback');

function describe({ name, tagName, description, members = [], attributes = [], events = [], slots, cssParts, cssProperties }) {
  const missing = (what) => { throw new Error(`<${tagName}>: ${what} needs a type in elements/`); };
  const own = members.filter(isPublic).map(({ inheritedFrom, privacy, ...member }) => member);
  own.forEach((member) => { if (member.kind === 'field' && !member.type) missing(member.name); });
  events.forEach((event) => { if (!event.type || event.type.text === 'CustomEvent') missing(`the event ${event.name}`); });
  return {
    kind: 'class', customElement: true, name, tagName,
    ...(description && { description }),
    superclass: { name: 'LitElement', package: 'lit' },
    members: own, attributes: attributes.map(({ inheritedFrom, ...attribute }) => attribute), events, slots, cssParts, cssProperties,
  };
}

const paths = new Map(); // the file people import -> its elements
for (const { path, declarations = [] } of modules) {
  const id = path.match(/([\w-]+)\.ts$/)[1];
  const file = `dist/elements/${within[id] ?? id}.js`;
  const elements = declarations.filter((declaration) => declaration.tagName).map(describe);
  if (elements.length) paths.set(file, [...(paths.get(file) ?? []), ...elements]);
}
const manifest = {
  schemaVersion: '1.0.0',
  modules: [...paths].map(([path, declarations]) => ({
    kind: 'javascript-module', path, declarations,
    exports: declarations.flatMap(({ name, tagName }) => [
      { kind: 'js', name, declaration: { name, module: path } },
      { kind: 'custom-element-definition', name: tagName, declaration: { name, module: path } },
    ]),
  })),
};
await writeFile(new URL('dist/custom-elements.json', root), `${JSON.stringify(manifest, null, 2)}\n`);

/* ---- Types ---- */

const elements = [...paths.values()].flat().sort((a, b) => (a.tagName < b.tagName ? -1 : 1));
const comment = (text, indent) => (text ? `${indent}/** ${text.replace(/\s+/g, ' ').replaceAll('*/', '* /')} */\n` : '');

/** The properties, attributes with a name of their own, and events of one element, as an interface body. */
function props({ name, members, attributes, events }) {
  const fields = members.filter((member) => member.kind === 'field' && !member.readonly);
  return [
    ...fields.map((field) => `${comment(field.description, '    ')}    ${field.name}?: ${name}['${field.name}'] | undefined;`),
    ...attributes.filter((one) => one.name !== one.fieldName)
      .map((one) => `${comment(one.description, '    ')}    '${one.name}'?: Attribute<${name}['${one.fieldName}']>;`),
    // The framework has the types of native events, such as change.
    ...events.filter((event) => event.name.startsWith('reply-'))
      .map((event) => `${comment(event.description, '    ')}    'on${event.name}'?: Listener<${event.type.text}, ${name}>;`),
  ].join('\n');
}
const imports = [...new Set(elements.flatMap(({ name, events }) => [
  name, ...events.filter((event) => event.name.startsWith('reply-')).map((event) => event.type.text),
]))].sort();
const shared = `import type {
  ${imports.join(',\n  ')},
} from './index.js';

type Listener<E extends Event, T extends Element> = ((event: E & { readonly currentTarget: T }) => void) | undefined;
`;
const list = (wrap, indent) => elements.map((element) => (
  `${comment(element.description, indent)}${indent}'${element.tagName}': ${wrap}<${element.name}, Props['${element.tagName}']>;`
)).join('\n');
const table = `interface Props {\n${elements.map((element) => `  '${element.tagName}': {\n${props(element)}\n  };`.replace('{\n\n  }', '{}')).join('\n')}\n}\n`;

await writeFile(new URL('dist/elements/react-jsx.d.ts', root), `// Made by scripts/build-manifest.mjs. Types for the web components in JSX, for React 19:
//   import type {} from 'small-replies/elements/react-jsx';
import type { DetailedHTMLProps, HTMLAttributes } from 'react';
${shared}/** React leaves out an attribute that is false, so turning one off takes the text. */
type Attribute<T> = (T extends boolean ? true | 'false' : T) | undefined;
type Tag<T extends HTMLElement, P> = Omit<DetailedHTMLProps<HTMLAttributes<T>, T>, keyof P> & P;

${table}
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
${list('Tag', '      ')}
    }
  }
}
`);
await writeFile(new URL('dist/elements/svelte.d.ts', root), `// Made by scripts/build-manifest.mjs. Types for the web components in Svelte 5, for src/app.d.ts:
//   import 'small-replies/elements/svelte';
import type { HTMLAttributes } from 'svelte/elements';
${shared}type Attribute<T> = T | undefined;
type Tag<T extends HTMLElement, P> = Omit<HTMLAttributes<T>, keyof P> & P;

${table}
declare module 'svelte/elements' {
  export interface SvelteHTMLElements {
${list('Tag', '    ')}
  }
}
`);
