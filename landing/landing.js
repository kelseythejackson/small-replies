import { setupNight } from './night.js';
import { setupFavicon } from './favicon.js';
import { setupBackground } from './background.js?v=2';
import { drawHeap, drawWord, playable, shapes, wave } from './bits.js?v=2';
import { prefersReducedMotion } from './motion.js';

const $ = (selector) => document.querySelector(selector);

/* ---- Illustration ---- */
const word = $('#word');
const heap = $('#heap');
const small = matchMedia('(max-width: 700px)');
const drawFooter = () => drawHeap(heap, small.matches ? 640 : 1500);
drawFooter();
small.addEventListener('change', drawFooter);
document.querySelectorAll('[data-shape]').forEach((svg) => {
  svg.setAttribute('viewBox', '-32 -26 64 52');
  svg.innerHTML = `<g class="bit">${shapes[svg.dataset.shape]}</g>`;
});
document.querySelectorAll('.art').forEach(playable);
const background = setupBackground($('#backdrop'), $('.hero'), $('#pause'));

/* ---- The components. This stands in for real work. ---- */
const after = (ms, fn = () => {}) => new Promise((resolve, reject) => {
  setTimeout(() => { try { resolve(fn()); } catch (error) { reject(error); } }, ms);
});
/* The same work behind both buttons at the top. Nothing is really sent. */
const sent = { plain: 0, reply: 0 };
const send = (side) => after(2000, () => {
  sent[side] += 1;
  $(`#${side}-sent`).textContent = sent[side];
  $(`#${side}-sent + span`).textContent = sent[side] === 1 ? 'invite sent' : 'invites sent';
});
let waiting = 0;
$('#plain').addEventListener('click', async () => {
  waiting += 1;
  if (waiting > 1) $('#plain-says').textContent = `Nothing told you to wait, so now ${waiting} are on their way.`;
  await send('plain');
  waiting -= 1;
  if (!waiting) $('#plain-says').textContent = sent.plain > 1 ? `Your friend got ${sent.plain} invites.` : 'It was sent. The button never said so.';
});
$('#reply').addEventListener('reply-action', (event) => {
  background.hush();
  $('#reply-says').textContent = 'It shows it is working, and ignores extra presses.';
  event.detail.waitUntil(send('reply').then(() => {
    $('#reply-says').textContent = 'One press, one invite, and you saw it happen.';
    background.wave($('#reply'));
  }));
});
for (const button of ['#complete', '#tried']) $(button).addEventListener('reply-action', (event) => event.detail.waitUntil(after(1600)));
$('#code').addEventListener('reply-action', (event) => event.detail.waitUntil(after(1200, () => {
  if ($('#code').value !== '123456') throw new Error('This page only takes 123456');
})));
$('#zone').addEventListener('reply-action', (event) => {
  const zone = $('#zone');
  const { signal, waitUntil } = event.detail;
  zone.progress = 0;
  waitUntil((async () => {
    while (zone.progress < 100 && !signal.aborted) {
      await after(110);
      if (!signal.aborted) zone.progress += 5;
    }
  })());
});

/* ---- Color and size ---- */
const accents = {
  violet: 'light-dark(#6547c7, #d6caff)',
  green: 'light-dark(#1f7048, #a5e6bf)',
  berry: 'light-dark(#b5276f, #ffb9da)',
  rust: 'light-dark(#a8481a, #ffc6a6)',
};
document.querySelectorAll('[name="accent"]').forEach((input) => input.style.setProperty('--swatch', accents[input.value]));
// The code people copy is the code this page uses.
const theme = document.head.appendChild(document.createElement('style'));
function applyTheme() {
  const size = `${$('#size').value}px`;
  $('#size-out').textContent = size;
  $('#theme-code').textContent = theme.textContent = `:root {
  --reply-accent: ${accents[$('[name="accent"]:checked').value]};
  --reply-size: ${size};
}
reply-complete-button {
  --reply-surface: var(--reply-accent);
  --reply-text: light-dark(#ffffff, #28165c);
}`;
}
$('#tuner').addEventListener('input', applyTheme);
$('#tuner').addEventListener('reset', () => setTimeout(applyTheme)); // the fields change just after the event
$('#tuner').addEventListener('submit', (event) => event.preventDefault());
applyTheme();

/* ---- How to install ---- */
const ways = {
  npm: 'npm install small-replies',
  script: '<script type="module" src="https://cdn.jsdelivr.net/npm/small-replies@0.8.0/dist/small-replies.min.js"></script>',
};
$('#get').addEventListener('change', (event) => { $('#get code').textContent = ways[event.target.value]; });

/* ---- Copy buttons on every code block ---- */
document.querySelectorAll('.code').forEach((block) => {
  const pre = block.querySelector('pre');
  block.insertAdjacentHTML('beforeend', `
    <button type="button" class="button button--quiet copy" aria-label="Copy: ${pre.getAttribute('aria-label')}">
      <svg class="ready" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1"/></svg>
      <svg class="done" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
    </button><span class="hidden-text" role="status"></span>`);
  const button = block.querySelector('.copy');
  const status = block.querySelector('[role=status]');
  let timer;
  button.addEventListener('click', async () => {
    let copied = true;
    try { await navigator.clipboard.writeText(pre.textContent); } catch {
      copied = false;
      getSelection().selectAllChildren(pre); // ready for the keyboard shortcut
    }
    button.classList.toggle('copied', copied);
    status.textContent = copied ? 'Copied' : 'The code is selected. Copy it with your keyboard.';
    clearTimeout(timer);
    timer = setTimeout(() => { button.classList.remove('copied'); status.textContent = ''; }, 2000);
  });
});

/* ---- The easter egg: the switch beside the name, or typing "click" ---- */
const box = $('#word-box');
function openWord() {
  if (box.open) return;
  drawWord(word, small.matches ? 'tap' : 'click'); // the right verb for the device
  word.querySelectorAll('.bit').forEach((bit) => bit.style.setProperty('--x', (bit.dataset.x / word.viewBox.baseVal.width).toFixed(2)));
  $('#egg').classList.add('on');
  box.showModal();
  // One wave after the controls pop in, to show that they are alive
  if (!prefersReducedMotion()) setTimeout(() => { if (box.open) wave(word, 1100); }, 1500);
}
$('#egg').addEventListener('click', openWord);
$('#press-all').addEventListener('click', () => wave(word, prefersReducedMotion() ? 0 : 800));
$('#word-close').addEventListener('click', () => box.close());
box.addEventListener('click', (event) => { if (event.target === box) box.close(); }); // outside the box
box.addEventListener('close', () => $('#egg').classList.remove('on'));
let typed = '';
document.addEventListener('keydown', ({ target, key }) => {
  if (key.length > 1 || target.closest('input, reply-otp-input')) return;
  typed = (typed + key.toLowerCase()).slice(-5);
  if (typed === 'click') openWord();
});

setupNight($('#night'));
setupFavicon();
