// Writes a README next to each interaction, the same reference for the demo page, the generated lists in the root README,
// and the code of examples/ in the framework guides.
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { catalog, categories, examples, situations } from '../catalog.js';

const root = new URL('../', import.meta.url);

// The demo's search relies on these ids, and nothing else would notice a wrong one.
const placed = new Set(situations.flatMap((one) => one.interactions));
const known = new Set(catalog.map((c) => c.id));
const unknown = [...placed].filter((id) => !known.has(id));
const missing = [...known].filter((id) => !placed.has(id));
if (unknown.length) throw new Error(`Situations in catalog.js name interactions that do not exist: ${unknown.join(', ')}`);
if (missing.length) throw new Error(`Add these to a situation in catalog.js: ${missing.join(', ')}`);
const demo = 'https://kelseythejackson.github.io/small-replies/demo/';
const css = await readFile(new URL('tokens/tokens.css', root), 'utf8');
const ms = Object.fromEntries([...css.matchAll(/--reply-duration-(\w+): (\d+)ms/g)].map((m) => [m[1], Number(m[2])]));
const curve = Object.fromEntries([...css.matchAll(/--reply-ease-([\w-]+): (cubic-bezier\([^)]*\))/g)].map((m) => [m[1], m[2]]));

const time = (value) => {
  const [name, factor = 1] = value.split(' × ');
  return ms[name] ? `${ms[name] * factor}ms (\`${name}\`${factor > 1 ? ` × ${factor}` : ''})` : value;
};
const ease = (name) => (curve[name] ? `\`${name}\` ${curve[name]}` : name || '–');
const pathOf = (id) => `interactions/${id}/${id}`;
const block = (lang, code) => `\`\`\`${lang}\n${code}\n\`\`\``;

// Examples may borrow another interaction's classes, so list that CSS too.
const borrowed = { 'reply-button': 'button', 'reply-animated-list': 'animated-list', 'reply-toast__button': 'toast' };

// Everything a file imports from this library, followed all the way down.
async function importsOf(path, found = new Set()) {
  if (found.has(path)) return found;
  found.add(path);
  const source = await readFile(new URL(path, root), 'utf8');
  for (const [, target] of source.matchAll(/^import .* from '(\.[^']+)';$/gm)) {
    await importsOf(new URL(target, new URL(path, root)).href.slice(root.href.length), found);
  }
  return found;
}

const cell = (text) => text.replace(/\|/g, '\\|');
const literal = (text) => (text.includes('`') || /^(–|required|the first tab|does nothing|logs to the console|the browser's message|the default message|English texts|what the browser says|moves the element|the number in the page language)$/.test(text) ? text : `\`${text}\``);
const rows = (head, list) => ({ head, rows: list });
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((row) => `| ${row.map(cell).join(' | ')} |`).join('\n');

// Groups by where they apply: { title, parts }. A part is Markdown, or a table as { head, rows }.
// The README and the demo page show them differently.
function reference(c) {
  if (c.notes) return [{ parts: [c.notes.join('\n').replace('\n', '\n\n')] }];
  const everywhere = [];
  const markup = [];
  const react = [];
  const optionTable = (list) => {
    const attributes = list.some((option) => option[4]);
    return rows(
      ['Option', 'Type', 'Default', 'What it does', ...(attributes ? ['HTML attribute'] : [])],
      list.map(([name, type, fallback, what, attribute]) => [`\`${name}\``, `\`${type}\``, literal(fallback), what, ...(attributes ? [attribute ? `\`${attribute}\`` : '–'] : [])]),
    );
  };
  if (c.create) {
    const target = c.create === 'createToaster' ? '' : 'element';
    const call = `${c.create}(${[target, c.options.length && 'options'].filter(Boolean).join(', ')})`;
    const missing = c.notInReact ?? [];
    const wrong = missing.filter((name) => !c.options.some((option) => option[0] === name));
    if (wrong.length) throw new Error(`${c.id}: notInReact names options that do not exist: ${wrong.join(', ')}`);
    const shared = c.options.filter(([name]) => !missing.includes(name));
    const own = c.options.filter(([name]) => missing.includes(name));
    if (shared.length) everywhere.push(`Options of \`${call}\`. ${c.optionsIntro ?? `In React, they are props of \`<${c.react.replace('.jsx', '')}>\`.`}`, optionTable(shared));
    if (own.length) markup.push(`\`${call}\` also takes:`, optionTable(own));
    const methods = (c.returns ?? []).map(([method, what]) => [`\`${method}\``, what]);
    const destroy = ['`destroy()`', target ? 'Removes the listeners and anything it added.' : 'Removes the stack and every toast in it.'];
    if (c.reactHook) {
      everywhere.push(`Methods that \`${call}\` returns. In React, \`${c.reactHook}()\` returns the same ones.`, rows(['Method', 'What it does'], methods));
      markup.push(`\`${call}\` also returns:`, rows(['Method', 'What it does'], [destroy]));
    } else {
      markup.push(`Methods that \`${call}\` returns:`, rows(['Method', 'What it does'], [...methods, destroy]));
    }
  }
  if (c.optionsNote) everywhere.push(c.optionsNote);
  if (c.markupNote) markup.push(c.markupNote);
  if (c.reactNote) react.push(c.reactNote);
  if (c.props) react.push(c.create ? 'More props:' : 'Props:', rows(['Prop', 'Type', 'Default', 'What it does'], c.props.map(([name, type, fallback, what]) => [`\`${name}\``, `\`${type}\``, literal(fallback), what])));
  return [['All frameworks', everywhere], ['HTML, Vue and Svelte', markup], ['React', react]]
    .filter(([, parts]) => parts.length).map(([title, parts]) => ({ title, parts }));
}
const readmeReference = (c) => reference(c)
  .flatMap(({ title, parts }) => [...(title ? [`### ${title}`] : []), ...parts.map((part) => (part.head ? table(part.head, part.rows) : part))]).join('\n\n');

// Which interaction each React component or hook belongs to.
const reactIndex = await readFile(new URL('react/index.js', root), 'utf8');
const ownerOf = new Map([...reactIndex.matchAll(/^export \{ ([^}]+) \} from '\.\.\/interactions\/([\w-]+)\//gm)]
  .flatMap(([, names, id]) => names.split(', ').map((name) => [name, id])));

async function filesFor(c) {
  const own = `interactions/${c.id}/`;
  const css = ['tokens/tokens.css', 'shared/base.css', ...c.css.map((id) => `${pathOf(id)}.css`)];
  const all = async (paths) => [...new Set((await Promise.all(paths.map((path) => importsOf(path)))).flatMap((found) => [...found]))];
  const made = c.uses ? catalog.filter(({ id }) => c.uses.includes(id)) : [c];
  const js = await all(made.filter((one) => one.create).map((one) => `${pathOf(one.id)}.js`));
  const react = (await all(made.map((one) => `interactions/${one.id}/${one.react}`))).filter((path) => !js.includes(path));
  // The React example may use other components, such as a button.
  const others = [...new Set(c.jsxImport.split(', ').map((name) => ownerOf.get(name)))].map((id) => catalog.find((one) => one.id === id));
  const example = [
    ...others.flatMap((one) => one.css.map((id) => `${pathOf(id)}.css`)),
    ...await all(others.map((one) => `interactions/${one.id}/${one.react}`)),
  ].filter((path, i, paths) => ![...css, ...js, ...react].includes(path) && paths.indexOf(path) === i);
  const link = (path) => `[${path}](${path.startsWith(own) ? path.slice(own.length) : `../../${path}`})`;
  return [['CSS', css], ['JavaScript', js], ['React, as well', react], ['Only for the React example', example]]
    .filter(([, paths]) => paths.length)
    .map(([title, paths]) => `- **${title}:** ${paths.map(link).join(', ')}`).join('\n');
}

function initNote(c) {
  if (!c.auto) return '';
  const callbacks = c.options.filter(([, type]) => type.includes('=>')).map(([name]) => `\`${name}\``);
  const limit = callbacks.length ? ` It cannot pass ${callbacks.join(' or ')}, so keep the script when you need ${callbacks.length > 1 ? 'those' : 'that'}.` : '';
  return `\nOr skip that script: \`init()\` from \`index.js\` sets up every \`data-reply="${c.auto}"\` element.${limit}\n`;
}

const filesIntro = 'To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.';
const borrowedNote = (ids) => (ids.length ? `The HTML example also borrows styles from ${ids.map((id) => `[${id}](../../${pathOf(id)}.css)`).join(' and ')}. You only need them if you keep that markup.` : '');

/* ---- The same reference as HTML, for the demo page. Only the Markdown that the catalog uses. ---- */
const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const repo = 'https://github.com/kelseythejackson/small-replies/blob/main/';
// Another interaction is on the same page. Anything else is a file on GitHub.
const target = (href, id) => {
  if (/^https?:/.test(href)) return href;
  const other = href.match(/^\.\.\/([\w-]+)\/README\.md$/);
  return other ? `#${other[1]}-specimen` : new URL(href, `${repo}interactions/${id}/`).href;
};
const inline = (text, id) => text.split(/(`[^`]+`)/).map((part) => (part.startsWith('`')
  ? `<code>${escape(part.slice(1, -1))}</code>`
  : escape(part).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>'))).join('')
  .replace(/\[((?:[^\]<]|<[^>]+>)+)\]\(([^)\s]+)\)/g, (_, label, href) => `<a href="${target(href, id)}">${label}</a>`);
const list = (lines, id) => `<ul>${lines.map((line) => `<li>${inline(line.replace(/^- /, ''), id)}</li>`).join('')}</ul>`;
const prose = (text, id) => text.split(/(```\w*\n[\s\S]*?\n```)/).map((piece) => {
  const fence = piece.match(/^```\w*\n([\s\S]*)\n```$/);
  return fence ? `<pre tabindex="0" aria-label="Code"><code>${escape(fence[1])}</code></pre>` : paragraphs(piece, id);
}).join('');
const paragraphs = (text, id) => text.split(/\n\n+/).filter((one) => one.trim()).map((one) => {
  const lines = one.trim().split('\n');
  return lines.every((line) => line.startsWith('- ')) ? list(lines, id) : `<p>${inline(lines.join(' '), id)}</p>`;
}).join('');
// A list, not a table: it needs no sideways scrolling on a phone.
const terms = ({ head, rows: all }, id) => `<dl>${all.map((row) => {
  const [name, ...rest] = row;
  const at = (title) => rest[head.indexOf(title) - 1];
  const facts = [
    at('Type') && `Type ${inline(at('Type'), id)}`,
    at('Default') === 'required' ? 'Required' : at('Default') && at('Default') !== '–' && `Default: ${inline(at('Default'), id)}`,
    at('HTML attribute') && at('HTML attribute') !== '–' && `HTML ${inline(at('HTML attribute'), id)}`,
  ].filter(Boolean);
  return `<div><dt>${inline(name, id)}</dt><dd>${inline(at('What it does'), id)}${facts.length ? `<ul class="terms">${facts.map((fact) => `<li>${fact}</li>`).join('')}</ul>` : ''}</dd></div>`;
}).join('')}</dl>`;

const pages = {};
for (const c of catalog) {
  const extra = Object.entries(borrowed).filter(([name]) => new RegExp(`\\b${name}\\b`).test(c.html)).map(([, id]) => id);
  const borrowedFrom = extra.filter((id) => !c.css.includes(id));
  const links = ['tokens/tokens', 'shared/base', ...[...new Set([...extra, ...c.css])].map(pathOf)]
    .map((path) => `<link rel="stylesheet" href="/small-replies/${path}.css">`).join('\n');
  const code = examples(c);
  const category = categories.find(({ id }) => id === c.category);
  const doc = `<!-- Generated from catalog.js by \`npm run docs\`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [${category.title}](../../README.md#${category.id})

# ${c.title}

${c.purpose} [Try it in the demo](${demo}#${c.id}-specimen).

**When to use:** ${c.use}

**Trigger:** ${c.trigger}

| Motion | Duration | Easing |
| --- | --- | --- |
${c.timing.map(([what, d, e]) => `| ${what} | ${time(d)} | ${ease(e)} |`).join('\n')}

## HTML

${block('html', `${links}\n\n${c.html}`)}
${c.js ? `\n${block('js', `import { ${c.imports ?? c.create} } from '/small-replies/${c.uses ? 'index' : pathOf(c.id)}.js';\n\n${c.js}`)}\n` : '\nNo JavaScript needed.\n'}${initNote(c)}
## React

${block('jsx', code.jsx)}
${c.jsxNote ? `\n${c.jsxNote}\n` : ''}
## Vue

${block('vue', code.vue)}

## Svelte

${block('svelte', code.svelte)}
${code.svelte.includes('{@attach') ? '\nNeeds Svelte 5.29 or newer, for `{@attach}`.\n' : ''}
## ${c.uses ? 'How it works' : 'Options'}

${readmeReference(c)}

## Accessibility

${c.a11y.map((line) => `- ${line}`).join('\n')}

## Files

${filesIntro}

${await filesFor(c)}
${borrowedFrom.length ? `\n${borrowedNote(borrowedFrom)}\n` : ''}`;
  await writeFile(new URL(`interactions/${c.id}/README.md`, root), doc);

  pages[c.id] = {
    title: c.uses ? 'How it works' : 'Options',
    reference: reference(c).map(({ title, parts }) => `${title ? `<h4>${title}</h4>` : ''}${parts.map((part) => (part.head ? terms(part, c.id) : prose(part, c.id))).join('')}`).join(''),
    accessibility: list(c.a11y, c.id),
    files: prose([filesIntro, await filesFor(c), borrowedNote(borrowedFrom)].join('\n\n'), c.id),
  };
}

await writeFile(new URL('demo/reference.js', root), `// Generated from catalog.js by \`npm run docs\`. Edit the catalog, not this file.\nexport const reference = ${JSON.stringify(pages, null, 2)};\n`);

const tables = categories.map((category) => `### ${category.title}

${category.intro}

| Interaction | What it does | Trigger | JavaScript |
| --- | --- | --- | --- |
${catalog.filter((c) => c.category === category.id).map((c) => `| [${c.title}](interactions/${c.id}/README.md) | ${c.purpose} | ${c.trigger} | ${c.create ? `\`${c.create}\`` : c.uses ? 'Recipe' : 'CSS only'} |`).join('\n')}`).join('\n\n');

const readme = new URL('README.md', root);
const autoNames = catalog.filter((c) => c.auto).map((c) => `- [\`${c.auto}\`](interactions/${c.id}/README.md)`).join('\n');
const fill = (text, name, content) => text.replace(new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*(<!-- ${name}:end -->)`), `$1\n\n${content}\n\n$2`);
const text = await readFile(readme, 'utf8');
await writeFile(readme, fill(fill(text, 'list', tables), 'init', autoNames));

// <!-- file: examples/… --> in a guide shows that file, which scripts/test-examples.mjs runs.
const guides = new URL('docs/frameworks/', root);
const guideNames = await readdir(guides);
for (const name of guideNames) {
  const guide = new URL(name, guides);
  const parts = (await readFile(guide, 'utf8')).split(/(<!-- file: \S+ -->)[\s\S]*?<!-- \/file -->/);
  for (let i = 1; i < parts.length; i += 2) {
    const path = parts[i].match(/file: (\S+)/)[1];
    const code = (await readFile(new URL(path, root), 'utf8')).trimEnd();
    parts[i] += `\n${block(path.endsWith('.d.ts') ? 'ts' : path.split('.').pop(), code)}\n<!-- /file -->`;
  }
  await writeFile(guide, parts.join(''));
}
console.log(`Wrote ${catalog.length} READMEs, demo/reference.js and the code in ${guideNames.length} framework guides`);
