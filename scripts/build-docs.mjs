// Makes the pages in docs/ from docs/content.js, and their API tables from dist/custom-elements.json.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { color, escape } from '../docs/code.js';
import { CDN, components, defaults, guides } from '../docs/content.js';

const at = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const SITE = 'https://kelseythejackson.github.io/small-replies/';
const manifest = JSON.parse(await readFile(at('dist/custom-elements.json'), 'utf8'));
const elements = manifest.modules.flatMap((module) => module.declarations ?? []).filter((one) => one.tagName);

const shown = Object.values(components).flatMap((page) => page.tags);
const missing = elements.filter(({ tagName }) => !shown.includes(tagName));
if (missing.length) throw new Error(`Not in docs/content.js: ${missing.map((one) => one.tagName)}`);

const prose = (text) => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\n/g, ' ');
const slug = (text) => text.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
const code = (text, name) => `<div class="code"><pre tabindex="0" aria-label="${name}"><code>${color(text)}</code></pre></div>`;
const heading = (level, title) => `<h${level} id="${slug(title)}">${title}</h${level}>`;

function example({ title, text, html, js, fail }) {
  const codes = [html && code(html, `HTML, ${title}`), js && code(js, `JavaScript, ${title}`)].filter(Boolean).join('');
  const sent = html?.includes('<form') ? '<p class="sent" role="status"></p>' : '';
  return `<section>${heading(3, title)}<p>${prose(text)}</p>
${html
    ? `<div class="example"><div class="preview"${fail ? ' data-fail' : ''}>${html}${sent}</div><details><summary>Code</summary>${codes}</details></div>`
    : `<div class="alone">${codes}</div>`}</section>`;
}

function playground(id, page) {
  const knob = ({ id: name, name: label, choices, text, number, min, max, check }) => {
    if (choices) return `<fieldset class="knob"><legend>${label}</legend><div class="choices">${choices.map((choice, i) => `<label><input type="radio" name="${name}" value="${choice}"${i ? '' : ' checked'}>${choice}</label>`).join('')}</div></fieldset>`;
    if (check) return `<label class="knob knob--check"><input type="checkbox" name="${name}">${label}</label>`;
    return `<label class="knob knob--text"><span>${label}</span><input name="${name}" autocomplete="off" ${number ? `type="number" min="${min}" max="${max}" value="${number}"` : `type="text" value="${text}"`}></label>`;
  };
  const html = page.play(defaults(page));
  return `<div class="play" data-page="${id}"><div class="preview">${html}</div>
<form class="play__side"><h2>Change it</h2>${page.knobs.map(knob).join('')}</form>
${code(html, 'The code for this example')}</div>`;
}

function api(id, page) {
  const own = page.tags.map((tag) => elements.find((one) => one.tagName === tag));
  const many = own.length > 1;
  const table = (title, allColumns, pick) => {
    const columns = allColumns.filter(([, cell]) => own.some((element) => pick(element).some(cell))); // none that stay empty
    const rows = own.flatMap((element) => pick(element).map((item) => `<tr>${many ? `<td><code>${element.tagName}</code></td>` : ''}${columns.map(([, cell]) => `<td>${cell(item)}</td>`).join('')}</tr>`));
    if (!rows.length) return '';
    return `${heading(3, title)}
<div class="scroll" tabindex="0" role="region" aria-label="${title}"><table><thead><tr>${many ? '<th scope="col">Element</th>' : ''}${columns.map(([name]) => `<th scope="col">${name}</th>`).join('')}</tr></thead>
<tbody>${rows.join('\n')}</tbody></table></div>`;
  };
  const name = ['Name', (item) => `<code>${item.name}</code>`];
  const about = ['Description', (item) => prose(item.description ?? '')];
  const type = ['Type', (item) => (item.type?.text ? `<code>${escape(item.type.text.replace(' | undefined', ''))}</code>` : '')];
  const preset = ['Default', (item) => (item.default && item.default !== "''" ? `<code>${escape(item.default)}</code>` : '')];
  const onlyProperties = ({ members = [], attributes = [] }) => members.filter((member) => member.description && !attributes.some((one) => (one.fieldName ?? one.name) === member.name));
  return [
    heading(3, 'Importing'),
    `<reply-tab-group class="import" label="How to import">
<reply-tab panel="script">Script tag</reply-tab><reply-tab panel="npm">npm</reply-tab><reply-tab panel="one">Only this one</reply-tab>
<reply-tab-panel name="script" active>${code(CDN, 'Script tag')}</reply-tab-panel>
<reply-tab-panel name="npm">${code("import 'small-replies';", 'Import')}</reply-tab-panel>
<reply-tab-panel name="one">${code(`import 'small-replies/${id}';`, 'Import only this one')}</reply-tab-panel>
</reply-tab-group>`,
    table('Attributes', [name, about, type, preset], ({ attributes = [] }) => attributes),
    table('Properties', [name, about, type], onlyProperties),
    table('Events', [name, about], ({ events = [] }) => events),
    table('Content', [about], ({ slots = [] }) => slots),
    table('CSS properties', [name, about, preset], ({ cssProperties = [] }) => cssProperties),
    table('CSS parts', [name, about], ({ cssParts = [] }) => cssParts),
  ].filter(Boolean).join('\n');
}

const all = { ...guides, ...components };
function render(id, page) {
  const up = id ? '../../' : '../';
  const main = page.tags
    ? `<h1>${page.name}</h1>
<p class="tag">&lt;${page.tags[0]}&gt;</p>
<p class="lead">${page.lead}</p>${page.note ? `\n<p>${page.note}</p>` : ''}
${playground(id, page)}
${heading(2, 'Examples')}
${page.examples.map(example).join('\n')}
${heading(2, 'Accessibility')}
<ul class="facts">${page.access.map((fact) => `<li>${prose(fact)}</li>`).join('')}</ul>
${heading(2, 'API')}
${api(id, page)}`
    : `<h1>${page.name}</h1>
<p class="lead">${page.lead}</p>
${page.sections.map(({ title, text, codes }) => `${heading(2, title)}\n<p>${prose(text)}</p>\n${codes.map((one) => `<div class="alone">${code(one, title)}</div>`).join('\n')}`).join('\n')}`;
  const group = (title, pages) => `<section><h2>${title}</h2><ul>${Object.entries(pages).map(([key, { name }]) => `<li><a href="${up}docs/${key && `${key}/`}"${key === id ? ' aria-current="page"' : ''}>${name}</a></li>`).join('')}</ul></section>`;
  const heads = [...main.matchAll(/<h([23]) id="([^"]+)">(.*?)<\/h/g)];
  const ids = heads.map((head) => head[2]);
  if (new Set(ids).size !== ids.length) throw new Error(`Two headings on "${page.name}" have the same name`);
  const title = `${page.name}, Small Replies`;
  const image = id === 'complete-button' ? 'share/link-preview.png?v=2' : 'landing/share/share.png?v=2';
  return `<!doctype html>
<!-- Made by scripts/build-docs.mjs. Change docs/content.js instead. -->
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${page.lead}">
<meta property="og:type" content="website">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${page.lead}">
<meta property="og:url" content="${SITE}docs/${id && `${id}/`}">
<meta property="og:image" content="${SITE}${image}">
<meta name="twitter:card" content="summary_large_image">
<script>
  // Before first paint, so a saved choice never flashes the other colors.
  try { const theme = localStorage.getItem('reply-theme'); if (theme) document.documentElement.dataset.theme = theme; } catch {}
</script>
<link rel="icon" href="${up}landing/share/favicon-32.png" sizes="32x32" type="image/png">
<link rel="icon" href="${up}landing/share/favicon.svg" sizes="any" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400..700&family=Atkinson+Hyperlegible+Next:wght@400..700&family=Gabarito:wght@400..800&display=swap">
<link rel="stylesheet" href="${up}landing/theme.css?v=6">
<link rel="stylesheet" href="${up}docs/docs.css">
<script type="module" src="${up}dist/small-replies.min.js?v=11"></script>
<script type="module" src="${up}docs/docs.js"></script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="nav bar">
<a class="nav__name brand" href="${up}"><svg viewBox="0 0 32 20" width="35" height="22" aria-hidden="true"><rect x="1" y="1" width="30" height="18" rx="9" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="22" cy="10" r="5" fill="currentColor"/></svg>Small Replies</a>
<nav aria-label="Site"><a href="${up}docs/" aria-current="true">Docs</a><a href="https://github.com/kelseythejackson/small-replies">GitHub</a></nav>
<button type="button" class="night" id="night" aria-label="Night mode" title="Night mode" aria-pressed="false">
<svg viewBox="0 0 24 24" aria-hidden="true"><mask id="night-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><circle class="bite" cx="12" cy="12" r="7.5"/></mask><g mask="url(#night-mask)"><circle class="sun" cx="12" cy="12" r="5" fill="currentColor"/></g><path class="rays" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M4.6 19.4l1.4-1.4M18 6l1.4-1.4"/></svg>
<span class="night__label">Night</span>
</button>
</header>
<div class="layout">
<nav class="pages" aria-label="Docs">
<button type="button" class="pages__toggle" aria-expanded="false">All pages</button>
${group('Getting started', guides)}
${group('Components', components)}
</nav>
<main id="main">
${main}
</main>
<nav class="toc" aria-label="On this page"><ul>${heads.map(([, level, key, name]) => `<li${level === '3' ? ' class="deep"' : ''}><a href="#${key}">${name}</a></li>`).join('')}</ul></nav>
</div>
</body>
</html>
`;
}

await Promise.all(Object.entries(all).map(async ([id, page]) => {
  await mkdir(at(`docs/${id}`), { recursive: true });
  await writeFile(at(`docs/${id && `${id}/`}index.html`), render(id, page));
}));
