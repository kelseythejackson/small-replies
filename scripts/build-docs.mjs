// Writes a README next to each interaction, and the tables in the root README.
import { readFile, writeFile } from 'node:fs/promises';
import { catalog, categories, examples } from '../catalog.js';

const root = new URL('../', import.meta.url);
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
const table = (head, rows) => [head, head.map(() => '---'), ...rows].map((row) => `| ${row.map(cell).join(' | ')} |`).join('\n');

function reference(c) {
  const parts = c.notes ? [c.notes.join('\n').replace('\n', '\n\n')] : [];
  if (c.create) {
    const target = c.create === 'createToaster' ? '' : 'element';
    const call = `${c.create}(${[target, c.options.length && 'options'].filter(Boolean).join(', ')})`;
    if (c.options.length) {
      const attributes = c.options.some((option) => option[4]);
      parts.push(`Pass these to \`${call}\`. The React version takes the same names as props.`);
      parts.push(table(
        ['Option', 'Type', 'Default', 'What it does', ...(attributes ? ['HTML attribute'] : [])],
        c.options.map(([name, type, fallback, what, attribute]) => [`\`${name}\``, `\`${type}\``, literal(fallback), what, ...(attributes ? [attribute ? `\`${attribute}\`` : '–'] : [])]),
      ));
    }
    if (c.optionsNote) parts.push(c.optionsNote);
    parts.push(`\`${call}\` returns:`);
    parts.push(table(['Method', 'What it does'], [
      ...(c.returns ?? []).map(([method, what]) => [`\`${method}\``, what]),
      ['`destroy()`', target ? 'Removes the listeners and anything it added.' : 'Removes the stack and every toast in it.'],
    ]));
  }
  if (c.props) {
    parts.push(c.create ? 'React only:' : 'React props:');
    parts.push(table(['Prop', 'Type', 'Default', 'What it does'], c.props.map(([name, type, fallback, what]) => [`\`${name}\``, `\`${type}\``, literal(fallback), what])));
  }
  if (c.reactNote) parts.push(c.reactNote);
  return parts.join('\n\n');
}

async function filesFor(c) {
  const own = `interactions/${c.id}/`;
  const css = ['tokens/tokens.css', 'shared/base.css', ...c.css.map((id) => `${pathOf(id)}.css`)];
  const all = async (paths) => [...new Set((await Promise.all(paths.map((path) => importsOf(path)))).flatMap((found) => [...found]))];
  const made = c.uses ? catalog.filter(({ id }) => c.uses.includes(id)) : [c];
  const js = await all(made.filter((one) => one.create).map((one) => `${pathOf(one.id)}.js`));
  const react = (await all(made.map((one) => `interactions/${one.id}/${one.react}`))).filter((path) => !js.includes(path));
  const link = (path) => `[${path}](${path.startsWith(own) ? path.slice(own.length) : `../../${path}`})`;
  return [['CSS', css], ['JavaScript', js], ['React, as well', react]]
    .filter(([, paths]) => paths.length)
    .map(([title, paths]) => `- **${title}:** ${paths.map(link).join(', ')}`).join('\n');
}

function initNote(c) {
  if (!c.auto) return '';
  const callbacks = c.options.filter(([, type]) => type.includes('=>')).map(([name]) => `\`${name}\``);
  const limit = callbacks.length ? ` It cannot pass ${callbacks.join(' or ')}, so keep the script when you need ${callbacks.length > 1 ? 'those' : 'that'}.` : '';
  return `\nOr skip that script: \`init()\` from \`index.js\` sets up every \`data-reply="${c.auto}"\` element.${limit}\n`;
}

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

${c.purpose}

**When to use:** ${c.use}

**Trigger:** ${c.trigger}

| Motion | Duration | Easing |
| --- | --- | --- |
${c.timing.map(([what, d, e]) => `| ${what} | ${time(d)} | ${ease(e)} |`).join('\n')}

## HTML and JavaScript

${block('html', `${links}\n\n${c.html}`)}
${c.js ? `\n${block('js', `import { ${c.imports ?? c.create} } from '/small-replies/${c.uses ? 'index' : pathOf(c.id)}.js';\n\n${c.js}`)}\n` : '\nNo JavaScript needed.\n'}${initNote(c)}
## React

${block('jsx', code.jsx)}
${c.jsxNote ? `\n${c.jsxNote}\n` : ''}
## Vue

${block('vue', code.vue)}

## Svelte

${block('svelte', code.svelte)}
${c.svelte.includes('{@attach') ? '\nNeeds Svelte 5.29 or newer, for `{@attach}`.\n' : ''}
## ${c.uses ? 'How it works' : 'Options'}

${reference(c)}

## Accessibility

${c.a11y.map((line) => `- ${line}`).join('\n')}

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

${await filesFor(c)}
${borrowedFrom.length ? `\nThe HTML example also borrows styles from ${borrowedFrom.map((id) => `[${id}](../../${pathOf(id)}.css)`).join(' and ')}. You only need them if you keep that markup.\n` : ''}`;
  await writeFile(new URL(`interactions/${c.id}/README.md`, root), doc);
}

const tables = categories.map((category) => `### ${category.title}

${category.intro}

| Interaction | Trigger | Main timing | JavaScript |
| --- | --- | --- | --- |
${catalog.filter((c) => c.category === category.id).map((c) => {
    const [what, d, e] = c.timing[0];
    return `| [${c.title}](interactions/${c.id}/README.md) | ${c.trigger} | ${what}: ${time(d)}${e ? `, \`${e}\`` : ''} | ${c.create ? `\`${c.create}\`` : c.uses ? 'Recipe' : 'CSS only'} |`;
  }).join('\n')}`).join('\n\n');

const readme = new URL('README.md', root);
const text = await readFile(readme, 'utf8');
await writeFile(readme, text.replace(/(<!-- list:start -->)[\s\S]*(<!-- list:end -->)/, `$1\n\n${tables}\n\n$2`));
console.log(`Wrote ${catalog.length} READMEs`);
