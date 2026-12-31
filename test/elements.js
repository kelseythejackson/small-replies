// The web components, as people install them. `npm run build:test` bundles this file, and
// scripts/test.mjs runs it: it provides pressKey(), so the keyboard tests fail in a page you open yourself.
import axe from 'axe-core';
import { announce, createToaster } from 'small-replies';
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

/* ---- Menu button and its items ---- */

const dots = '<svg slot="button" aria-hidden="true" width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="1.5"/></svg>';
const actions = `<reply-menu-item value="rename">Rename</reply-menu-item><reply-menu-item value="move" disabled>Move to…</reply-menu-item><hr>
  <reply-menu-item id="remove"><svg slot="start" aria-hidden="true" width="16" height="16"></svg>Delete</reply-menu-item>`;
const menuButton = (attributes = '', button = '<span slot="button">Actions</span>') => show(`<reply-menu-button ${attributes}>${button}${actions}</reply-menu-button>`);
const list = (el) => part(el, '.reply-menu__list');
const focusOn = (text) => soon(() => eq(document.activeElement.textContent.trim(), text, 'focus'));

await test('menu button: opens in place, with styles, roles and names', async () => {
  const el = await menuButton();
  await accessible(el);
  eq(getComputedStyle(list(el)).visibility, 'hidden', 'closed');
  await el.show();
  ok(el.open && list(el).matches(':popover-open'), 'open');
  await soon(() => eq(getComputedStyle(list(el)).opacity, '1', 'faded in'));
  await focusOn('Rename');
  const [button, box] = [inner(el), list(el)].map((one) => one.getBoundingClientRect());
  ok(Math.abs(box.left - button.left) <= 1 && box.top >= button.bottom, 'under the button');
  eq(getComputedStyle(document.activeElement).minHeight, '36px', 'item');
  ok(getComputedStyle(document.activeElement).backgroundColor !== 'rgba(0, 0, 0, 0)', 'highlight');
  await accessible(el);
  await el.hide(); ok(!el.open, 'closed again');
});

await test('menu button: keys move, choose and close', async () => {
  const el = await menuButton();
  const chosen = listen(fixture, 'reply-select');
  el.focus();
  await window.pressKey('ArrowUp'); await focusOn('Delete');
  await window.pressKey('ArrowDown'); await focusOn('Rename');
  await window.pressKey('ArrowDown'); await focusOn('Move to…');
  await window.pressKey('Enter'); await sleep(20);
  ok(el.open, 'a disabled item does nothing'); eq(chosen.length, 0, 'events');
  await window.pressKey('d'); await focusOn('Delete');
  await window.pressKey('Enter');
  await soon(() => eq(chosen.map(({ detail }) => `${detail.value} ${detail.item.id}`).join(), 'Delete remove', 'its text, without a value'));
  await sleep(20);
  ok(!el.open, 'closed, and Enter did not open it again'); ok(document.activeElement === el, 'focus is back');
  await window.pressKey('Enter'); await focusOn('Rename');
  await window.pressKey('Space');
  await soon(() => eq(chosen[1]?.detail.value, 'rename', 'Space'));
  await sleep(20); ok(!el.open, 'closed');
  await window.pressKey('ArrowDown'); await focusOn('Rename');
  await window.pressKey('Escape'); await soon(() => ok(!el.open, 'Escape')); eq(chosen.length, 2, 'no event');
});

await test('menu button: the pointer chooses, and a press outside closes', async () => {
  const el = await menuButton();
  const chosen = listen(el, 'reply-select');
  inner(el).click(); ok(el.open, 'opens');
  const press = (on) => { on.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, composed: true })); on.click(); };
  press(el.querySelector('[disabled]')); ok(el.open && !chosen.length, 'disabled');
  press(el.querySelector('reply-menu-item')); eq(chosen[0].detail.value, 'rename', 'chosen'); ok(!el.open, 'closes');
  await el.show();
  document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); ok(!el.open, 'outside');
});

await test('menu button: is closed before the item hears its click, which can cancel the choice', async () => {
  const el = await menuButton();
  const chosen = listen(el, 'reply-select');
  const heard = [];
  $('#remove').addEventListener('click', (event) => { heard.push(`${el.open} ${document.activeElement === el}`); event.preventDefault(); });
  await el.show(); $('#remove').click();
  eq(heard.join(), 'false true', 'open and focus'); eq(chosen.length, 0, 'canceled');
});

await test('menu button: only an icon, small, and disabled', async () => {
  const el = await menuButton('quiet size="s" label="More actions"', dots);
  eq(inner(el).getAttribute('aria-label'), 'More actions', 'name');
  eq(`${inner(el).offsetWidth}x${inner(el).offsetHeight}`, '32x32', 'size');
  await accessible(el);
  await el.show(); el.disabled = true; await el.updateComplete;
  ok(!el.open && inner(el).disabled, 'closes');
  await el.show(); ok(!el.open, 'stays closed');
});

await test('menu button: takes items that arrive while it is open, and works in shadow DOM', async () => {
  fixture.innerHTML = '<div></div>';
  const outer = $('div').attachShadow({ mode: 'open' });
  outer.innerHTML = `<reply-menu-button><span slot="button">Actions</span>${actions}</reply-menu-button>`;
  const el = outer.firstChild;
  await el.show();
  el.insertAdjacentHTML('beforeend', '<reply-menu-item>Archive</reply-menu-item>');
  await window.pressKey('End');
  await soon(() => eq(outer.activeElement.textContent, 'Archive', 'reached'));
  await window.pressKey('ArrowUp'); await soon(() => eq(outer.activeElement.id, 'remove', 'and back'));
});

/* ---- Parents with children: tabs, accordion, segmented control and dialog ---- */

const details = (events, ...keys) => events.map(({ detail }) => keys.map((key) => detail[key]).join(' ')).join();
const ready = async (el) => { await Promise.all([...el.children].map((one) => one.updateComplete)); await el.updateComplete; return el; };

const tab = (name) => `<reply-tab slot="tab">${name}</reply-tab>`;
const tabs = (...names) => `${names.map(tab).join('')}${names.map((name) => `<reply-tab-panel><p>${name} panel</p></reply-tab-panel>`).join('')}`;
const showTabs = async (attributes, inside) => ready(await show(`<reply-tabs label="Project" ${attributes}>${inside}</reply-tabs>`));
const openPanels = (el) => [...el.children].filter((one) => one.localName === 'reply-tab-panel' && getComputedStyle(one).display !== 'none').map((one) => one.textContent).join();
const selected = (el) => [...el.children].filter((one) => one.selected).map((one) => one.textContent).join();

await test('tabs: start from the selected one, with roles, names and the line under it', async () => {
  const el = await showTabs('', tabs('a', 'bbbb').replace('<reply-tab slot="tab">b', '<reply-tab slot="tab" selected>b'));
  eq(openPanels(el), 'bbbb panel', 'open'); eq(selected(el), 'bbbb', 'selected'); eq(el.selectedIndex, 1, 'index');
  ok(document.getElementById(el.children[1].getAttribute('aria-controls')) === el.children[3], 'linked');
  await soon(() => {
    const [line, chosen] = [part(el, '.reply-tabs__indicator'), el.children[1]].map((one) => one.getBoundingClientRect());
    ok(Math.abs(line.left - chosen.left) < 1 && Math.abs(line.width - chosen.width) < 1, `line: ${line.left} ${line.width}, tab: ${chosen.left} ${chosen.width}`);
  });
  await accessible(el);
  eq(openPanels(await showTabs('', tabs('a', 'b'))), 'a panel', 'the first, without a selected one');
});

await test('tabs: keys and presses choose, with an event. Code does without', async () => {
  const el = await showTabs('', tabs('a', 'b', 'c'));
  const chosen = listen(fixture, 'reply-select');
  el.children[0].focus();
  await window.pressKey('ArrowRight');
  await soon(() => eq(openPanels(el), 'b panel', 'after the key'));
  eq(document.activeElement.textContent, 'b', 'focus'); eq(selected(el), 'b', 'selected');
  el.children[0].click(); eq(openPanels(el), 'a panel', 'after a press');
  eq(details(chosen, 'value', 'index'), 'b 1,a 0', 'events');
  el.children[2].selected = true; await ready(el);
  eq(openPanels(el), 'c panel', 'from code'); eq(selected(el), 'c', 'only one'); eq(chosen.length, 2, 'no event');
});

await test('tabs: may come and go, and the chosen one stays', async () => {
  const el = await showTabs('', tabs('a', 'b'));
  el.children[1].selected = true; await ready(el);
  el.children[1].insertAdjacentHTML('afterend', tab('c'));
  el.insertAdjacentHTML('beforeend', '<reply-tab-panel>c panel</reply-tab-panel>');
  await soon(() => eq(el.querySelectorAll('[role="tab"]').length, 3, 'tabs'));
  eq(openPanels(el), 'b panel', 'still open');
  el.children[2].click(); eq(openPanels(el), 'c panel', 'the new one');
  el.querySelector('reply-tab').remove(); el.querySelector('reply-tab-panel').remove();
  await soon(() => eq(el.selectedIndex, 1, 'index'));
  eq(openPanels(el), 'c panel', 'after removing another');
  const parent = el.parentNode; el.remove(); parent.append(el); await ready(el);
  el.children[0].click(); eq(openPanels(el), 'b panel', 'after moving');
});

await test('tabs: nested ones do not mix', async () => {
  const el = await showTabs('', tabs('a', 'b'));
  el.querySelector('reply-tab-panel').innerHTML = `<reply-tabs label="Inside">${tabs('x', 'y')}</reply-tabs>`;
  const nested = await ready(el.querySelector('reply-tabs'));
  nested.children[1].click();
  eq(openPanels(nested), 'y panel', 'inside'); eq(el.selectedIndex, 0, 'outside');
});

const section = (name, attributes = '') => `<reply-accordion-item ${attributes}><span slot="summary">${name}</span><p>About ${name}</p></reply-accordion-item>`;
const showSections = async (attributes, inside) => ready(await show(`<reply-accordion ${attributes}>${inside}</reply-accordion>`));
const openSections = (el) => [...el.children].filter((one) => { eq(inner(one).getAttribute('aria-expanded'), String(one.open), 'state'); return one.open; }).map((one) => one.firstChild.textContent).join();

await test('accordion: opens and closes, with an event for people only', async () => {
  const el = await showSections('heading-level="2"', section('a', 'open') + section('b'));
  const heard = [listen(fixture, 'reply-open'), listen(fixture, 'reply-close')];
  const [a, b] = el.children;
  eq(openSections(el), 'a', 'at first'); ok(part(b, '.reply-accordion__panel').inert, 'closed content is inert');
  eq(part(a, '[role="heading"]').getAttribute('aria-level'), '2', 'heading level');
  await accessible(el);
  b.focus(); await window.pressKey('Enter');
  await soon(() => eq(openSections(el), 'a,b', 'both'));
  inner(a).click(); eq(openSections(el), 'b', 'one closed');
  eq(`${heard[0].length} ${heard[1].length}`, '1 1', 'events'); eq(`${heard[0][0].detail.open} ${heard[1][0].detail.open}`, 'true false', 'details');
  a.open = true; await a.updateComplete; eq(openSections(el), 'a,b', 'from code'); eq(heard[0].length, 1, 'no event');
});

await test('accordion: single keeps one open, also with sections added later', async () => {
  const el = await showSections('single', section('a', 'open') + section('b'));
  inner(el.children[1]).click(); await ready(el); eq(openSections(el), 'b', 'pressed');
  inner(el.children[0]).click(); el.children[1].open = true; await ready(el); eq(openSections(el), 'b', 'the last change wins');
  el.insertAdjacentHTML('beforeend', section('c')); await ready(el);
  el.children[2].open = true; await ready(el); await ready(el); eq(openSections(el), 'c', 'added');
  const [item] = el.children; item.remove(); item.open = true; await sleep(0); el.append(item); await ready(el); await ready(el);
  eq(openSections(el), 'a', 'changed while off the page');
});

const segments = '<reply-segment value="day" checked>Day</reply-segment><reply-segment value="week">Week</reply-segment><reply-segment value="month" disabled>Month</reply-segment>';
const showSegments = async (around = (html) => html, attributes = '') => {
  fixture.innerHTML = around(`<reply-segmented-control label="View" name="view" ${attributes}>${segments}</reply-segmented-control>`);
  return ready($('reply-segmented-control'));
};
const sent = () => new FormData($('form')).get('view');
const form = (html) => `<form>${html}<button>Go</button></form>`;

await test('segmented control: is a named group of radios in its form', async () => {
  const el = await showSegments(form);
  await accessible(el);
  eq(`${el.value} ${sent()}`, 'day day', 'at first');
  const heard = [];
  for (const type of ['input', 'change']) fixture.addEventListener(type, () => heard.push(`${type} ${el.value} ${sent()}`), { once: true });
  el.focus(); eq(el.shadowRoot.activeElement.value, 'day', 'focus is on the chosen one');
  await window.pressKey('ArrowRight');
  await soon(() => eq(heard.join(), 'input week week,change week week', 'events'));
  const [highlight, option] = [part(el, '.reply-segmented-control__indicator'), el.shadowRoot.querySelectorAll('label')[1]];
  await soon(() => ok(Math.abs(highlight.getBoundingClientRect().left - option.getBoundingClientRect().left) < 1, 'highlight'));
  ok(el.shadowRoot.querySelectorAll('input')[2].disabled, 'a disabled option');
  el.value = 'week'; eq(el.value, 'week', 'at once'); await ready(el); eq(sent(), 'week', 'from code');
  $('form').reset(); await ready(el); eq(sent(), 'day', 'reset');
  el.shadowRoot.querySelectorAll('input')[1].click(); el.firstChild.checked = true; await ready(el); await ready(el); eq(`${el.value} ${sent()}`, 'day day', 'the last change wins');
  const submits = listen($('form'), 'submit', (event) => event.preventDefault());
  el.focus(); await window.pressKey('Enter'); await soon(() => eq(submits.length, 1, 'Enter submits'));
});

await test('segmented control: options may come and go, and be disabled by a fieldset', async () => {
  const el = await showSegments((html) => form(`<fieldset>${html}</fieldset>`));
  el.insertAdjacentHTML('beforeend', '<reply-segment>Year</reply-segment>'); await sleep(0); await ready(el);
  el.lastChild.checked = true; await ready(el); await ready(el);
  eq(`${el.value} ${sent()}`, 'Year Year', 'added'); eq(el.querySelectorAll('[checked]').length, 1, 'only one');
  el.firstChild.remove(); await sleep(0); await ready(el);
  eq(`${el.value} ${el.shadowRoot.querySelectorAll('input').length}`, 'Year 3', 'after removing another');
  ok(el.shadowRoot.querySelectorAll('input')[2].checked, 'the radio too');
  $('fieldset').disabled = true; await soon(() => ok(part(el, 'fieldset').disabled, 'disabled')); eq(sent(), null, 'not sent');
});

const native = (el) => part(el, 'dialog');
const showDialog = async (attributes = '', body = '<p>Its files go with it.</p>') => {
  fixture.innerHTML = `<button type="button" id="opener">Open</button><reply-dialog ${attributes}><h2 slot="heading">Delete it?</h2>${body}
    <reply-button slot="footer" quiet>Keep it</reply-button><reply-button slot="footer" danger>Delete</reply-button></reply-dialog>`;
  $('#opener').focus();
  return ready($('reply-dialog'));
};

await test('dialog: opens on its first control, and gives focus back', async () => {
  const el = await showDialog();
  const closes = listen(fixture, 'reply-close');
  $('reply-button[danger]').addEventListener('click', () => el.requestClose('delete'));
  await el.show();
  ok(native(el).matches(':modal') && el.open, 'modal');
  eq(document.activeElement.textContent, 'Keep it', 'focus');
  await accessible(el);
  $('reply-button[danger]').click();
  await soon(() => eq(details(closes, 'open', 'value'), 'false delete', 'event'));
  ok(!native(el).open && !el.open, 'closed'); eq(document.activeElement.id, 'opener', 'focus after');
  await el.show(); await window.pressKey('Escape'); await soon(() => eq(closes[1]?.detail.value, '', 'dismissed'));
  await el.show(); await el.hide(); ok(!native(el).open && !el.open, 'hide()');
  el.open = true; await el.updateComplete; ok(native(el).matches(':modal'), 'open from code');
  el.open = false; await soon(() => ok(!native(el).open, 'and closed')); eq(closes.length, 2, 'no events');
});

await test('dialog: focus goes to autofocus, and a form closes it', async () => {
  const el = await showDialog('', '<form method="dialog"><input aria-label="Name"><button value="save" autofocus>Save</button></form>');
  const closes = listen(el, 'reply-close');
  await el.show(); eq(document.activeElement.value, 'save', 'focus');
  await window.pressKey('Enter'); await soon(() => eq(closes[0]?.detail.value, 'save', 'value'));
});

await test('dialog: close-on-backdrop decides about a press outside', async () => {
  const outside = (dialog) => ['pointerdown', 'click'].forEach((type) => dialog.dispatchEvent(new PointerEvent(type, { clientX: 1, clientY: 1, bubbles: true })));
  const field = '<input aria-label="Name">';
  for (const [attribute, inside, closes] of [['', '', true], ['', field, false], ['', `<div>${field}</div>`, false], ['close-on-backdrop', field, true], ['close-on-backdrop="false"', '', false]]) {
    const el = await showDialog(attribute, inside);
    await el.show(); outside(native(el)); await sleep(20);
    eq(!native(el).hasAttribute('data-open'), closes, `${attribute || 'no attribute'}, ${inside || 'no field'}`);
    await el.hide();
  }
});

await test('dialog: messages, toasts and tooltips work inside, and removing it closes it', async () => {
  const el = await showDialog('', '<reply-tooltip text="A tip"><button type="button" id="tipped">Info</button></reply-tooltip>');
  const toaster = createToaster();
  await el.show();
  announce('Hello'); await soon(() => ok(el.textContent.includes('Hello'), 'spoken inside'));
  toaster.show({ message: 'Saved' }); await soon(() => ok(el.querySelector('.reply-toast'), 'toast inside'));
  await $('reply-tooltip').show(); ok(el.contains(document.querySelector('.reply-tooltip')), 'tip inside');
  const { parentNode } = el;
  el.remove(); parentNode.append(el); await el.updateComplete;
  ok(!native(el).open && !el.open, 'closed'); await el.show(); ok(native(el).matches(':modal'), 'opens again');
  await el.hide(); toaster.destroy();
});

/* ---- Tooltip ---- */

await test('tooltip: describes its button, shows on focus and follows its text', async () => {
  const el = await show('<reply-tooltip text="Downloads a CSV"><button type="button">Export</button></reply-tooltip>');
  const button = $('button');
  const tip = () => document.getElementById(button.getAttribute('aria-describedby'));
  eq(tip().textContent, 'Downloads a CSV', 'text');
  await accessible(el);
  await el.show(); ok(tip().matches(':popover-open'), 'shown');
  await window.pressKey('Escape'); await soon(() => ok(!tip().matches(':popover-open'), 'Escape hides it'));
  el.text = 'Downloads a PDF'; await el.updateComplete;
  eq(tip().textContent, 'Downloads a PDF', 'new text');
  eq(document.querySelectorAll('.reply-tooltip').length, 1, 'one tip');
  el.remove();
  ok(!document.querySelector('.reply-tooltip') && !button.hasAttribute('aria-describedby'), 'cleaned up');
});

finish();
