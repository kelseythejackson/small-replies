// The web components, as people install them. `npm run build:test` bundles this file, and
// scripts/test.mjs runs it: it provides pressKey(), so the keyboard tests fail in a page you open yourself.
import axe from 'axe-core';
import 'small-replies/elements';
import { $, eq, finish, fixture, ok, sleep, soon, test } from './harness.js';

const root = document.documentElement;
/** Puts markup in the page and returns its first web component, ready to use. */
async function show(html) {
  fixture.innerHTML = html;
  const el = $('reply-button, reply-like-button');
  await el.updateComplete;
  return el;
}
const inner = (el) => el.shadowRoot.querySelector('button');
const part = (el, selector) => el.shadowRoot.querySelector(selector);
const listen = (el, type, act = () => {}) => {
  const events = [];
  el.addEventListener(type, (event) => { events.push(event); act(event); });
  return events;
};
async function accessible(el) {
  // A message that is still fading in has too little contrast, which a slow machine can catch.
  el.shadowRoot.getAnimations().forEach((animation) => animation.finish());
  const { violations } = await axe.run(el);
  eq(violations.map(({ id }) => id).join(), '', 'accessibility problems');
}
async function withMotion(value, check) {
  root.dataset.replyMotion = value;
  try { await check(); } finally { delete root.dataset.replyMotion; }
}

/* ---- Button ---- */

await test('button: uses the library styles and the tokens of the page', async () => {
  const el = await show('<reply-button style="--reply-color-accent: rgb(1, 2, 3)">Save</reply-button>');
  eq(getComputedStyle(inner(el)).minHeight, '44px', 'height');
  eq(getComputedStyle(inner(el)).backgroundColor, 'rgb(1, 2, 3)', 'accent');
});

await test('button: attributes choose the variant', async () => {
  const el = await show('<reply-button quiet danger>Delete</reply-button>');
  ok(inner(el).matches('.reply-button--quiet.reply-button--danger'), 'both classes');
  el.quiet = false; await el.updateComplete;
  ok(!inner(el).matches('.reply-button--quiet') && !el.hasAttribute('quiet'), 'quiet removed');
});

await test('button: has a name, also with only an icon', async () => {
  await accessible(await show('<reply-button>Save</reply-button>'));
  const el = await show('<reply-button label="Close"><svg aria-hidden="true"></svg></reply-button>');
  eq(inner(el).getAttribute('aria-label'), 'Close', 'name');
  await accessible(el);
});

await test('button: Enter and Space press it, with a ripple', () => withMotion('full', async () => {
  const el = await show('<reply-button ripple>Save</reply-button>');
  const presses = listen(fixture, 'reply-press');
  el.focus();
  eq(el.shadowRoot.activeElement, inner(el), 'focus');
  for (const key of ['Enter', 'Space']) {
    await soon(() => ok(!part(el, '.ripple'), 'no ripple before'));
    let rippled = false;
    const watch = new MutationObserver(() => { rippled ||= Boolean(part(el, '.ripple')); });
    watch.observe(inner(el), { childList: true });
    await window.pressKey(key);
    await soon(() => ok(rippled, `${key}: ripple`));
    watch.disconnect();
  }
  await soon(() => eq(presses.map((event) => event.detail.input).join(), 'keyboard,keyboard', 'presses'));
  await soon(() => ok(!part(el, '.ripple'), 'the ripple is removed'));
}));

await test('button: the ripple starts under the pointer and covers the button', () => withMotion('full', async () => {
  const el = await show('<reply-button ripple>Save changes</reply-button>');
  const box = inner(el).getBoundingClientRect();
  const down = (button) => inner(el).dispatchEvent(new PointerEvent('pointerdown', { button, clientX: box.left + 10, clientY: box.top + 12, bubbles: true }));
  down(2); ok(!part(el, '.ripple'), 'not for the right button');
  down(0);
  const { left, top, width } = part(el, '.ripple').style;
  eq(Math.round(parseFloat(left) + parseFloat(width) / 2), 10, 'middle, x');
  eq(Math.round(parseFloat(top) + parseFloat(width) / 2), 12, 'middle, y');
  ok(parseFloat(width) / 2 >= box.width - 12, 'reaches the other side');
}));

await test('button: no ripple with reduced motion, or without the attribute', async () => {
  const down = (el) => inner(el).dispatchEvent(new PointerEvent('pointerdown', { button: 0, bubbles: true }));
  await withMotion('reduce', async () => { const el = await show('<reply-button ripple>Save</reply-button>'); down(el); ok(!part(el, '.ripple'), 'reduced'); });
  await withMotion('full', async () => { const el = await show('<reply-button>Save</reply-button>'); down(el); ok(!part(el, '.ripple'), 'no attribute'); });
});

await test('button: submits and resets its form, unless reply-press is canceled', async () => {
  const el = await show('<form><input name="a" value="1"><reply-button type="submit">Go</reply-button></form>');
  const form = $('form');
  const submits = listen(form, 'submit', (event) => event.preventDefault());
  el.click(); eq(submits.length, 1, 'submitted');
  form.addEventListener('reply-press', (event) => event.preventDefault(), { once: true });
  el.click(); eq(submits.length, 1, 'canceled');
  form.elements.a.value = '2';
  el.type = 'reset'; el.click(); eq(form.elements.a.value, '1', 'reset');
  el.type = 'button'; el.click(); eq(submits.length, 1, 'a plain button does not submit');
});

await test('button: disabled by itself or by its fieldset', async () => {
  const el = await show('<form><fieldset><reply-button disabled>Go</reply-button></fieldset></form>');
  const presses = listen(el, 'reply-press');
  el.click();
  el.disabled = false; await el.updateComplete;
  $('fieldset').disabled = true;
  await soon(() => ok(inner(el).disabled, 'follows the fieldset'));
  el.click(); eq(presses.length, 0, 'presses');
  $('fieldset').disabled = false;
  await soon(() => ok(!inner(el).disabled, 'on again'));
  el.click(); eq(presses.length, 1, 'presses');
});

/* ---- Like button ---- */

const count = (el) => part(el, '.reply-like-button__count').textContent;
const state = (el) => `${el.liked} ${count(el)}`;

await test('like button: starts from its attributes', async () => {
  const el = await show('<reply-like-button count="5" liked></reply-like-button>');
  eq(state(el), 'true 5', 'state');
  await accessible(el);
  eq(state(await show('<reply-like-button count="5"></reply-like-button>')), 'false 5', 'not liked');
});

await test('like button: likes at once, and keeps it when saving works', async () => {
  const el = await show('<reply-like-button count="5"></reply-like-button>');
  let saved;
  const changes = listen(fixture, 'reply-change', (event) => event.detail.waitUntil(new Promise((resolve) => { saved = resolve; })));
  inner(el).click();
  eq(state(el), 'true 6', 'before it is saved');
  eq(changes[0].detail.liked, true, 'event');
  saved(); await sleep(20);
  eq(state(el), 'true 6', 'after');
  inner(el).click(); eq(state(el), 'false 5', 'unliked');
});

await test('like button: rolls back when saving fails, and says so', async () => {
  const el = await show('<reply-like-button count="5"></reply-like-button>');
  el.messages = { error: 'Not saved' };
  el.remove(); fixture.append(el); await el.updateComplete; // texts are read at setup
  const errors = listen(el, 'reply-error', (event) => event.preventDefault());
  listen(el, 'reply-change', (event) => event.detail.waitUntil(Promise.reject(new Error('Offline'))));
  inner(el).click();
  eq(state(el), 'true 6', 'liked first');
  await soon(() => eq(state(el), 'false 5', 'rolled back'));
  eq(errors[0].detail.error.message, 'Offline', 'event');
  const note = part(el, '.reply-error');
  eq(note.textContent, 'Not saved', 'message');
  eq(inner(el).getAttribute('aria-describedby'), note.id, 'linked to the button');
  await soon(() => ok([...document.querySelectorAll('[aria-live="assertive"]')].some((one) => one.textContent.includes('Not saved')), 'announced'));
  await accessible(el);
});

await test('like button: follows its properties', async () => {
  const el = await show('<reply-like-button count="5"></reply-like-button>');
  const changes = listen(el, 'reply-change');
  el.count = 9; await el.updateComplete; eq(state(el), 'false 9', 'count');
  el.liked = true; await el.updateComplete; eq(state(el), 'true 10', 'liked');
  eq(changes.length, 0, 'no events for changes from code');
});

await test('like button: keeps its state and works once after a move', async () => {
  const el = await show('<reply-like-button count="5"></reply-like-button>');
  const changes = listen(el, 'reply-change');
  inner(el).click();
  el.remove(); inner(el).click(); eq(changes.length, 1, 'off the page it does nothing');
  fixture.append(el); await el.updateComplete;
  eq(state(el), 'true 6', 'state');
  inner(el).click(); eq(changes.length, 2, 'one event per click'); eq(state(el), 'false 5', 'unliked');
  el.remove(); el.count = 20; el.liked = true; await el.updateComplete;
  fixture.append(el); await el.updateComplete;
  eq(state(el), 'true 20', 'set while off the page');
});

finish();
