// What moves on a docs page. The page itself is HTML, made by scripts/build-docs.mjs.
import { setupNight } from '../landing/night.js';
import { color } from './code.js';
import { components } from './content.js';

const $ = (selector, root = document) => root.querySelector(selector);
setupNight($('#night'));

/* ---- The list of pages, on a phone ---- */
const toggle = $('.pages__toggle');
toggle.addEventListener('click', () => toggle.setAttribute('aria-expanded', String(toggle.ariaExpanded !== 'true')));

/* ---- The playground ---- */
const play = $('.play');
if (play) {
  const page = components[play.dataset.page];
  const form = $('form', play);
  const show = (event) => {
    const values = Object.fromEntries(page.knobs.map(({ id, check }) => [id, check ? form.elements[id].checked : form.elements[id].value]));
    $('.preview', play).toggleAttribute('data-fail', Boolean(values.fail));
    if (page.knobs.some((knob) => knob.demoOnly && knob.id === event.target.name)) return; // not part of the code
    const html = page.play(values);
    $('.preview', play).innerHTML = html;
    $('pre code', play).innerHTML = color(html);
  };
  form.reset(); // browsers keep what was chosen before a reload, and the example would not match
  form.addEventListener('input', show);
  form.addEventListener('submit', (event) => event.preventDefault());
}

/* ---- Stand-ins for real work. Nothing is sent. ---- */
const after = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
$('main').addEventListener('reply-action', ({ target, detail }) => {
  detail.waitUntil((async () => {
    if (target.localName === 'reply-dropzone') {
      for (let done = 0; done <= 100 && !detail.signal.aborted; done += 5) { target.progress = done; await after(90); }
      return;
    }
    await after(1400);
    const wrong = target.localName === 'reply-otp-input' && target.value !== '123456'.slice(0, target.length);
    if (wrong || target.closest('[data-fail]')) throw new Error('This example fails on purpose');
  })());
});
$('main').addEventListener('submit', (event) => {
  event.preventDefault();
  const note = event.target.parentElement.querySelector('.sent');
  if (note) note.textContent = `This form would send ${new URLSearchParams(new FormData(event.target))}`;
});

/* ---- Copying ---- */
document.querySelectorAll('.code').forEach((block) => {
  const pre = $('pre', block);
  block.insertAdjacentHTML('beforeend', `<button type="button" class="button button--quiet copy" aria-label="Copy: ${pre.getAttribute('aria-label')}">
    <svg class="ready" viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1"/></svg>
    <svg class="done" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>
  </button><span class="hidden-text" role="status"></span>`);
  const copy = $('.copy', block);
  const status = $('[role=status]', block);
  let timer;
  copy.addEventListener('click', async () => {
    const copied = await navigator.clipboard.writeText(pre.textContent).then(() => true, () => {
      getSelection().selectAllChildren(pre); // ready for the keyboard shortcut
      return false;
    });
    copy.classList.toggle('copied', copied);
    status.textContent = copied ? 'Copied' : 'The code is selected. Copy it with your keyboard.';
    clearTimeout(timer);
    timer = setTimeout(() => { copy.classList.remove('copied'); status.textContent = ''; }, 2000);
  });
});

/* ---- Where you are, in "On this page" ---- */
const links = [...document.querySelectorAll('.toc a')];
const heads = links.map((a) => document.getElementById(a.hash.slice(1)));
const mark = () => {
  const here = heads.findLast((head) => head.getBoundingClientRect().top < 120);
  links.forEach((a) => a.classList.toggle('here', a.hash === `#${here?.id}`));
};
addEventListener('scroll', mark, { passive: true });
mark();
