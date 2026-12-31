import * as mi from '../index.js';
import { catalog, categories, examples } from '../catalog.js';
import { arrive } from '../landing/arrive.js';
import { setupNight } from '../landing/night.js';
import { setupFavicon } from '../landing/favicon.js';
import { setupReplies } from '../landing/replies.js';
import { drawHeap, playable, shapes } from '../landing/bits.js';
import { stylesReady } from '../landing/styles.js';

await stylesReady();

const root = document.documentElement;
const styles = getComputedStyle(root);
const token = (name) => styles.getPropertyValue(name).trim();
const panels = new Set(['skeleton', 'tabs', 'accordion', 'pull-to-refresh', 'toggle', 'checkbox-group', 'validated-form', 'character-counter', 'password-field', 'autosave-status', 'progress-bar', 'animated-list', 'undo', 'radio-group', 'segmented-control', 'file-upload', 'connection-status', 'reorderable-list', 'load-more']);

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
  <div class="code">
    <button type="button" class="reply-button reply-button--quiet reply-copy-button" data-reply="copy-button" data-reply-copy="${escape(text)}" aria-label="Copy ${label} code for ${title}">
      <span class="reply-copy-button__icon" aria-hidden="true"></span>
    </button>
    <pre tabindex="0" aria-label="${label} code for ${title}"><code>${escape(text)}</code></pre>
  </div>`;

// The CSS, the markup and its script together, ready to paste into a page.
function native(c) {
  const html = `<link rel="stylesheet" href="/small-replies/index.css">\n\n${c.html}`;
  if (!c.js) return html;
  const js = `import { ${c.imports ?? c.create} } from '/small-replies/index.js';\n\n${c.js}`;
  return `${html}\n\n<script type="module">\n${js.replace(/^(?=.)/gm, '  ')}\n</script>`;
}
function codeTabs(c) {
  const title = c.title.toLowerCase();
  const { jsx, vue, svelte } = examples(c);
  const versions = [
    ['Native', native(c)],
    ['React', jsx],
    ['Vue', vue],
    ['Svelte', svelte],
  ];
  return `
    <div class="reply-tabs">
      <div class="reply-tabs__list" aria-label="Code for ${title}">
        ${versions.map(([label], i) => `<button type="button" class="reply-tabs__tab" aria-selected="${i === 0}">${label}</button>`).join('')}
        <span class="reply-tabs__indicator" aria-hidden="true"></span>
      </div>
      ${versions.map(([label, text], i) => `<div class="reply-tabs__panel"${i ? ' hidden' : ''}>${code(title, label, text)}</div>`).join('')}
    </div>`;
}

const inline = (text) => escape(text).replace(/`([^`]+)`/g, '<code>$1</code>');

function specimen(c) {
  return `
    <article class="specimen" id="${c.id}-specimen">
      <h3>${c.title}</h3>
      <p class="purpose">${c.purpose}</p>
      <div class="stage"><div class="stage__inner ${panels.has(c.id) ? 'stage__inner--panel' : ''}">${c.html}</div></div>
      <dl class="timing">${c.timing.map(([what, d, e]) => `
        <div>${e in { out: 1, in: 1, 'in-out': 1, spring: 1, linear: 1 } ? curve(e) : ''}<dt>${what}</dt><dd>${time(d)}${e ? ` ${e}` : ''}</dd></div>`).join('')}
      </dl>
      <p class="use"><strong>When to use it.</strong> ${inline(c.use)}</p>
      <details class="codes">
        <summary>Code for ${c.title.toLowerCase()}</summary>
        ${codeTabs(c)}
      </details>
      <details>
        <summary>Accessibility notes for ${c.title.toLowerCase()}</summary>
        <ul class="notes">${c.a11y.map((note) => `<li>${inline(note)}</li>`).join('')}</ul>
      </details>
      <a class="readme" href="https://github.com/kelseythejackson/small-replies/blob/main/interactions/${c.id}/README.md">README for ${c.title.toLowerCase()}: options and files</a>
    </article>`;
}

const art = {
  actions: ['cursor', 'heart', 'key'],
  inputs: ['toggle', 'check', 'slider'],
  status: ['bell', 'typing', 'loader'],
  reveal: ['plus', 'bubble', 'radio'],
  'content-changes': ['badge', 'star'],
};
document.querySelector('#nav').innerHTML = categories.map((c) => `<a href="#${c.id}">${c.title}</a>`).join('');
document.querySelector('#find').innerHTML = categories.map((category) => `
  <div class="field--${category.id}">
    <strong>${category.title}</strong>
    ${catalog.filter((c) => c.category === category.id).map((c) => `<a href="#${c.id}-specimen">${c.title}</a>`).join('')}
  </div>`).join('');
document.querySelector('#main').innerHTML = categories.map((category) => `
  <section id="${category.id}" class="field--${category.id}" aria-labelledby="${category.id}-title">
    <div class="section__head">
      <div><h2 id="${category.id}-title">${category.title}</h2><p class="lead">${category.intro}</p></div>
      <svg class="art" viewBox="-104 -28 208 56" aria-hidden="true">${art[category.id].map((name, i, all) => `<g transform="translate(${(i - (all.length - 1) / 2) * 70})"><g class="bit${name === 'check' ? ' on' : ''}">${shapes[name]}</g></g>`).join('')}</svg>
    </div>
    <div class="grid">${catalog.filter((c) => c.category === category.id).map(specimen).join('')}</div>
  </section>`).join('');

// Run each documented example exactly as written. Demo code only: it is our own text.
// They share one toaster, as an app would, or two stacks would cover each other.
const toaster = mi.createToaster();
const library = { ...mi, createToaster: () => toaster };
const names = Object.keys(library);
for (const c of catalog) {
  if (c.js) new Function(...names, c.js)(...names.map((name) => library[name]));
}
document.querySelectorAll('.codes .reply-copy-button').forEach((button) => mi.createCopyButton(button));

// Pick a framework once and the closed code sections follow. Open ones stay
// as they are, so the page never moves while someone is reading.
const codes = [...document.querySelectorAll('.codes')].map((details) => ({
  details,
  tabs: mi.createTabs(details.querySelector('.reply-tabs'), {
    onChange: (value, index) => { if (details.open) codes.forEach((other) => { if (!other.details.open) other.tabs.select(index); }); },
  }),
}));

// Slow motion multiplies the duration tokens, so CSS and JavaScript both slow down.
const durations = ['instant', 'fast', 'base', 'slow', 'slower', 'loop'].map((name) => [name, mi.duration(name)]);
document.querySelector('#slow').addEventListener('change', (event) => {
  for (const [name, ms] of durations) {
    if (event.target.checked) root.style.setProperty(`--reply-duration-${name}`, `${ms * 5}ms`);
    else root.style.removeProperty(`--reply-duration-${name}`);
  }
});
const reduce = document.querySelector('#reduce');
reduce.checked = mi.prefersReducedMotion();
reduce.addEventListener('change', () => { root.dataset.replyMotion = reduce.checked ? 'reduce' : 'full'; });

const heap = document.querySelector('#heap');
const small = matchMedia('(max-width: 700px)');
const pile = () => drawHeap(heap, small.matches ? 640 : 1500);
pile();
small.addEventListener('change', pile);
document.querySelectorAll('.art').forEach(playable);

// Mark the category being read: the last one whose top has passed the upper third.
const links = [...document.querySelectorAll('#nav a')];
const sections = categories.map((c) => document.getElementById(c.id));
let marked;
function mark() {
  const now = sections.findLastIndex((section) => section.getBoundingClientRect().top < innerHeight / 3);
  if (now === marked) return;
  marked = now;
  links.forEach((link, i) => { if (i === now) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current'); });
}
addEventListener('scroll', mark, { passive: true });
addEventListener('resize', mark);
mark();

setupReplies();
arrive();
setupNight(document.querySelector('#night'));
setupFavicon();
