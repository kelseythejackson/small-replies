import * as mi from '../index.js';
import { catalog, categories, examples, situations } from '../catalog.js?v=4';
import { arrive } from '../landing/arrive.js';
import { setupNight } from '../landing/night.js';
import { setupFavicon } from '../landing/favicon.js';
import { setupReplies } from '../landing/replies.js';
import { drawHeap, playable } from '../landing/bits.js';
import { stylesReady } from '../landing/styles.js';
import { paint } from './paint.js';
import { reference } from './reference.js?v=2';
import { search } from './search.js?v=2';

await stylesReady();

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
const styles = getComputedStyle(root);
const token = (name) => styles.getPropertyValue(name).trim();
const panels = new Set(['skeleton', 'tabs', 'accordion', 'pull-to-refresh', 'toggle', 'validated-form', 'character-counter', 'password-field', 'autosave-status', 'progress-bar', 'animated-list', 'undo', 'file-upload', 'connection-status', 'reorderable-list', 'load-more']);

const webComponent = 'Web component';

const escape = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function curve(name) {
  const [x1, y1, x2, y2] = (token(`--reply-ease-${name}`).match(/-?[\d.]+/g) ?? [0, 0, 1, 1]).map(Number);
  const y = (v) => 20 - v * 16;
  const x = (v) => 2 + v * 20;
  return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M${x(0)} ${y(0)}C${x(x1)} ${y(y1)} ${x(x2)} ${y(y2)} ${x(1)} ${y(1)}"/></svg>`;
}
function time(value) {
  const [name, factor = 1] = value.split(' × ');
  const ms = parseFloat(token(`--reply-duration-${name}`));
  return ms ? `${ms * factor}ms` : value;
}
const code = (title, label, text) => `
  <div class="code" data-framework="${label}" hidden>
    <button type="button" class="reply-button reply-button--quiet reply-copy-button" data-reply-copy="${escape(text)}" aria-label="Copy ${label} code for ${title}">
      <span class="reply-copy-button__icon" aria-hidden="true"></span>
    </button>
    <pre tabindex="0" aria-label="${label} code for ${title}"><code>${paint(text)}</code></pre>
  </div>`;

// The CSS, the markup and its script together, ready to paste into a page.
function plain(c) {
  const html = `<link rel="stylesheet" href="/small-replies/index.css">\n\n${c.html}`;
  if (!c.js) return html;
  const js = `import { ${c.imports ?? c.create} } from '/small-replies/index.js';\n\n${c.js}`;
  return `${html}\n\n<script type="module">\n${js.replace(/^(?=.)/gm, '  ')}\n</script>`;
}
/** The same for a web component, for an app with a bundler. */
function element({ files, html, js }) {
  const imports = ["import 'small-replies/styles.css'; // once per app", ...files.map((file) => `import 'small-replies/elements/${file}.js';`)];
  const script = [imports.join('\n'), js].filter(Boolean).join('\n\n');
  return `<!-- npm install small-replies lit -->\n${html}\n\n<script type="module">\n${script.replace(/^(?=.)/gm, '  ')}\n</script>`;
}
/** The live example, its code, and a bar that opens the code and picks the framework. */
function example(c) {
  const title = c.title.toLowerCase();
  const { jsx, vue, svelte } = examples(c);
  const versions = { HTML: plain(c), React: jsx, Vue: vue, Svelte: svelte };
  if (c.element) versions[webComponent] = element(c.element);
  const inner = `stage__inner ${panels.has(c.id) ? 'stage__inner--panel' : ''}`;
  return `
    <div class="example">
      <div class="example__top">
        <div class="stage"><div class="${inner}">${c.html}</div>${c.element ? `<div class="${inner}" data-element="${c.id}" hidden></div>` : ''}</div>
        <div class="handle" role="separator" tabindex="0" aria-orientation="vertical" aria-label="Width of the example" aria-controls="${c.id}-specimen">
          <svg viewBox="0 0 8 24" aria-hidden="true">${[2, 8.6, 15.4, 22].map((y) => `<circle cx="1.5" cy="${y}" r="1.4"/><circle cx="6.5" cy="${y}" r="1.4"/>`).join('')}</svg>
        </div>
      </div>
      <div class="source" id="${c.id}-source"><div class="source__inner">
        ${Object.entries(versions).map(([label, text]) => code(title, label, text)).join('')}
      </div></div>
      <div class="bar">
        <button type="button" class="bar__source" aria-expanded="false" aria-controls="${c.id}-source" aria-label="Source code for ${title}">
          Source <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>
        </button>
        <div class="bar__frameworks" role="group" aria-label="Framework">
          ${Object.keys(versions).map((label) => `<button type="button" data-pick="${label}" aria-pressed="false">${label}</button>`).join('')}
        </div>
      </div>
    </div>`;
}

const inline = (text) => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>');

function specimen(c) {
  const more = reference[c.id];
  const helps = situations.filter((one) => one.interactions.includes(c.id));
  return `
    <article class="specimen field--${c.category}" id="${c.id}-specimen" aria-labelledby="${c.id}-title" hidden>
      <h2 class="specimen__title" id="${c.id}-title" tabindex="-1">${c.title}</h2>
      <p class="purpose">${c.purpose}</p>
      ${example(c)}
      <dl class="facts rows">
        <div><dt>When to use it</dt><dd>${inline(c.use)}</dd></div>
        <div><dt>Trigger</dt><dd>${c.trigger}</dd></div>
        <div><dt>Timing</dt><dd><ul class="timing">${c.timing.map(([what, d, e]) => `
          <li>${e in { out: 1, in: 1, 'in-out': 1, spring: 1, linear: 1 } ? curve(e) : ''}<span>${what}</span> <span class="timing__value">${time(d)}${e ? ` ${e}` : ''}</span></li>`).join('')}
        </ul></dd></div>
        <div><dt>Helps when</dt><dd class="helps">${helps.map((one) => `<button type="button" class="text-button" data-situation="${one.title}">${one.title}</button>`).join(' ')}</dd></div>
      </dl>
      <section class="reference" aria-labelledby="${c.id}-reference">
        <h3 id="${c.id}-reference">${more.title}</h3>
        ${more.reference}
      </section>
      <section class="reference" aria-labelledby="${c.id}-accessibility">
        <h3 id="${c.id}-accessibility">Accessibility</h3>
        ${more.accessibility}
      </section>
      <section class="reference" aria-labelledby="${c.id}-files">
        <h3 id="${c.id}-files">Files</h3>
        ${more.files}
      </section>
    </article>`;
}
$('#specimens').innerHTML = catalog.map(specimen).join('');

// Run each documented example exactly as written. Demo code only: it is our own text.
// They share one toaster, as an app would, or two stacks would cover each other.
const toaster = mi.createToaster();
const library = { ...mi, createToaster: () => toaster };
const names = Object.keys(library);
for (const c of catalog) {
  if (c.js) new Function(...names, c.js)(...names.map((name) => library[name]));
}
document.querySelectorAll('.source .reply-copy-button').forEach((button) => mi.createCopyButton(button));

/* ---- The code: closed at first. Opening it, the framework and the width carry over to the next interaction. ---- */
const specimens = $('#specimens');
let framework = 'HTML';
let open = false;
let elementsReady = false;
function showCode() {
  specimens.classList.toggle('is-open', open);
  specimens.querySelectorAll('.bar__source').forEach((button) => button.setAttribute('aria-expanded', String(open)));
  specimens.querySelectorAll('.example').forEach((row) => {
    // Not every interaction has a web component. The others show their HTML meanwhile.
    const picked = row.querySelector(`[data-pick="${framework}"]`) ? framework : 'HTML';
    row.querySelectorAll('[data-pick]').forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.pick === picked)));
    row.querySelectorAll('.code').forEach((block) => { block.hidden = block.dataset.framework !== picked; });
    const live = row.querySelector('[data-element]');
    if (!live) return;
    live.hidden = !elementsReady || picked !== webComponent;
    live.previousElementSibling.hidden = !live.hidden;
  });
}
/** Loads the web components the first time someone picks them, and runs their examples as written. */
let loading;
function loadElements() {
  loading ??= import('../dist/small-replies-elements.min.js').then(() => {
    for (const { id, element: one } of catalog.filter((c) => c.element)) {
      specimens.querySelector(`[data-element="${id}"]`).innerHTML = one.html;
      if (one.js) new Function(one.js)();
    }
    elementsReady = true;
    showCode();
  }).catch((error) => console.error('The web components did not load, so the examples stay as they are. `npm run build` makes the file they need.', error));
}
specimens.addEventListener('click', (event) => {
  const source = event.target.closest('.bar__source');
  const pick = event.target.closest('[data-pick]');
  if (!source && !pick) return;
  if (pick) framework = pick.dataset.pick;
  if (framework === webComponent) loadElements();
  open = pick ? true : !open;
  if (!open) {
    // The bar moves up by the height of the code. Follow it if that is off the screen.
    const top = source.getBoundingClientRect().top - source.closest('.example').querySelector('.source').offsetHeight;
    if (top < 0) scrollBy({ top: top - 200, behavior: 'instant' });
  }
  showCode();
});
showCode();

/* The handle narrows the example, to see it in a small space. Null is the full width. */
const narrowest = 240;
let width = null;
function resize(row, to) {
  const most = row.parentElement.clientWidth;
  width = to >= most ? null : Math.max(narrowest, Math.round(to));
  if (width) specimens.style.setProperty('--example-width', `${width}px`);
  else specimens.style.removeProperty('--example-width');
  describe(row);
}
function describe(row) {
  const handle = row.querySelector('.handle');
  const now = Math.round(row.offsetWidth);
  handle.setAttribute('aria-valuemin', narrowest);
  handle.setAttribute('aria-valuemax', row.parentElement.clientWidth);
  handle.setAttribute('aria-valuenow', now);
  handle.setAttribute('aria-valuetext', width ? `${now} pixels` : 'Full width');
}
// Runs when an example first shows, and when it or the page changes width. Hidden ones have no width.
const sizes = new ResizeObserver((entries) => entries.forEach(({ target }) => {
  if (target.offsetWidth) describe(target.querySelector('.example__top'));
}));
specimens.querySelectorAll('.handle').forEach((handle) => {
  const row = handle.parentElement;
  sizes.observe(row.parentElement);
  // The window follows the drag. Capturing the pointer would be shorter, but Firefox keeps
  // hold of it after a release outside the window, and the next click then lands here.
  handle.addEventListener('pointerdown', (event) => {
    if (event.button || !event.isPrimary) return;
    const grip = row.getBoundingClientRect().right - event.clientX; // so the handle does not jump
    const drag = new AbortController();
    const { signal } = drag;
    addEventListener('pointermove', (move) => {
      if (move.pointerId !== event.pointerId) return;
      if (move.buttons) resize(row, move.clientX + grip - row.getBoundingClientRect().left);
      else drag.abort(); // released outside the window
    }, { signal });
    for (const end of ['pointerup', 'pointercancel', 'blur']) addEventListener(end, () => drag.abort(), { signal });
  });
  // Dragging should not select the text it passes over. This also stops the focus, so set it.
  handle.addEventListener('mousedown', (event) => { event.preventDefault(); handle.focus({ preventScroll: true }); });
  handle.addEventListener('dblclick', () => resize(row, Infinity));
  handle.addEventListener('keydown', (event) => {
    const to = { ArrowLeft: row.offsetWidth - 20, ArrowRight: row.offsetWidth + 20, Home: narrowest, End: Infinity }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    resize(row, to);
  });
});

// Slow motion multiplies the duration tokens, so CSS and JavaScript both slow down.
const durations = ['instant', 'fast', 'base', 'slow', 'slower', 'loop'].map((name) => [name, mi.duration(name)]);
$('#slow').addEventListener('change', (event) => {
  for (const [name, ms] of durations) {
    if (event.target.checked) root.style.setProperty(`--reply-duration-${name}`, `${ms * 5}ms`);
    else root.style.removeProperty(`--reply-duration-${name}`);
  }
});
const reduce = $('#reduce');
reduce.checked = mi.prefersReducedMotion();
reduce.addEventListener('change', () => { root.dataset.replyMotion = reduce.checked ? 'reduce' : 'full'; });

const heap = $('#heap');
const small = matchMedia('(max-width: 700px)');
const pile = () => drawHeap(heap, small.matches ? 640 : 1500);
pile();
small.addEventListener('change', pile);
document.querySelectorAll('.art').forEach(playable);

/* ---- Finding one: the list, its search, and the interaction on show ---- */
const main = $('#main');
const menu = $('#names');
const query = $('#query');
const link = (c) => `<a href="#${c.id}-specimen">${c.title}</a>`;
const everything = categories.map(({ id, title }) => ({ id, title, items: catalog.filter((c) => c.category === id) }));
const phone = matchMedia('(max-width: 860px)');
// The address says which one is open, so links, reloading and the Back button all work.
const fromAddress = () => catalog.find((c) => location.hash === `#${c.id}-specimen`);
let shown = fromAddress() ?? catalog.find((c) => c.id === 'toggle');
let found = null;
let listScroll = 0;

function markShown() {
  const current = main.dataset.view === 'item' || !phone.matches;
  menu.querySelectorAll('a').forEach((a) => {
    if (current && a.hash === `#${shown.id}-specimen`) a.setAttribute('aria-current', 'true');
    else a.removeAttribute('aria-current');
  });
  // Previous and next stay within the results, while there are any.
  const results = found?.flatMap((group) => group.items) ?? [];
  const row = results.length > 1 && results.includes(shown) ? results : catalog;
  const at = row.indexOf(shown);
  const step = (word, c) => `<a href="#${c.id}-specimen">${word}: ${c.title}</a>`;
  $('#steps').innerHTML = step('Previous', row.at(at - 1)) + step('Next', row[(at + 1) % row.length]);
}

function list() {
  found = search(query.value, catalog, situations);
  const groups = found ?? everything;
  const count = groups.reduce((sum, group) => sum + group.items.length, 0);
  menu.innerHTML = groups.map((group) => `<div${group.id ? ` id="${group.id}"` : ''}><h2>${group.title}</h2>${group.items.map(link).join('')}</div>`).join('');
  menu.scrollTop = 0;
  $('#try').hidden = Boolean(found);
  $('#found').hidden = !found;
  $('#none').hidden = count > 0;
  const total = count === 1 ? '1 match' : `${count} matches`;
  $('#count').textContent = total;
  $('#none').textContent = count ? '' : `Nothing matches “${query.value.trim()}”. Try what someone just did, or what they are waiting for.`;
  $('#back').textContent = found ? `Back to “${query.value.trim()}”` : 'All 29 interactions';
  markShown();
  return found ? total : 'Showing all 29';
}

// Screen readers hear the count once, after the typing stops.
let speaking;
function find(text) {
  if (text !== undefined) query.value = text;
  const total = list();
  clearTimeout(speaking);
  speaking = setTimeout(() => { $('#status').textContent = total; }, 500);
}

function show(c) {
  shown = c;
  catalog.forEach((one) => { document.getElementById(`${one.id}-specimen`).hidden = one !== c; });
  markShown();
}

/** Follows the address. On a phone, no interaction in it means the list. */
function follow() {
  const c = fromAddress();
  if (!c && location.hash) return; // a category, or the skip link
  const wasList = main.dataset.view === 'list';
  if (c && wasList) listScroll = scrollY;
  main.dataset.view = c ? 'item' : 'list';
  if (c || !phone.matches) show(c ?? shown);
  document.title = c ? `${c.title}, with code` : 'All 29 micro-interactions, with code';
  return { c, wasList };
}

addEventListener('hashchange', () => {
  const went = follow();
  if (!went) return;
  if (went.c) {
    document.getElementById(`${went.c.id}-title`).focus({ preventScroll: true });
    const top = phone.matches ? 0 : scrollY + $('.reading').getBoundingClientRect().top - 12;
    if (scrollY > top) scrollTo({ top, behavior: 'instant' });
    // Keep the marked name in view, without moving the page.
    const name = menu.querySelector('[aria-current]');
    if (name && !phone.matches) {
      const [a, b] = [name.getBoundingClientRect(), menu.getBoundingClientRect()];
      if (a.top < b.top) menu.scrollTop -= b.top - a.top + 40;
      else if (a.bottom > b.bottom) menu.scrollTop += a.bottom - b.bottom + 40;
    }
  } else if (phone.matches && !went.wasList) {
    markShown();
    menu.querySelector(`[href="#${shown.id}-specimen"]`)?.focus({ preventScroll: true });
    scrollTo({ top: listScroll, behavior: 'instant' });
  }
});
phone.addEventListener('change', markShown);

query.addEventListener('input', () => find());
$('#find').addEventListener('submit', (event) => {
  event.preventDefault();
  if (found?.length) location.hash = `${found[0].items[0].id}-specimen`;
});
$('#try').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  find(button.textContent);
  query.focus({ preventScroll: true }); // the button is gone now
});
$('#all').addEventListener('click', () => {
  find('');
  query.focus({ preventScroll: true });
});
specimens.addEventListener('click', (event) => {
  const title = event.target.closest('[data-situation]')?.dataset.situation;
  if (!title) return;
  find(title);
  if (!phone.matches) return;
  listScroll = 0;
  location.hash = '';
});

list();
follow();
show(shown);

setupReplies();
arrive();
setupNight($('#night'));
setupFavicon();
