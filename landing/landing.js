import * as mi from '../index.js';
import { catalog, categories } from '../catalog.js';
import { arrive } from './arrive.js';
import { setupNight } from './night.js';
import { setupFavicon } from './favicon.js';
import { setupReplies } from './replies.js';
import { drawHeap, drawWord, playable, shapes, wave } from './bits.js';
import { stylesReady } from './styles.js';

await stylesReady();

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;

/* ---- Illustration ---- */
const word = $('#word');
const heap = $('#heap');
const small = matchMedia('(max-width: 700px)');
function drawArt() {
  drawWord(word, small.matches ? 'tap' : 'click'); // the right verb for the device
  drawHeap(heap, small.matches ? 640 : 1500);
}
drawArt();
// The controls pop in over the blanks, left to right. Then the blanks can go.
const POP = 1300;
word.querySelectorAll('.bit').forEach((bit) => bit.style.setProperty('--x', (bit.dataset.x / word.viewBox.baseVal.width).toFixed(2)));
word.parentElement.classList.add('word--ready');
setTimeout(() => {
  word.parentElement.querySelectorAll('.ghost').forEach((ghost) => ghost.remove());
  word.parentElement.classList.remove('word--ready');
}, POP);
small.addEventListener('change', drawArt);
document.querySelectorAll('[data-shape]').forEach((svg) => {
  svg.setAttribute('viewBox', '-32 -26 64 52');
  svg.innerHTML = `<g class="bit">${shapes[svg.dataset.shape]}</g>`;
});
document.querySelectorAll('.art').forEach(playable);

/* ---- Live examples, straight from the catalog ---- */
const scenes = {
  actions: ['loading-button', 'copy-button', 'like-button', 'menu'],
  inputs: ['validated-form', 'checkbox-group'],
  status: ['toast', 'progress-bar'],
  reveal: ['tabs', 'tooltip'],
  'content-changes': ['animated-number', 'animated-list'],
};
// Lone controls get their name beside them.
const named = new Set(['loading-button', 'copy-button', 'menu', 'like-button', 'tooltip']);
const byId = Object.fromEntries(catalog.map((c) => [c.id, c]));

$('#fields').innerHTML = categories.map((category) => `
  <article class="field field--${category.id}">
    <h3><strong>${category.title}.</strong> ${category.intro}</h3>
    <div class="field__stage">
      ${scenes[category.id].map((id) => `<div class="piece piece--${id}">${named.has(id) ? `<span class="piece__name">${byId[id].title}</span>` : ''}${byId[id].html}</div>`).join('')}
    </div>
    <ul class="index">
      ${catalog.filter((c) => c.category === category.id).map((c) => `
        <li><a href="demo/#${c.id}-specimen">
          <span class="index__name">${c.title}</span>
          <span class="index__time" data-token="${c.timing[0][1]}"></span>
        </a></li>`).join('')}
    </ul>
  </article>`).join('');

// Same approach as the demo: run each documented example as written. It is our own text.
const names = Object.keys(mi);
for (const id of Object.values(scenes).flat()) {
  // The menu button sits at the right edge of its card here, so its list hangs from that side.
  if (id === 'menu') document.querySelector('#file-menu').dataset.replyAlign = 'end';
  if (byId[id].js) new Function(...names, byId[id].js)(...names.map((name) => mi[name]));
}

/* ---- Timing: the slow switch multiplies, the slider sets the base ---- */
const defaults = Object.fromEntries(
  ['instant', 'fast', 'base', 'slow', 'slower', 'loop'].map((name) => [name, mi.duration(name)]),
);
const slow = $('#slow');
const base = $('#base');
const thumbTime = mi.createAnimatedNumber($('#thumb-time'), { value: defaults.base, format: (n) => String(Math.round(n)) });

function applyTiming() {
  const factor = slow.checked ? 5 : 1;
  const times = { ...defaults, base: Number(base.value) };
  for (const [name, ms] of Object.entries(times)) {
    root.style.setProperty(`--reply-duration-${name}`, `${ms * factor}ms`);
  }
  document.querySelectorAll('[data-token]').forEach((el) => {
    el.textContent = `${times[el.dataset.token] * factor}ms`;
  });
  thumbTime.set(times.base * factor);
}

/* ---- Accent ---- */
const accents = {
  violet: 'light-dark(#6547c7, #d6caff)',
  green: 'light-dark(#1f7048, #a5e6bf)',
  berry: 'light-dark(#b5276f, #ffb9da)',
  rust: 'light-dark(#a8481a, #ffc6a6)',
};
document.querySelectorAll('[name="accent"]').forEach((input) => {
  input.style.setProperty('--swatch', accents[input.value]);
});

function applyTheme() {
  const accent = accents[$('[name="accent"]:checked').value];
  root.style.setProperty('--reply-color-accent', accent);
  $('#base-out').textContent = `${base.value}ms`;
  base.setAttribute('aria-valuetext', `${base.value} milliseconds`);
  $('#theme-code').textContent = `/* after index.css */
:root {
  --reply-duration-base: ${base.value}ms;
  --reply-color-accent: ${accent};
  --reply-color-on-accent: light-dark(#fff, #28165c);
}`;
}

/* ---- Copy buttons on every code block ---- */
document.querySelectorAll('.code').forEach((block) => {
  const pre = block.querySelector('pre');
  block.insertAdjacentHTML('beforeend', `
    <button type="button" class="reply-button reply-button--quiet reply-copy-button" aria-label="Copy: ${pre.getAttribute('aria-label')}">
      <span class="reply-copy-button__icon" aria-hidden="true"></span>
    </button>`);
  const button = block.querySelector('.reply-copy-button');
  // The theme snippet changes, so read it at the moment of copying.
  if (pre.querySelector('#theme-code')) button.dataset.replyCopyFrom = '#theme-code';
  else button.dataset.replyCopy = pre.textContent;
  mi.createCopyButton(button);
});

/* ---- Easing curves: press to play ---- */
const curves = [
  ['out', 'Entering'],
  ['in', 'Leaving'],
  ['in-out', 'Moving from one place to another'],
  ['spring', 'A small, playful overshoot'],
];
$('#curves').innerHTML = curves.map(([name, use]) => {
  const [x1, y1, x2, y2] = mi.easing(name).match(/-?[\d.]+/g).map(Number);
  const p = (x, y) => `${x * 200} ${130 - y * 100}`;
  return `<li><button type="button" data-ease="${name}">
    <svg viewBox="0 0 200 132" aria-hidden="true"><line x1="0" y1="130" x2="200" y2="130"/><line x1="0" y1="30" x2="200" y2="30"/><path d="M${p(0, 0)}C${p(x1, y1)} ${p(x2, y2)} ${p(1, 1)}"/></svg>
    <span class="curves__track" aria-hidden="true"><span class="curves__dot"></span></span>
    <strong><span class="reply-sr-only">Play </span>${name}</strong><small>${use}</small>
  </button></li>`;
}).join('');
$('#curves').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const dot = button.querySelector('.curves__dot');
  dot.getAnimations().forEach((animation) => animation.cancel());
  // Out at the token's speed, a pause to see where it landed, then back.
  const travel = 'calc(100cqw - 24px) 0';
  // Reduced motion still answers the press: the dot is at the far end for a moment, with no travel.
  if (mi.prefersReducedMotion()) {
    dot.animate([{ translate: travel }, { translate: travel }], 600);
    return;
  }
  const move = mi.duration('slower');
  const total = move * 2 + 400;
  dot.animate([
    { translate: '0 0', offset: 0, easing: mi.easing(button.dataset.ease) },
    { translate: travel, offset: move / total },
    { translate: travel, offset: (move + 400) / total, easing: mi.easing(button.dataset.ease) },
    { translate: '0 0', offset: 1 },
  ], { duration: total });
});

/* ---- Wiring ---- */
mi.createTabs($('#install-tabs'));
slow.addEventListener('change', applyTiming);
base.addEventListener('input', () => { applyTiming(); applyTheme(); });
$('#tuner').addEventListener('change', applyTheme);
// The fields are restored just after the event, so read them on the next tick.
$('#tuner').addEventListener('reset', () => setTimeout(() => { applyTiming(); applyTheme(); }));
$('#tuner').addEventListener('submit', (event) => event.preventDefault());

const reduce = $('#reduce');
reduce.checked = mi.prefersReducedMotion();
reduce.addEventListener('change', () => { root.dataset.replyMotion = reduce.checked ? 'reduce' : 'full'; });

applyTiming();
applyTheme();

$('#press-all').addEventListener('click', () => wave(word, mi.prefersReducedMotion() ? 0 : mi.duration('slower') * 1.6));
// One wave on arrival, to show that the word is alive.
if (!mi.prefersReducedMotion()) setTimeout(() => wave(word, 1100), POP + 200);

setupReplies();
arrive();
setupNight($('#night'));
setupFavicon();
