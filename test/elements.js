// The web components, as people install them. `npm run build:test` bundles this file, and
// scripts/test.mjs runs it: it provides pressKey(), so the keyboard tests fail in a page you open yourself.
import axe from 'axe-core';
import 'small-replies/elements';
import { $, eq, finish, fixture, ok, sleep, soon, test } from './harness.js';

const root = document.documentElement;
/** Puts markup in the page and returns its first web component, ready to use. */
async function show(html) {
  fixture.innerHTML = html;
  const el = [...fixture.querySelectorAll('*')].find((one) => one.updateComplete);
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
  // Spinners never end, so they go on.
  for (const { shadowRoot } of [el, ...el.querySelectorAll('*')]) {
    shadowRoot?.getAnimations().filter((one) => one.effect.getComputedTiming().endTime !== Infinity).forEach((one) => one.finish());
  }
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
  el.messages = { error: 'Not saved' }; await el.updateComplete; // also after it is set up
  eq(state(el), 'false 5', 'state kept');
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

await test('like button: focus() and click() reach the native button', async () => {
  const el = await show('<reply-like-button count="5"></reply-like-button>');
  el.focus(); eq(el.shadowRoot.activeElement, inner(el), 'focus');
  el.click(); eq(state(el), 'true 6', 'liked');
});

/* ---- Loading button ---- */

/** Collects every data-state from now on, as a slow machine can miss a short one. */
function statesOf(el) {
  const states = [];
  new MutationObserver((records) => records.forEach(() => states.push(inner(el).dataset.state)))
    .observe(inner(el), { attributeFilter: ['data-state'] });
  return states;
}

const quick = 'delay="0" min-duration="0" reset-after="60"';
const announced = (text) => soon(() => ok([...document.querySelectorAll('[aria-live]')].some((one) => one.textContent.includes(text)), `announced: ${text}`));

await test('loading button: shows loading, then success, and keeps focus', async () => {
  const el = await show(`<reply-loading-button ${quick}>Publish</reply-loading-button>`);
  el.messages = { success: 'Post published' }; await el.updateComplete;
  let done;
  const actions = listen(fixture, 'reply-action', (event) => event.detail.waitUntil(new Promise((resolve) => { done = resolve; })));
  el.focus(); await window.pressKey('Enter');
  await soon(() => eq(inner(el).dataset.state, 'loading', 'state'));
  eq(inner(el).getAttribute('aria-disabled'), 'true', 'inactive'); eq(el.shadowRoot.activeElement, inner(el), 'focus');
  el.click(); eq(actions.length, 1, 'a second press does nothing');
  await accessible(el);
  const states = statesOf(el);
  done();
  await announced('Post published');
  await soon(() => eq(states.join(), 'success,idle', 'then back to the label'));
});

await test('loading button: shows a message when the work fails', async () => {
  const el = await show(`<reply-loading-button ${quick}>Publish</reply-loading-button>`);
  const errors = listen(el, 'reply-error', (event) => event.preventDefault());
  el.addEventListener('reply-action', (event) => event.detail.waitUntil(Promise.reject(new Error('Offline'))), { once: true });
  el.click();
  await soon(() => ok(part(el, '.reply-error'), 'message'));
  eq(errors[0].detail.error.message, 'Offline', 'event');
  await accessible(el);
  await soon(() => eq(inner(el).dataset.state, 'idle', 'ready again'));
  el.click(); ok(!part(el, '.reply-error'), 'the next try clears it');
});

await test('loading button: track() follows a promise and its result', async () => {
  fixture.innerHTML = `<reply-loading-button ${quick}>Publish</reply-loading-button>`;
  const el = fixture.firstChild; // not ready yet
  el.track(Promise.resolve({ state: 'error', message: 'Taken' }));
  await soon(() => eq(part(el, '.reply-error')?.textContent, 'Taken', 'message'));
});

await test('loading button: keeps loading when a framework passes the same texts again', async () => {
  const el = await show(`<reply-loading-button ${quick}>Publish</reply-loading-button>`);
  el.messages = { success: 'Sent' }; await el.updateComplete;
  el.track(new Promise(() => {}));
  await soon(() => eq(inner(el).dataset.state, 'loading', 'state'));
  el.messages = { success: 'Sent' }; el.quiet = true; await el.updateComplete;
  eq(inner(el).dataset.state, 'loading', 'state');
  ok(inner(el).matches('.reply-button--quiet'), 'variant');
});

/* ---- Copy button ---- */

/** Stands in for the clipboard, which test browsers may block. */
async function withClipboard(writeText, check) {
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
  try { await check(); } finally { delete navigator.clipboard; }
}

await test('copy button: copies its text, also after a change', async () => {
  const copied = [];
  await withClipboard(async (text) => { copied.push(text); }, async () => {
    const el = await show('<reply-copy-button text="one" reset-after="60">Copy link</reply-copy-button>');
    await accessible(el);
    const states = statesOf(el);
    el.click();
    await announced('Copied to clipboard');
    await soon(() => eq(states.join(), 'copied,idle', 'then back to the label'));
    el.text = 'two'; await el.copy();
    eq(copied.join(), 'one,two', 'clipboard');
  });
});

await test('copy button: copies from an element in the page', async () => {
  const copied = [];
  await withClipboard(async (text) => { copied.push(text); }, async () => {
    await show('<code id="code">npm i</code><reply-copy-button from="#code"></reply-copy-button>');
    $('#code').textContent = 'npm ci';
    await $('reply-copy-button').copy();
    eq(copied.join(), 'npm ci', 'clipboard');
  });
});

await test('copy button: says so when it is blocked', () => withClipboard(() => Promise.reject(new Error('No')), async () => {
  const el = await show('<reply-copy-button text="one"></reply-copy-button>');
  await el.copy();
  eq(inner(el).dataset.state, 'error', 'state'); ok(part(el, '.reply-error').textContent, 'message');
  await accessible(el);
}));

/* ---- Progress bar ---- */

await test('progress bar: unknown without a value, then follows it to the end', async () => {
  const el = await show('<reply-progress-bar label="Uploading"></reply-progress-bar>');
  const bar = part(el, '[role=progressbar]');
  const now = () => `${bar.dataset.state} ${bar.getAttribute('aria-valuenow')}`;
  eq(now(), 'indeterminate null', 'no value');
  await accessible(el);
  el.messages = { complete: 'Uploaded' };
  el.value = 40; await el.updateComplete; eq(now(), 'active 40', 'part');
  el.setAttribute('value', '100'); await el.updateComplete; eq(now(), 'complete 100', 'end');
  await announced('Uploaded');
  el.removeAttribute('value'); await el.updateComplete; eq(now(), 'indeterminate null', 'removed');
  ok(el.getBoundingClientRect().height >= 8, 'takes up room');
});

/* ---- Notification badge ---- */

await test('notification badge: names the button it is in, and leaves no gap at 0', async () => {
  const el = await show('<button type="button" class="reply-button"><reply-notification-badge count="3"></reply-notification-badge></button>');
  await accessible(fixture); // fails if the button has no name
  const badge = part(el, '.reply-notification-badge');
  eq(badge.textContent, '3 3 new', 'texts'); ok(!badge.hidden, 'shown');
  const button = $('button'); button.prepend('Inbox');
  const wide = button.offsetWidth;
  el.count = 0; await soon(() => ok(badge.hidden, 'hides'));
  await soon(() => ok(button.offsetWidth < wide, 'collapses'));
  const narrow = button.offsetWidth; ok(narrow < wide, 'smaller');
  eq(el.dataset.state, 'empty', 'state');
  el.count = 1; await el.updateComplete; ok(el.offsetWidth >= 20, 'back at once');
  el.count = 0; await soon(() => eq(button.offsetWidth, narrow, 'hides again'));
  el.remove(); eq(button.offsetWidth, narrow, 'no gap');
});

await test('notification badge: max and texts', async () => {
  const el = await show('<reply-notification-badge count="12" max="9"></reply-notification-badge>');
  const texts = () => part(el, '.reply-notification-badge').textContent;
  eq(texts(), '9+ 12 new', 'max');
  el.messages = { label: (n) => `${n} neu` }; await el.updateComplete; eq(texts(), '9+ 12 neu', 'text');
  el.messages = { label: (n) => `${n} nuevos` }; el.count = 13; await el.updateComplete; eq(texts(), '9+ 13 nuevos', 'the newest function');
  el.removeAttribute('max'); await el.updateComplete; eq(texts(), '13 13 nuevos', 'default max');
});

/* ---- Animated number ---- */

await test('animated number: counts for the eyes, and gives screen readers the result', () => withMotion('full', async () => {
  const el = await show('<reply-animated-number value="1"></reply-animated-number>');
  const [visible, spoken] = part(el, '.reply-animated-number').children;
  eq(visible.textContent, '1', 'start');
  el.value = 1000; await el.updateComplete;
  eq(spoken.textContent, (1000).toLocaleString('en'), 'spoken at once'); ok(visible.textContent !== spoken.textContent, 'still counting');
  await soon(() => eq(visible.textContent, spoken.textContent, 'arrives'));
}));

await test('animated number: no counting with reduced motion, and its own format', () => withMotion('reduce', async () => {
  const el = await show('<reply-animated-number value="1"></reply-animated-number>');
  const visible = () => part(el, '.reply-animated-number').firstChild.textContent;
  el.value = 50; await el.updateComplete; eq(visible(), '50', 'at once');
  el.format = (n) => `€${n}`; await el.updateComplete; eq(visible(), '€50', 'format');
}));

finish();
