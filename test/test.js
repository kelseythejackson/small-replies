// `npm test` runs this in Chrome. To watch it, run `npm run build:test` and open /test/ in a
// visible window, or /test/?react=18 for React 18.
import * as mi from '../index.js';
import { catalog } from '../catalog.js';

const fixture = document.querySelector('#fixture');
const results = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const $ = (selector, root = fixture) => root.querySelector(selector);
const key = (el, k) => el.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
const live = () => [...document.querySelectorAll('[aria-live]')].map((el) => el.textContent).join('|');
const ok = (value, message) => { if (!value) throw new Error(message); };
const eq = (a, b, message) => ok(Object.is(a, b), `${message}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);

async function test(name, fn) {
  fixture.replaceChildren();
  try { await fn(); results.push({ name, pass: true }); }
  catch (error) { results.push({ name, pass: false, error: error.message }); }
  document.querySelector('#results').insertAdjacentHTML('beforeend',
    `<li class="${results.at(-1).pass ? '' : 'fail'}">${results.at(-1).pass ? 'Pass' : 'FAIL'}: ${name}</li>`);
}
const use = (id) => { fixture.innerHTML = catalog.find((c) => c.id === id).html; };

await test('loading button: success, keeps focus, ignores double click', async () => {
  use('loading-button');
  const b = $('button'); let runs = 0;
  mi.createLoadingButton(b, { action: async () => { runs++; await sleep(50); }, minDuration: 0, resetAfter: 100, messages: { success: 'All saved' } });
  b.focus(); b.click(); b.click();
  eq(b.dataset.state, 'loading', 'state'); eq(b.getAttribute('aria-disabled'), 'true', 'aria-disabled');
  eq(document.activeElement, b, 'focus');
  await sleep(80); eq(b.dataset.state, 'success', 'state'); eq(runs, 1, 'runs');
  ok(!b.hasAttribute('aria-disabled'), 'enabled again');
  await sleep(150); eq(b.dataset.state, 'idle', 'state'); ok(live().includes('All saved'), 'announced');
});
await test('loading button: rejection and synchronous throw show error', async () => {
  use('loading-button'); let caught = 0;
  const b = $('button');
  mi.createLoadingButton(b, { action: () => { if (!caught) throw new Error('x'); }, onError: () => caught++, minDuration: 0 });
  b.click(); await sleep(20); eq(b.dataset.state, 'error', 'state'); eq(caught, 1, 'onError');
  const note = b.nextElementSibling; ok(note?.matches('.reply-error') && note.checkVisibility() && note.textContent.includes('That didn’t work'), 'visible message'); eq(b.getAttribute('aria-describedby'), note.id, 'linked');
  b.click(); ok(!$('.reply-error') && !b.hasAttribute('aria-describedby'), 'cleared by the next try'); await sleep(20); eq(b.dataset.state, 'success', 'recovers');
});
await test('skeleton swaps content and aria-busy', () => {
  use('skeleton');
  const s = mi.createSkeleton($('#profile'));
  eq($('#profile').getAttribute('aria-busy'), 'true', 'busy'); ok($('.reply-skeleton__content').hidden, 'content hidden');
  s.setLoading(false);
  eq($('#profile').getAttribute('aria-busy'), 'false', 'busy'); ok($('.reply-skeleton__placeholder').hidden, 'placeholder hidden');
});
await test('skeleton: fast loads never show it, slow ones never flash', async () => {
  use('skeleton'); const root = $('#profile'); const placeholder = $('.reply-skeleton__placeholder'); const content = $('.reply-skeleton__content');
  const s = mi.createSkeleton(root, { delay: 100, minDuration: 200 });
  eq(getComputedStyle(placeholder).animationDelay, '0.1s', 'delay'); eq(getComputedStyle(placeholder).opacity, '0', 'invisible at first'); ok(placeholder.offsetHeight > 0, 'space is held');
  await sleep(30); s.setLoading(false); ok(!content.hidden, 'fast load shows content at once');
  s.setLoading(true); await sleep(150); s.setLoading(false); ok(content.hidden, 'waits for minDuration'); eq(root.getAttribute('aria-busy'), 'true', 'still busy');
  await sleep(250); ok(!content.hidden && placeholder.hidden, 'then content');
  s.setLoading(true); await sleep(150); s.setLoading(false); s.setLoading(true); await sleep(250); ok(content.hidden, 'loading again cancels the wait');
  s.setLoading(false); ok(!content.hidden, 'shown long enough, so at once');
  s.setLoading(true); await sleep(150); s.setLoading(false); s.destroy(); ok(!content.hidden, 'destroy does not lose the content');
});
await test('toast: text is not HTML, timers, focus return, destroy', async () => {
  fixture.innerHTML = '<button>origin</button>'; const origin = $('button'); origin.focus();
  const t = mi.createToaster({ container: fixture });
  t.success('<img src=x>', { duration: 1000 }); ok(!$('img'), 'no HTML injection');
  t.error('Stays'); eq(fixture.querySelectorAll('.reply-toast').length, 2, 'two toasts');
  await sleep(1500); eq(fixture.querySelectorAll('.reply-toast').length, 1, 'success timed out, error stays');
  const close = $('.reply-toast__button'); close.focus(); key(close, 'Escape');
  eq(document.activeElement, origin, 'focus returned');
  await sleep(350); eq(fixture.querySelectorAll('.reply-toast').length, 0, 'gone');
  t.destroy(); ok(!$('.reply-toaster'), 'destroyed');
});
await test('toast: a full stack keeps errors and actions, and new ones wait', async () => {
  const t = mi.createToaster({ container: fixture, max: 3 });
  const shown = () => [...fixture.querySelectorAll('.reply-toast:not([inert]) .reply-toast__message')].map((el) => el.textContent).join();
  t.show({ message: 'undo', action: { label: 'Undo', onClick() {} } }); t.error('error');
  t.success('a'); t.success('b'); eq(shown(), 'undo,error,b', 'only the timed one left');
  const c = t.error('c'); eq(shown(), 'undo,error,c', 'timed one gives way to an error');
  t.success('d'); const e = t.success('e'); eq(shown(), 'undo,error,c', 'd and e wait');
  e.dismiss(); c.dismiss(); eq(shown(), 'undo,error,d', 'd takes the free place');
  $('.reply-toast:not([inert]) .reply-toast__button').click(); eq(shown(), 'error,d', 'e was dismissed while waiting');
  t.success('f'); $('.reply-toast[data-type=success]:not([inert]) button').focus(); t.success('g');
  eq(shown(), 'error,d,g', 'the one with focus stays');
  t.destroy();
});
await test('toast: usable inside modals, and comes back out', async () => {
  // A transform makes the dialog the containing block for fixed children.
  fixture.innerHTML = '<div id="home"></div><dialog style="transform:scale(1);overflow:hidden;width:200px;height:80px"><button>in</button><dialog>inner</dialog></dialog>';
  const [outer, inner] = fixture.querySelectorAll('dialog'); const t = mi.createToaster({ container: $('#home') });
  const region = $('.reply-toaster').parentElement; const undo = () => $('.reply-toast__button');
  const reachable = () => { const r = undo().getBoundingClientRect(); undo().focus(); return document.activeElement === undo() && document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === undo(); };
  t.show({ message: 'Archived', action: { label: 'Undo', onClick() {} } }); await sleep(300); ok(reachable(), 'before');
  const corner = $('.reply-toaster').getBoundingClientRect().right;
  outer.showModal(); await sleep(20); eq(region.parentElement, outer, 'follows a dialog that opens'); ok(reachable(), 'in dialog');
  eq($('.reply-toaster').getBoundingClientRect().right, corner, 'same corner');
  inner.showModal(); await sleep(20); eq(region.parentElement, inner, 'nested'); ok(reachable(), 'in nested dialog');
  inner.close(); await sleep(20); eq(region.parentElement, outer, 'back to the outer one'); ok(reachable(), 'in outer again');
  outer.remove(); await sleep(20); eq(region.parentElement, $('#home'), 'survives the dialog being removed'); ok(reachable(), 'after');
  undo().click(); await sleep(300);
  fixture.append(outer); outer.close(); outer.showModal(); t.success('Saved'); eq(region.parentElement, outer, 'shown from a dialog');
  outer.close(); await sleep(20); eq(region.parentElement, $('#home'), 'home'); t.destroy(); ok(!$('.reply-toaster'), 'destroyed');
});
await test('toast: onEnd runs once, however it ends', async () => {
  const log = []; const add = (t, message, more) => t.show({ message, duration: 5000, action: { label: 'Undo', onClick: () => log.push(`${message} clicked`) }, onEnd: ({ actionUsed }) => log.push(`${message} ${actionUsed}`), ...more });
  const last = () => [...fixture.querySelectorAll('.reply-toast')].at(-1).querySelectorAll('button');
  let t = mi.createToaster({ container: fixture, max: 2 });
  const a = add(t, 'a'); last()[0].click(); a.dismiss(); eq(log.join(), 'a clicked,a true', 'action');
  add(t, 'b'); last()[1].click(); eq(log.at(-1), 'b false', 'dismiss button');
  add(t, 'c', { duration: 1000 }); await sleep(1200); eq(log.at(-1), 'c false', 'timer');
  add(t, 'd'); add(t, 'e'); eq(log.length, 4, 'both show'); add(t, 'f'); eq(log.at(-1), 'd false', 'made room');
  t.destroy(); eq(log.slice(5).join(), 'e false,f false', 'destroy');
  t = mi.createToaster({ container: fixture, max: 1 }); log.length = 0;
  add(t, 'g', { duration: 0 }); const h = add(t, 'h'); add(t, 'i'); h.dismiss(); eq(log.join(), 'h false', 'dismissed while waiting');
  dispatchEvent(new PageTransitionEvent('pagehide')); eq([...log].sort().join(), 'g false,h false,i false', 'leaving the page');
  t.error('stays'); dispatchEvent(new PageTransitionEvent('pagehide')); ok(fixture.querySelector('.reply-toast[data-type=error]:not([inert])'), 'others stay for the way back');
  t.destroy(); eq(log.length, 3, 'once each');
});
const openDialog = (options) => { use('dialog'); const el = $('dialog'); $('#delete-project').focus(); const d = mi.createDialog(el, options); d.open(); return { el, d }; };
await test('dialog: opens, is named, returns focus, closes with motion', async () => {
  const values = []; const { el, d } = openDialog({ onClose: (v) => values.push(v) });
  ok(el.matches(':modal'), 'modal'); eq(el.getAttribute('aria-labelledby'), $('.reply-dialog__title').id, 'named'); ok(el.contains(document.activeElement), 'focus inside');
  await sleep(350); eq(getComputedStyle(el).opacity, '1', 'visible'); eq(getComputedStyle(el, '::backdrop').opacity, '1', 'backdrop');
  $('[value=delete]').click(); ok(el.open, 'still leaving'); d.close('again'); await sleep(300);
  ok(!el.open, 'closed'); eq(document.activeElement, $('#delete-project'), 'focus back'); eq(values.join(), 'delete', 'once, with its value');
  d.open(); const done = d.close(); await done; ok(!el.open, 'close() resolves after'); eq(values.join(), 'delete,', 'old value is gone');
  d.open(); d.close(); d.open(); await sleep(300); ok(el.open && el.hasAttribute('data-open'), 'turned around'); eq(values.length, 2, 'not closed');
  el.close(); await sleep(20); eq(values.length, 3, 'closed by the browser');
  d.open(); d.close(); d.destroy(); ok(!el.open, 'destroy ends the exit'); await sleep(300); eq(values.length, 3, 'no callback after destroy');
});
await test('dialog: Escape and backdrop', async () => {
  let count = 0; const { el, d } = openDialog({ onClose: () => count++ }); await sleep(300);
  const press = (target, down, up) => { target.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: down, clientY: 5 })); el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: up, clientY: 5 })); };
  const cancel = (target) => target.dispatchEvent(new Event('cancel', { bubbles: true, cancelable: true }));
  cancel($('form')); press($('p'), 5, 5); await sleep(250); ok(el.open, 'a file input’s cancel, or a drag out, does not close it');
  ok(!cancel(el), 'cancel handled'); await sleep(250); ok(!el.open, 'Escape');
  d.open(); press(el, 5, 5); await sleep(250); ok(!el.open, 'backdrop'); eq(count, 2, 'onClose');
  mi.createDialog(el, { closeOnBackdrop: false }).open(); press(el, 5, 5); await sleep(250); ok(el.open, 'backdrop off'); el.close();
});
await test('dialog: toasts follow the one on top, and Escape in a menu stays there', async () => {
  fixture.innerHTML = '<dialog class="reply-dialog" id="top"><button>t</button></dialog><dialog class="reply-dialog" id="under"><button>u</button></dialog>';
  const [top, under] = [$('#top'), $('#under')].map((el) => mi.createDialog(el)); const t = mi.createToaster({ container: fixture });
  under.open(); top.open(); t.success('Saved'); ok($('#top .reply-toast'), 'last opened, first in the page');
  await top.close(); await sleep(20); ok($('#under .reply-toast'), 'then the other'); await under.close(); await sleep(20); ok(!$('dialog .reply-toast'), 'then home'); t.destroy();
  use('menu'); const root = $('.reply-menu'); const m = mi.createMenu(root); m.open(); ok(!key(document.activeElement, 'Escape'), 'default prevented'); m.destroy();
});
await test('undo: restores in place, saves when the toast ends, restores on failure', async () => {
  const run = () => { use('undo'); const names = Object.keys(mi); let t; const kit = { ...mi, createToaster: () => (t = mi.createToaster({ container: fixture })) }; new Function(...names, catalog.find((c) => c.id === 'undo').js)(...names.map((n) => kit[n])); return t; };
  const rows = () => [...fixture.querySelectorAll('#files li:not([inert])')].map((el) => el.dataset.name).join(); const del = (name) => $(`[data-name="${name}"] button`).click();
  const button = (text, i) => [...fixture.querySelectorAll('.reply-toast:not([inert])')].find((el) => el.textContent.includes(text)).querySelectorAll('button')[i];
  const t = run(); del('Budget'); del('Contract'); eq(rows(), 'Floor plan', 'both gone at once');
  button('Budget', 0).click(); await sleep(500); eq(rows(), 'Budget,Floor plan', 'back in its place, during the fade');
  const back = $('[data-name=Budget]'); eq(getComputedStyle(back).opacity, '1', 'visible'); eq(back.style.cssText, '', 'styles as they were'); ok(!back.inert, 'not inert');
  button('Contract', 1).click(); await sleep(500); eq(rows(), 'Budget,Contract,Floor plan', 'back after a failure'); ok($('.reply-toast[data-type=error]'), 'says so');
  del('Floor plan'); await sleep(300); button('Floor plan', 1).click(); await sleep(300); eq(rows(), 'Budget,Contract', 'saved'); t.destroy();
});
await test('tooltip: describes, opens, Escape closes, keeps other ids', async () => {
  use('tooltip'); const b = $('button'); b.setAttribute('aria-describedby', 'other');
  const t = mi.createTooltip(b); const tip = document.getElementById(b.getAttribute('aria-describedby').split(' ')[1]);
  t.show(); ok(tip.matches(':popover-open'), 'open');
  const box = tip.getBoundingClientRect(); ok(box.top >= 0 && box.left >= 0 && box.right <= innerWidth, 'on screen');
  key(document.body, 'Escape'); ok(!tip.matches(':popover-open'), 'closed');
  t.destroy(); eq(b.getAttribute('aria-describedby'), 'other', 'other id kept'); ok(!tip.isConnected, 'removed');
});
await test('tooltip: hover opens after a delay, even if something else scrolls', async () => {
  use('tooltip'); fixture.insertAdjacentHTML('beforeend', '<div id="other"></div>'); const b = $('button');
  const t = mi.createTooltip(b, { delay: 100 }); const tip = document.getElementById(b.getAttribute('aria-describedby'));
  b.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' })); ok(!tip.matches(':popover-open'), 'waits');
  $('#other').dispatchEvent(new Event('scroll')); document.dispatchEvent(new Event('scroll'));
  await sleep(150); ok(tip.matches(':popover-open'), 'opens');
  $('#other').dispatchEvent(new Event('scroll')); ok(tip.matches(':popover-open'), 'unrelated scroll');
  document.dispatchEvent(new Event('scroll')); ok(!tip.matches(':popover-open'), 'page scroll closes'); t.destroy();
});
await test('copy button: success and failure', async () => {
  use('copy-button'); const b = $('button'); const real = navigator.clipboard.writeText; let copied;
  navigator.clipboard.writeText = async (v) => { copied = v; };
  const c = mi.createCopyButton(b); await c.copy();
  eq(copied, b.dataset.replyCopy, 'text'); eq(b.dataset.state, 'copied', 'state');
  navigator.clipboard.writeText = async () => { throw new Error('denied'); };
  await c.copy(); eq(b.dataset.state, 'error', 'state');
  const note = b.nextElementSibling; ok(note?.matches('.reply-error') && note.checkVisibility() && note.textContent.includes('Couldn’t copy'), 'visible message'); eq(b.getAttribute('aria-describedby'), note.id, 'linked');
  await c.copy(); eq(fixture.querySelectorAll('.reply-error').length, 1, 'one message');
  navigator.clipboard.writeText = async () => {}; await c.copy(); ok(!$('.reply-error') && !b.hasAttribute('aria-describedby'), 'cleared');
  navigator.clipboard.writeText = async () => { throw new Error('denied'); }; await c.copy(); c.destroy(); ok(!$('.reply-error'), 'destroy removes it');
  navigator.clipboard.writeText = real;
});
await test('tabs: roles, arrows wrap, Home/End, RTL, indicator', async () => {
  use('tabs'); let changed;
  mi.createTabs($('#plan-tabs'), { onChange: (value, i) => { changed = i; } });
  const tabs = [...fixture.querySelectorAll('[role=tab]')]; const panels = [...fixture.querySelectorAll('[role=tabpanel]')];
  tabs[0].focus(); key(tabs[0], 'ArrowRight'); eq(document.activeElement, tabs[1], 'right'); ok(!panels[1].hidden && panels[0].hidden, 'panels');
  key(tabs[1], 'End'); eq(changed, 2, 'end'); key(tabs[2], 'ArrowRight'); eq(changed, 0, 'wraps');
  eq(fixture.querySelectorAll('[role=tab][tabindex="0"]').length, 1, 'one tab stop');
  $('.reply-tabs__list').dir = 'rtl'; key(tabs[0], 'ArrowLeft'); eq(changed, 1, 'rtl');
  $('.reply-tabs__list').dir = 'ltr'; tabs[0].click(); tabs[1].click(); await sleep(400);
  const bar = $('.reply-tabs__indicator').getBoundingClientRect(); const tab = tabs[1].getBoundingClientRect();
  ok(Math.abs(bar.left - tab.left) < 1.5 && Math.abs(bar.width - tab.width) < 1.5, `indicator under tab ${bar.left}/${tab.left} ${bar.width}/${tab.width}`);
});
await test('accordion: single, inert when closed, height', async () => {
  use('accordion'); mi.createAccordion($('#faq'), { single: true });
  const [a, b] = fixture.querySelectorAll('.reply-accordion__trigger'); const [pa, pb] = fixture.querySelectorAll('.reply-accordion__panel');
  ok(pb.inert && !pa.inert, 'initial'); b.click();
  eq(a.getAttribute('aria-expanded'), 'false', 'first closes'); ok(pa.inert && !pb.inert, 'inert'); eq(b.getAttribute('aria-controls'), pb.id, 'controls');
  await sleep(450); eq(pa.offsetHeight, 0, 'closed height'); ok(pb.offsetHeight > 20, 'open height');
});
await test('menu: focus, arrows, typeahead, Escape, select, outside click', async () => {
  use('menu'); let chosen;
  mi.createMenu($('#file-menu'), { onSelect: (v) => { chosen = v; } });
  const b = $('.reply-menu__trigger'); const items = [...fixture.querySelectorAll('[role=menuitem]')];
  b.click(); eq(document.activeElement, items[0], 'first focused'); eq(b.getAttribute('aria-expanded'), 'true', 'expanded');
  key(items[0], 'ArrowUp'); eq(document.activeElement, items[2], 'wraps'); key(items[2], 'd'); eq(document.activeElement, items[1], 'typeahead');
  key(items[1], 'Escape'); eq(document.activeElement, b, 'focus returned');
  key(b, 'ArrowUp'); eq(document.activeElement, items[2], 'up opens last'); items[2].click(); eq(chosen, 'move', 'selected');
  b.click(); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); eq(b.getAttribute('aria-expanded'), 'false', 'outside closes');
});
await test('pull to refresh: short pull cancels, long pull refreshes, errors settle', async () => {
  use('pull-to-refresh'); let runs = 0; const el = $('#feed');
  const touch = (type, y, x = 0) => el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: el, clientX: x, clientY: y })] }));
  const p = mi.createPullToRefresh(el, { onRefresh: async () => { runs++; await sleep(40); if (runs === 2) throw new Error('x'); }, onError: () => {} });
  touch('touchstart', 0); touch('touchmove', 30); eq(el.dataset.state, 'pulling', 'pulling'); touch('touchend'); eq(el.dataset.state, 'idle', 'idle'); eq(runs, 0, 'runs');
  touch('touchstart', 0); touch('touchmove', 200); eq(el.dataset.state, 'ready', 'ready'); touch('touchend'); eq(runs, 1, 'runs'); eq(el.getAttribute('aria-busy'), 'true', 'busy');
  await sleep(80); eq(el.dataset.state, 'done', 'result'); ok(!el.hasAttribute('aria-busy'), 'not busy');
  const shown = $('.reply-pull-to-refresh__indicator'); eq(getComputedStyle(shown, '::after').content, '"Updated"', 'visible result'); eq(getComputedStyle(shown, '::before').display, 'none', 'no spinner');
  await sleep(1050); eq(el.dataset.state, 'idle', 'settled'); await p.refresh(); eq(el.dataset.state, 'idle', 'settled after error');
  const note = el.nextElementSibling; ok(note?.matches('.reply-error') && note.checkVisibility(), 'visible message'); eq(el.getAttribute('aria-describedby'), note.id, 'linked');
  await p.refresh(); ok(!$('.reply-error'), 'cleared by the next try'); eq(el.dataset.state, 'done', 'done');
  touch('touchstart', 0); touch('touchmove', 30); eq(el.dataset.state, 'pulling', 'can pull again at once'); ok(!shown.hasAttribute('data-message'), 'message gone'); touch('touchend');
  const quiet = mi.createPullToRefresh(el, { messages: { done: '' } }); await quiet.refresh(); eq(el.dataset.state, 'idle', 'no message, no wait');
});
await test('pull to refresh: leaves sideways swipes and small movements alone', () => {
  use('pull-to-refresh'); const el = $('#feed'); mi.createPullToRefresh(el);
  // True when the library left the event to the browser.
  const touch = (type, x, y) => el.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === 'touchend' ? [] : [new Touch({ identifier: 1, target: el, clientX: x, clientY: y })] }));
  const pull = () => Number(el.style.getPropertyValue('--reply-pull'));
  touch('touchstart', 0, 0); ok(touch('touchmove', 3, 5), 'too small to tell'); eq(pull(), 0, 'not moved');
  ok(touch('touchmove', 30, 20), 'sideways'); ok(touch('touchmove', 30, 200), 'stays sideways'); eq(pull(), 0, 'still not moved'); touch('touchend');
  touch('touchstart', 0, 0); ok(!touch('touchmove', 5, 12), 'a pull'); ok(pull() > 0 && pull() < 5, 'starts gently'); ok(!touch('touchmove', 90, 40), 'stays a pull'); ok(pull() > 20, 'follows');
  touch('touchmove', 90, -20); eq(pull(), 0, 'back to the top'); touch('touchend'); ok(!el.hasAttribute('data-dragging'), 'let go'); eq(el.dataset.state, 'idle', 'idle');
});
await test('toggle: rolls back on failure; newer change wins', async () => {
  use('toggle'); const t = $('#digest-toggle');
  mi.createToggle(t, { onChange: async () => { await sleep(20); throw new Error('x'); }, onError: () => {} });
  t.click(); ok(t.checked, 'optimistic'); await sleep(50); ok(!t.checked, 'rolled back'); ok(!t.hasAttribute('aria-busy'), 'not busy');
  const note = $('.reply-error'); eq(note?.previousElementSibling, t.closest('label'), 'message after the label'); ok(note.checkVisibility(), 'visible'); eq(t.getAttribute('aria-describedby'), note.id, 'linked');
  t.click(); ok(!$('.reply-error'), 'cleared by the next change'); await sleep(50); ok($('.reply-error'), 'shown again');
  const e = $('#email-toggle'); let n = 0;
  mi.createToggle(e, { onChange: async () => { if (++n === 1) { await sleep(60); throw new Error('x'); } }, onError: () => {} });
  e.click(); e.click(); await sleep(100); ok(e.checked, 'latest kept'); ok(!e.closest('label').nextElementSibling?.matches('.reply-error'), 'no message for an overruled save');
});
await test('checkbox group: mixed, all, none', () => {
  use('checkbox-group'); let values; mi.createCheckboxGroup($('#exports'), { onChange: (v) => { values = v; } });
  const [all, a, b] = fixture.querySelectorAll('input'); ok(all.indeterminate, 'mixed');
  all.click(); ok(a.checked && b.checked && !all.indeterminate, 'all'); eq(values.join(), 'comments,files', 'values');
  a.click(); ok(all.indeterminate && !all.checked, 'mixed again');
});
await test('checkbox group: works without a select-all box', () => {
  use('checkbox-group'); $('[data-reply-parent]').closest('label').remove(); let values;
  mi.createCheckboxGroup($('#exports'), { onChange: (v) => { values = v; } });
  $('[value=files]').click(); eq(values.join(), 'comments,files', 'values');
});
await test('validation: quiet until left, fixes live, focuses first error', async () => {
  use('validated-form'); let sent; const form = $('form'); const input = $('input'); const field = $('.reply-field');
  mi.createValidatedForm(form, { validators: { email: (v) => (v.endsWith('@x.com') ? 'No x' : '') }, onSubmit: (d) => { sent = d.get('email'); } });
  const type = (v) => { input.value = v; input.dispatchEvent(new Event('input', { bubbles: true })); };
  // Dispatched by hand: browsers skip real blur events while the window is in the background.
  const leave = () => { input.blur(); input.dispatchEvent(new FocusEvent('blur')); };
  input.focus(); leave(); ok(field.dataset.state !== 'invalid', 'empty tab-through is quiet');
  input.focus(); type('ab'); ok(field.dataset.state !== 'invalid', 'quiet while typing'); leave(); eq(field.dataset.state, 'invalid', 'invalid on blur');
  eq($('.reply-field__error').textContent.trim(), input.dataset.replyError, 'message'); eq(input.getAttribute('aria-describedby'), $('.reply-field__error').id, 'linked');
  type('a@b.co'); eq(field.dataset.state, 'valid', 'fixed live'); ok(!input.hasAttribute('aria-invalid') && !input.hasAttribute('aria-describedby'), 'cleared');
  type('a@x.com'); form.requestSubmit(); eq(document.activeElement, input, 'focus'); eq(sent, undefined, 'not sent');
  type('a@b.co'); form.requestSubmit(); eq(sent, 'a@b.co', 'sent');
});
await test('form: async submit drives the loading button', async () => {
  use('validated-form'); const form = $('form'); const input = $('input'); const b = $('[type=submit]'); const field = $('.reply-field');
  const logged = []; let runs = 0; let answer;
  mi.createLoadingButton(b, { minDuration: 0, resetAfter: 50 });
  mi.createValidatedForm(form, { onSubmit: () => { runs++; return answer(); }, onError: (error) => logged.push(error.message), messages: { error: 'Not saved' } });
  b.click(); eq(field.dataset.state, 'invalid', 'invalid'); eq(b.dataset.state, 'idle', 'button stays idle'); eq(runs, 0, 'not submitted');
  input.value = 'a@b.co'; answer = () => sleep(40);
  b.click(); b.click(); form.requestSubmit(); eq(runs, 1, 'submitted once'); eq(b.dataset.state, 'loading', 'loading'); eq(form.getAttribute('aria-busy'), 'true', 'busy');
  await sleep(70); eq(b.dataset.state, 'success', 'success'); ok(!form.hasAttribute('aria-busy'), 'not busy'); await sleep(70); eq(b.dataset.state, 'idle', 'idle');
  answer = async () => { throw new Error('offline'); };
  b.click(); await sleep(20); eq(b.dataset.state, 'error', 'error'); eq(form.querySelectorAll('.reply-error').length, 1, 'one message'); eq($('.reply-error').textContent, 'Not saved', 'message');
  eq(logged.join(), 'offline', 'logged once'); eq(input.value, 'a@b.co', 'value kept'); eq(field.dataset.state, 'valid', 'the field is not blamed');
  answer = () => sleep(5); b.click(); ok(!$('.reply-error'), 'cleared by the next try'); await sleep(30); eq(b.dataset.state, 'success', 'recovers');
});
await test('form: server errors show by their field until it changes', async () => {
  use('validated-form'); const form = $('form'); const input = $('input'); const b = $('[type=submit]'); const field = $('.reply-field'); let errors;
  mi.createLoadingButton(b, { minDuration: 0 });
  mi.createValidatedForm(form, { onSubmit: async () => ({ errors }) });
  const shown = () => $('.reply-field__error').textContent.trim();
  input.value = 'a@b.co'; errors = { email: 'Taken' }; b.focus(); b.click(); await sleep(20);
  eq(field.dataset.state, 'invalid', 'invalid'); eq(shown(), 'Taken', 'message'); eq(document.activeElement, input, 'focus'); eq(b.dataset.state, 'idle', 'no success'); ok(!$('.reply-error'), 'said once');
  input.dispatchEvent(new FocusEvent('blur')); eq(field.dataset.state, 'invalid', 'stays');
  input.value = 'b@b.co'; input.dispatchEvent(new Event('input')); eq(field.dataset.state, 'valid', 'clears on change');
  b.click(); await sleep(20); eq(shown(), 'Taken', 'again'); errors = {}; b.click(); await sleep(20); eq(b.dataset.state, 'success', 'same value can be sent again');
  errors = { plan: 'No seats left' }; b.click(); await sleep(20); eq(b.dataset.state, 'error', 'error'); eq($('.reply-error').textContent, 'No seats left', 'unknown field is not lost');
  const away = document.createElement('button'); fixture.append(away); errors = { email: 'Taken' }; b.click(); away.focus(); await sleep(20);
  eq(field.dataset.state, 'invalid', 'shown'); eq(document.activeElement, away, 'focus is not pulled back'); await sleep(120); ok(live().includes('Taken'), 'announced');
});
await test('form: plain buttons, sync submits, one shake, cleanup', async () => {
  const row = (name) => `<div class="reply-field"><div class="reply-field__control"><input class="reply-input" name="${name}" required></div><div class="reply-field__error"><span></span></div></div>`;
  fixture.innerHTML = `<form>${row('a')}${row('b')}<button type="submit" class="reply-button">Go</button></form>`;
  const form = $('form'); const b = $('button'); const [one, two] = form.querySelectorAll('input'); let answer; let runs = 0;
  const f = mi.createValidatedForm(form, { onSubmit: () => { runs++; return answer?.(); }, onError() {} });
  b.click(); eq(form.querySelectorAll('[data-shake]').length, 1, 'one shake'); eq(form.querySelectorAll('[data-state=invalid]').length, 2, 'both show errors'); eq(document.activeElement, one, 'focus');
  one.value = two.value = 'x'; b.click(); b.click(); eq(runs, 2, 'sync submits are not blocked'); ok(!b.hasAttribute('aria-disabled'), 'plain');
  answer = () => ({ errors: { b: 'No' } }); b.click(); eq(document.activeElement, two, 'sync errors work too');
  answer = () => Promise.reject(new Error('x')); b.click(); eq(b.getAttribute('aria-disabled'), 'true', 'busy'); await sleep(20); ok(!b.hasAttribute('aria-disabled'), 'free'); ok(b.nextElementSibling.matches('.reply-error'), 'message');
  answer = () => sleep(30); b.click(); ok(!$('.reply-error'), 'cleared'); f.destroy(); ok(!form.hasAttribute('aria-busy'), 'clean'); await sleep(50); ok(!b.hasAttribute('aria-disabled'), 'freed after destroy');
  // Outside a managed form, a loading submit button still runs its own action.
  let ran = 0; form.addEventListener('submit', (event) => event.preventDefault()); mi.createLoadingButton(b, { action: async () => { ran++; } }); b.click(); eq(ran, 1, 'own action');
});
await test('counter: near, over, emoji', () => {
  use('character-counter'); const root = $('#bio-counter'); mi.createCharacterCounter(root, { max: 30, warnAt: 30 }); const t = $('textarea');
  const type = (v) => { t.value = v; t.dispatchEvent(new Event('input')); return $('.reply-character-counter__text').textContent; };
  eq(type('😀'), '29 left', 'emoji'); type('x'.repeat(15)); eq(root.dataset.state, 'near', 'near');
  eq(type('x'.repeat(33)), '3 over', 'over'); eq(t.getAttribute('aria-invalid'), 'true', 'invalid');
});
await test('like: count, pressed, rollback', async () => {
  use('like-button'); const b = $('button'); let fail = false;
  mi.createLikeButton(b, { onChange: async () => { await sleep(10); if (fail) throw new Error('x'); }, onError: () => {} });
  b.click(); eq(b.getAttribute('aria-pressed'), 'true', 'pressed'); eq($('.reply-like-button__count').textContent, '129', 'count'); ok(b.hasAttribute('data-burst'), 'burst');
  await sleep(30); fail = true; b.click(); eq($('.reply-like-button__count').textContent, '128', 'optimistic'); await sleep(30);
  eq($('.reply-like-button__count').textContent, '129', 'rolled back'); eq(b.getAttribute('aria-pressed'), 'true', 'still liked'); eq($('.reply-error')?.textContent, 'Couldn’t save that. Try again.', 'message fits an unlike too');
  ok(b.nextElementSibling?.matches('.reply-error') && b.nextElementSibling.checkVisibility(), 'visible message');
  fail = false; b.click(); ok(!$('.reply-error'), 'cleared by the next press'); await sleep(30); ok(!$('.reply-error'), 'stays clear');
});
await test('progress: clamps, unknown, complete', () => {
  use('progress-bar'); const el = $('#upload'); const p = mi.createProgressBar(el);
  p.set(42.4); eq(el.getAttribute('aria-valuenow'), '42', 'value'); p.set(null); ok(!el.hasAttribute('aria-valuenow'), 'unknown'); p.set(150); eq(el.dataset.state, 'complete', 'complete');
});
await test('list: focus moves to neighbor, then to the list', async () => {
  use('animated-list'); const ul = $('ul'); const l = mi.createAnimatedList(ul); const [a, b] = ul.children;
  $('button', a).focus(); const done = l.remove(a); eq(document.activeElement, $('button', b), 'neighbor'); await done; eq(ul.children.length, 1, 'removed');
  const last = l.remove(b); eq(document.activeElement, ul, 'list'); await last; eq(ul.children.length, 0, 'empty');
});
await test('list: a change mid-animation carries on, without a jump', async () => {
  use('animated-list'); const ul = $('ul'); const l = mi.createAnimatedList(ul); const last = ul.children[1]; const top = () => last.getBoundingClientRect().top;
  const add = () => l.update(() => { const li = document.createElement('li'); li.textContent = 'New'; ul.prepend(li); return undefined; });
  const start = top(); add(); ok(Math.abs(top() - start) < 1, 'first change starts in place');
  await sleep(40); const [first] = ul.children; const mid = top(); const opacity = Number(getComputedStyle(first).opacity);
  add(); ok(Math.abs(top() - mid) < 1, `no jump: ${top() - mid}`); ok(Math.abs(getComputedStyle(first).opacity - opacity) < 0.05, 'fade carries on');
  await sleep(400); ok(Math.abs(top() - start - 2 * first.offsetHeight) < 1, 'ends in the right place'); eq(getComputedStyle(first).opacity, '1', 'fully visible');
});
await test('list: the gap closes while the item fades', async () => {
  use('animated-list'); const ul = $('ul'); const l = mi.createAnimatedList(ul); const [a, b] = ul.children;
  const [atA, atB] = [a, b].map((el) => el.getBoundingClientRect().top); const done = l.remove(a);
  ok(Math.abs(a.getBoundingClientRect().top - atA) < 1 && Math.abs(b.getBoundingClientRect().top - atB) < 1, 'nothing jumps'); ok(b.getAnimations().length, 'neighbor is already moving');
  const [move] = b.getAnimations(); await done; ok(!a.isConnected, 'removed'); ok(b.getAnimations().includes(move) || move.playState === 'finished', 'same move goes on');
  await sleep(300); ok(Math.abs(b.getBoundingClientRect().top - atA) < 1, 'gap closed');
});
await test('number: quick updates show at once', async () => {
  use('animated-number'); const n = mi.createAnimatedNumber($('#total'), { value: 0 }); const shown = () => $('[aria-hidden]').textContent;
  n.set(0); n.set(1000); ok(shown() !== '1,000', 'the first change counts'); await sleep(50);
  for (const value of [2000, 3000, 4000]) { n.set(value); eq(shown(), value.toLocaleString('en'), 'no lag'); await sleep(50); }
  await sleep(550); n.set(5000); ok(shown() !== '5,000', 'counts again after a pause'); await sleep(750); eq(shown(), '5,000', 'arrives');
});
await test('number: spoken value is final at once, visible value arrives', async () => {
  use('animated-number'); const n = mi.createAnimatedNumber($('#total'), { value: 10 }); n.set(1500);
  eq($('.reply-sr-only').textContent, '1,500', 'spoken'); await sleep(750); eq($('[aria-hidden]').textContent, '1,500', 'visible');
});
await test('init: sets up data-reply elements and cleans up', () => {
  use('tooltip'); const stop = mi.init(fixture); ok($('button').hasAttribute('aria-describedby'), 'on'); stop(); ok(!$('button').hasAttribute('aria-describedby'), 'off');
});
await test('setup twice: one instance, newest options win, init skips it', async () => {
  use('accordion'); const el = $('#faq'); const calls = [];
  const stop = mi.init(fixture);
  const first = mi.createAccordion(el, { onChange: () => calls.push('first') });
  const second = mi.createAccordion(el, { onChange: () => calls.push('second') });
  const stopAgain = mi.init(fixture); stop(); first.destroy(); // neither may touch the live one
  const [a, b] = fixture.querySelectorAll('.reply-accordion__trigger');
  a.click(); eq(calls.join(), 'second', 'one handler'); eq(a.getAttribute('aria-expanded'), 'false', 'toggled once');
  stopAgain(); b.click(); eq(calls.length, 2, 'init cleanup leaves it alone');
  second.destroy(); b.click(); eq(calls.length, 2, 'destroyed');
  use('tooltip'); mi.init(fixture); mi.init(fixture); eq(document.querySelectorAll('.reply-tooltip').length, 1, 'one tooltip'); mi.createTooltip($('button')).destroy();
  use('like-button'); const like = $('button'); mi.createLikeButton(like); like.click(); mi.createLikeButton(like); eq($('.reply-like-button__count').textContent, '129', 'count kept');
});
await test('reduced motion: no travel, instant moves, list removal still works', async () => {
  document.documentElement.dataset.replyMotion = 'reduce';
  try {
    const s = getComputedStyle(document.documentElement);
    eq(s.getPropertyValue('--reply-travel').trim(), '0', 'travel'); eq(s.getPropertyValue('--reply-move').trim(), '0', 'move');
    use('toggle'); eq(getComputedStyle($('input'), '::before').transitionDuration.split(',')[0], '0s', 'thumb is instant');
    use('loading-button'); $('button').dataset.state = 'loading'; eq(getComputedStyle($('.reply-loading-button__status')).animationName, 'reply-pulse', 'spinner pulses');
    use('animated-list'); const l = mi.createAnimatedList($('ul')); await l.remove($('li')); eq($('ul').children.length, 1, 'removed');
  } finally { delete document.documentElement.dataset.replyMotion; }
});
// Two quick changes, on then off: 'on' is saved after 20ms, 'off' fails after failAfter.
async function quickChanges(create, el, isOn, failAfter) {
  let server = false; let calls = 0;
  create(el, async (on) => {
    if (++calls === 1) { await sleep(20); server = on; return; }
    await sleep(failAfter); throw new Error('demo');
  });
  el.click(); el.click(); await sleep(100);
  eq(server, true, 'saved'); eq(isOn(), true, 'shows what was saved');
}
const failTimes = [60, 5]; // after the save, and before it
await test('toggle: shows what was saved when only the first of two quick changes is', async () => {
  for (const failAfter of failTimes) {
    use('toggle'); const input = $('input'); input.checked = false;
    await quickChanges((el, onChange) => mi.createToggle(el, { onChange, onError() {} }), input, () => input.checked, failAfter);
  }
});
await test('like button: shows what was saved when only the first of two quick changes is', async () => {
  for (const failAfter of failTimes) {
    use('like-button'); const b = $('button');
    await quickChanges((el, onChange) => mi.createLikeButton(el, { onChange, onError() {} }), b, () => b.getAttribute('aria-pressed') === 'true', failAfter);
    eq($('.reply-like-button__count').textContent, '129', 'count');
  }
});
await test('toggle and like button: a failed save goes back to a value set from code', async () => {
  const fail = async () => { throw new Error('demo'); };
  use('toggle'); const input = $('input'); input.checked = false;
  mi.createToggle(input, { onChange: fail, onError() {} });
  input.checked = true; input.click(); await sleep(20);
  eq(input.checked, true, 'toggle');
  use('like-button'); const b = $('button');
  mi.createLikeButton(b, { onChange: fail, onError() {} });
  b.setAttribute('aria-pressed', 'true'); b.click(); await sleep(20);
  eq(b.getAttribute('aria-pressed'), 'true', 'like');
});
await test('accordion: one inside another works on its own', () => {
  const html = (id, content) => `<div class="reply-accordion" id="${id}"><div class="reply-accordion__item">
    <button class="reply-accordion__trigger" aria-expanded="false">${id}</button>
    <div class="reply-accordion__panel"><div class="reply-accordion__content">${content}</div></div></div></div>`;
  for (const order of [['outer', 'inner'], ['inner', 'outer']]) {
    fixture.innerHTML = html('outer', html('inner', 'text'));
    const calls = [];
    order.forEach((id) => mi.createAccordion($(`#${id}`), { onChange: () => calls.push(id) }));
    const [outer, inner] = fixture.querySelectorAll('button');
    outer.click(); inner.click();
    eq(inner.getAttribute('aria-expanded'), 'true', 'inner opens'); eq(outer.getAttribute('aria-expanded'), 'true', 'outer stays open');
    eq(calls.join(), 'outer,inner', 'callbacks');
  }
});
await test('tabs: one set inside another works on its own', () => {
  const html = (id, first) => `<div class="reply-tabs" id="${id}"><div class="reply-tabs__list">
    <button class="reply-tabs__tab">1</button><button class="reply-tabs__tab">2</button><span class="reply-tabs__indicator"></span></div>
    <div class="reply-tabs__panel" id="${id}-1">${first}</div><div class="reply-tabs__panel" id="${id}-2">two</div></div>`;
  const shown = () => [...fixture.querySelectorAll('.reply-tabs__panel')].filter((el) => !el.hidden).map((el) => el.id).join();
  for (const order of [['outer', 'inner'], ['inner', 'outer']]) {
    fixture.innerHTML = html('outer', html('inner', 'one'));
    const made = Object.fromEntries(order.map((id) => [id, mi.createTabs($(`#${id}`))]));
    eq(shown(), 'outer-1,inner-1', 'at first');
    made.inner.select(1); eq(shown(), 'outer-1,inner-2', 'inner');
    made.outer.select(1); eq(shown(), 'inner-2,outer-2', 'outer'); // inner-2 is inside the hidden outer-1
    made.inner.destroy(); made.outer.destroy();
  }
});
await test('validated form: a character counter over its limit stops the submit', () => {
  fixture.innerHTML = `<form><div class="reply-character-counter"><textarea class="reply-input" name="bio"></textarea>
    <span class="reply-character-counter__text"></span></div>
    <div class="reply-field"><div class="reply-field__control"><input class="reply-input" name="email" required></div>
    <div class="reply-field__error"><span></span></div></div><button>Send</button></form>`;
  let sent = 0;
  const form = $('form'); const bio = $('textarea'); const email = $('input');
  mi.createCharacterCounter($('.reply-character-counter'), { max: 5 });
  const made = mi.createValidatedForm(form, { onSubmit: () => { sent++; } });
  const type = (el, value) => { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); };
  type(bio, 'too long'); form.requestSubmit();
  eq(sent, 0, 'stopped'); eq(document.activeElement, bio, 'focus on the first problem in the page');
  type(email, 'a'); $('button').focus(); form.requestSubmit();
  eq(sent, 0, 'stopped by the counter alone'); eq(document.activeElement, bio, 'focus'); eq(made.validate(), false, 'validate()');
  eq(bio.getAttribute('aria-invalid'), 'true', 'still marked');
  type(bio, 'short'); eq(made.validate(), true, 'validate() again'); form.requestSubmit(); eq(sent, 1, 'sent');
});
await test('loading button: a fast action skips the spinner, a slow one never flashes it', async () => {
  use('loading-button'); const b = $('button');
  const label = () => Number(getComputedStyle($('.reply-loading-button__label')).opacity);
  let runs = 0; let ms = 0;
  const make = (options) => mi.createLoadingButton(b, { action: () => { runs++; return ms ? sleep(ms) : undefined; }, messages: { loading: 'Working on it' }, ...options });
  make({ delay: 100, minDuration: 200 });
  b.click(); await sleep(30); eq(b.dataset.state, 'success', 'no wait');
  b.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 2 })); eq(runs, 1, 'a double click still runs it once');
  await sleep(250); ok(!live().includes('Working on it'), 'loading not announced');
  make({ delay: 100, minDuration: 200 }); ms = 130; await sleep(200); // the label is back
  b.click(); eq(b.getAttribute('aria-disabled'), 'true', 'busy at once'); await sleep(60); eq(label(), 1, 'label stays at first');
  await sleep(130); eq(b.dataset.state, 'loading', 'spinner stays for minDuration'); await sleep(200); eq(b.dataset.state, 'success', 'then the result');
  ok(live().includes('Working on it'), 'loading announced');
  make({ delay: 0 }).destroy(); ok(!b.style.length, 'cleaned up');
});
await test('button: inactive ones do not react to hover or press', () => {
  const rules = (list) => [...list].flatMap((rule) => (rule.styleSheet ? rules(rule.styleSheet.cssRules) : [...(rule.selectorText ? [rule] : []), ...rules(rule.cssRules ?? [])]));
  const reacting = [...document.styleSheets].flatMap((sheet) => rules(sheet.cssRules)).map((rule) => rule.selectorText)
    .filter((selector) => /^\.reply-(button|menu__item)\b.*:(hover|active)/.test(selector)).map((selector) => selector.replace(/:hover|:active/g, ':enabled'));
  // :enabled stands in for the pointer, so aria-disabled is what the second one tests.
  fixture.innerHTML = '<button class="reply-button reply-button--quiet">a</button><button class="reply-button reply-button--quiet" aria-disabled="true">b</button>';
  const [on, busy] = fixture.children;
  const count = (el) => reacting.filter((selector) => el.matches(selector)).length;
  eq(count(on), 4, 'an active one does'); eq(count(busy), 0, 'a busy one does not');
  const any = reacting.map((selector) => selector.replaceAll(':enabled', ':is(*)'));
  on.disabled = true; on.classList.add('reply-menu__item'); eq(any.filter((selector) => on.matches(selector)).length, 0, 'a disabled one does not');
});
await test('pull to refresh: onRefresh can say what is new', async () => {
  use('pull-to-refresh'); const el = $('#feed'); const shown = $('.reply-pull-to-refresh__indicator');
  await mi.createPullToRefresh(el, { onRefresh: async () => ({ message: '3 new messages' }) }).refresh();
  eq(shown.dataset.message, '3 new messages', 'shown'); await sleep(120); ok(live().includes('3 new messages'), 'announced');
  const quiet = mi.createPullToRefresh(el, { messages: { done: '' }, onRefresh: async () => 'a response body' }); await quiet.refresh();
  eq(el.dataset.state, 'idle', 'other values are ignored'); quiet.destroy();
});
await test('menu: stays on screen, and nothing clips it', async () => {
  const at = async (style, count = 3, options = {}) => {
    fixture.innerHTML = `<div style="position: fixed; overflow: hidden; width: 60px; height: 44px; ${style}"><div class="reply-menu"><button type="button" class="reply-menu__trigger">…</button>
      <div class="reply-menu__list">${'<button type="button" class="reply-menu__item">Duplicate this</button>'.repeat(count)}</div></div></div>`;
    const menu = mi.createMenu($('.reply-menu'), options); menu.open(); await sleep(200);
    const box = $('.reply-menu__list').getBoundingClientRect(); const button = $('.reply-menu__trigger').getBoundingClientRect();
    ok(box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight, `on screen: ${style}`);
    const last = $('.reply-menu__item:last-child'); last.scrollIntoView({ block: 'nearest' }); const r = last.getBoundingClientRect();
    eq(document.elementFromPoint(r.left + 5, r.top + 5), last, `not clipped: ${style}`);
    return { menu, box, button };
  };
  let { menu, box, button } = await at('top: 0; left: 40px'); eq(Math.round(box.left), Math.round(button.left), 'lines up with the button'); ok(box.top >= button.bottom, 'below');
  const list = $('.reply-menu__list'); menu.close(); await sleep(250); ok(!list.checkVisibility(), 'gone'); menu.open(); menu.close(); menu.open(); await sleep(250); ok(list.checkVisibility({ visibilityProperty: true }), 'opened again on its way out');
  fixture.firstChild.style.top = '20px'; document.dispatchEvent(new Event('scroll')); eq(Math.round(list.getBoundingClientRect().top - box.top), 20, 'follows its button');
  menu.destroy(); ok(!list.hasAttribute('popover') && !list.style.length, 'cleaned up');
  ({ box, button } = await at('top: 0; right: 0')); ok(Math.abs(box.right - button.right) <= 8, 'right edge');
  ({ box, button } = await at('bottom: 0; left: 0')); ok(box.bottom <= button.top, 'above');
  await at('top: 45%; left: 0', 60);
  ({ box, button } = await at('top: 0; left: 300px', 3, { align: 'end' })); eq(Math.round(box.right), Math.round(button.right), 'align end');
  await at('top: 0; left: 0', 3, { align: 'end' });
});
await test('menu: works inside a dialog', async () => {
  fixture.innerHTML = '<dialog class="reply-dialog"><div class="reply-menu"><button type="button" class="reply-menu__trigger">m</button><div class="reply-menu__list"><button type="button" class="reply-menu__item">One</button></div></div></dialog>';
  const dialog = mi.createDialog($('dialog')); dialog.open(); mi.createMenu($('.reply-menu')).open(); await sleep(250);
  const r = $('.reply-menu__item').getBoundingClientRect(); eq(document.elementFromPoint(r.left + 5, r.top + 5), $('.reply-menu__item'), 'on top'); await dialog.close();
});
await test('tooltip: the pointer can reach it inside a dialog', async () => {
  fixture.innerHTML = '<dialog class="reply-dialog"><button data-reply-text="Hello">t</button></dialog><button id="out" data-reply-text="Out">o</button>';
  const dialog = mi.createDialog($('dialog')); const b = $('dialog button'); const t = mi.createTooltip(b, { placement: 'bottom' });
  const tip = document.getElementById(b.getAttribute('aria-describedby')); dialog.open(); t.show(); await sleep(250);
  const r = tip.getBoundingClientRect(); eq(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), tip, 'reachable');
  t.hide(); await dialog.close(); t.destroy(); ok(!tip.isConnected, 'removed');
  const out = $('#out'); const o = mi.createTooltip(out); const outTip = document.getElementById(out.getAttribute('aria-describedby'));
  eq(outTip.parentNode, document.body, 'outside, in the page'); $('dialog').append(out); o.show(); eq(outTip.parentNode, $('dialog'), 'follows its button'); o.destroy();
});
await test('names: tabs and accordion report values, and take them', () => {
  use('tabs'); const calls = [];
  const tabs = [...fixture.querySelectorAll('.reply-tabs__tab')]; tabs[1].dataset.value = 'activity';
  const t = mi.createTabs($('#plan-tabs'), { onChange: (...args) => calls.push(args.join('/')) });
  tabs[1].click(); tabs[2].click(); t.select('activity'); t.select(0); t.select('nothing');
  eq(calls.join(), 'activity/1,Team members/2,activity/1,Overview/0', 'tabs'); eq(tabs[0].getAttribute('aria-selected'), 'true', 'an unknown value changes nothing');
  use('accordion'); calls.length = 0;
  const triggers = [...fixture.querySelectorAll('.reply-accordion__trigger')]; triggers[1].dataset.value = 'privacy';
  const a = mi.createAccordion($('#faq'), { single: true, onChange: (...args) => calls.push(args.join('/')) });
  triggers[1].click(); a.toggle('privacy', false); a.toggle(0); a.toggle('nothing');
  eq(calls.join(), 'privacy/true/1,privacy/false/1,Can I change plans later?/true/0', 'accordion');
});
await test('messages: every text can be set, for one and for all', async () => {
  const fail = async () => { throw new Error('demo'); }; const quiet = () => {};
  const note = () => fixture.querySelector('.reply-error')?.textContent;
  // For one
  use('like-button'); mi.createLikeButton($('button'), { onChange: fail, onError: quiet, messages: { error: 'Like?' } }); $('button').click(); await sleep(20); eq(note(), 'Like?', 'like');
  use('progress-bar'); mi.createProgressBar($('#upload'), { messages: { complete: 'All up' } }).set(100);
  use('skeleton'); mi.createSkeleton($('#profile'), { messages: { loaded: 'Here it is' } }).setLoading(false);
  use('character-counter'); mi.createCharacterCounter($('#bio-counter'), { max: 60, warnAt: 60, messages: { limit: (n) => `max ${n}`, left: (n) => `${n} frei` } });
  eq($('.reply-character-counter__text').textContent, `${60 - $('textarea').value.length} frei`, 'counter'); eq(document.getElementById($('textarea').getAttribute('aria-describedby')).textContent, 'max 60', 'limit');
  const own = mi.createToaster({ container: fixture, messages: { label: 'Hinweise', dismiss: 'Schließen' } }); own.success('x');
  eq($('section').getAttribute('aria-label'), 'Hinweise', 'toaster'); eq($('.reply-toast__button').getAttribute('aria-label'), 'Schließen', 'dismiss'); own.destroy();
  await sleep(150); ok(live().includes('All up') && live().includes('Here it is'), 'announced');
  // For all, where an option still wins
  mi.configure({ messages: { toggle: { error: 'Nicht gespeichert' }, animatedList: { removed: 'Entfernt' }, copyButton: { copied: 'Kopiert' } } });
  try {
    use('toggle'); const input = $('input');
    mi.createToggle(input, { onChange: fail, onError: quiet, messages: { error: undefined } }); input.click(); await sleep(20); eq(note(), 'Nicht gespeichert', 'configured');
    mi.createToggle(input, { onChange: fail, onError: quiet, messages: { error: 'Mine' } }); input.click(); await sleep(20); eq(note(), 'Mine', 'option wins');
    use('animated-list'); await mi.createAnimatedList($('ul')).remove($('li')); await sleep(120); ok(live().includes('Entfernt'), 'list');
  } finally {
    mi.configure({ messages: { toggle: { error: undefined }, animatedList: { removed: undefined }, copyButton: { copied: undefined } } });
  }
  use('toggle'); mi.createToggle($('input'), { onChange: fail, onError: quiet }); $('input').click(); await sleep(20); ok(note().includes('back to how it was'), 'undefined brings back the default');
});
await test('tokens: work on part of a page, in CSS and JavaScript', () => {
  fixture.innerHTML = `<div style="--reply-duration-base: 2s; --reply-duration-slow: 3s; --reply-ease-out: linear"><input type="checkbox" class="reply-toggle">
    <div class="reply-progress-bar"><span class="reply-progress-bar__fill"></span></div><ul class="reply-animated-list"></ul></div>`;
  const time = (el, pseudo) => getComputedStyle(el, pseudo).transitionDuration.split(',')[0];
  eq(time($('input'), '::before'), '2s', 'toggle'); eq(time($('.reply-progress-bar__fill')), '3s', 'progress');
  const list = $('ul'); mi.createAnimatedList(list).update(() => list.append(document.createElement('li')));
  const timing = list.firstChild.getAnimations()[0].effect.getTiming(); eq(timing.duration, 2000, 'JavaScript'); eq(timing.easing, 'linear', 'easing');
  eq(mi.duration('base'), 220, 'the page keeps its own'); eq(mi.duration('base', list), 2000, 'duration()'); eq(mi.easing('out', list), 'linear', 'easing()');
});
await test('layers: the app’s own CSS wins, whatever its specificity', () => {
  const style = document.createElement('style'); style.textContent = '@layer reply, utilities; @layer utilities { .px-40 { padding-inline: 40px; } } button { border-radius: 3px; }';
  document.head.prepend(style);
  fixture.innerHTML = '<button class="reply-button px-40">a</button>'; const s = getComputedStyle($('button'));
  try { eq(s.paddingLeft, '40px', 'utility'); eq(s.borderRadius, '3px', 'plain rule'); eq(s.minHeight, '44px', 'the rest stays'); } finally { style.remove(); }
});
await test('setup: init() warns about wrong names and markup, and sets up the rest', async () => {
  const warnings = []; const original = console.warn; console.warn = (...args) => warnings.push(args);
  try {
    fixture.innerHTML = `<button id="typo" data-reply="tooltp">a</button><input id="manual" type="checkbox" data-reply="toggle"><div data-reply="toast"></div>
      <div id="broken" data-reply="tabs"></div><button id="good" data-reply="tooltip" data-reply-text="Hi">b</button>`;
    const stop = mi.init(fixture); mi.init(fixture);
    eq(warnings.length, 4, 'one warning each, also after a second init()');
    const [typo, manual, toast, broken] = warnings;
    ok(typo[0].includes('"tooltp"') && typo[0].includes('tooltip, ') && typo[1] === $('#typo'), typo[0]);
    ok(manual[0].includes('createToggle()') && manual[1] === $('#manual'), manual[0]); ok(toast[0].includes('createToaster()'), toast[0]);
    ok(broken[0].includes('.reply-tabs__list') && broken[1] === $('#broken'), broken[0]);
    ok($('#good').hasAttribute('aria-describedby'), 'the rest works'); stop();
    warnings.length = 0; for (const { id, html, auto } of catalog) if (auto && html) { use(id); mi.init(fixture)(); }
    eq(warnings.length, 0, 'the documented markup is fine');
  } finally { console.warn = original; }
});
await test('setup: create functions name what is missing', () => {
  const message = (fn) => { try { fn(); } catch (error) { return error.message; } return ''; };
  const says = (fn, ...parts) => { const text = message(fn); parts.forEach((part) => ok(text.includes(part), `expected "${part}" in "${text}"`)); };
  says(() => mi.createTabs(null), 'createTabs()', 'null'); says(() => mi.createToggle(undefined), 'createToggle()', 'undefined'); says(() => mi.createMenu('#menu'), 'createMenu()', '#menu');
  const cases = {
    menu: ['createMenu', '.reply-menu__trigger', '.reply-menu__list'], skeleton: ['createSkeleton', '.reply-skeleton__placeholder', '.reply-skeleton__content'],
    'character-counter': ['createCharacterCounter', '.reply-input', '.reply-character-counter__text'], accordion: ['createAccordion', '.reply-accordion__trigger', '.reply-accordion__panel'],
    'validated-form': ['createValidatedForm', '.reply-field__error', '.reply-input'], 'password-field': ['createPasswordField', '.reply-input'], 'autosave-status': ['createAutosaveStatus', '.reply-autosave-status__text', '.reply-autosave-status__retry'], 'connection-status': ['createConnectionStatus', '.reply-connection-status__text'], 'segmented-control': ['createSegmentedControl', '.reply-segmented-control__list', '.reply-segmented-control__indicator'], 'file-upload': ['createFileUpload', '.reply-file-upload__zone', '.reply-file-upload__list'], tabs: ['createTabs', '.reply-tabs__list', '.reply-tabs__tab', '.reply-tabs__panel'],
  };
  for (const [id, [create, ...parts]] of Object.entries(cases)) for (const part of parts) {
    use(id); const root = $(`.reply-${id}`) ?? fixture.firstElementChild; root.querySelectorAll(part).forEach((el) => el.remove()); says(() => mi[create](root), create, part, `<${root.localName}`);
  }
});
await test('dialog: one with fields stays open on an outside press', async () => {
  const press = async (inside, options) => {
    fixture.innerHTML = `<dialog class="reply-dialog">${inside}<button>ok</button></dialog>`; const el = $('dialog'); const d = mi.createDialog(el, options); d.open();
    el.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, clientX: 2, clientY: 2 })); el.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: 2, clientY: 2 }));
    await sleep(250); const { open } = el;
    if (open) { el.dispatchEvent(new Event('cancel', { bubbles: true, cancelable: true })); await sleep(250); ok(!el.open, `Escape still closes: ${inside}`); }
    d.destroy(); return open;
  };
  for (const html of ['<input>', '<input type="email">', '<input type="checkbox">', '<textarea></textarea>', '<select></select>', '<p contenteditable>x</p>']) ok(await press(html), `stays: ${html}`);
  for (const html of ['<p>text</p>', '<input type="hidden">', '<input type="submit">', '<input disabled>', '<input readonly>', '<fieldset disabled><input></fieldset>', '<p contenteditable="false">x</p>']) ok(!await press(html), `closes: ${html}`);
  ok(!await press('<input>', { closeOnBackdrop: true }), 'true wins'); ok(await press('', { closeOnBackdrop: false }), 'false wins');
});
await test('toggle and like button: set() is a new saved state, without a callback', async () => {
  let calls = 0; let finish; const save = () => { calls++; return new Promise((resolve, reject) => { finish = { resolve, reject: () => reject(new Error('demo')) }; }); };
  use('toggle'); const input = $('input'); input.checked = false; const t = mi.createToggle(input, { onChange: save, onError() {} });
  t.set(true); eq(input.checked, true, 'on'); eq(calls, 0, 'no callback');
  input.click(); finish.reject(); await sleep(20); eq(input.checked, true, 'goes back to it'); ok(fixture.querySelector('.reply-error'), 'message'); t.set(false); ok(!fixture.querySelector('.reply-error')?.textContent, 'message gone');
  input.click(); t.set(false); ok(!input.hasAttribute('aria-busy'), 'not busy'); finish.reject(); await sleep(20); eq(input.checked, false, 'a running save no longer decides'); ok(!fixture.querySelector('.reply-error')?.textContent, 'nor shows a message');
  input.click(); const old = finish; t.set(true); input.click(); old.resolve(); await sleep(20); finish.reject(); await sleep(20); eq(input.checked, true, 'back to set(), not to the older save');
  use('like-button'); const b = $('button'); const count = () => $('.reply-like-button__count').textContent; const pressed = () => b.getAttribute('aria-pressed');
  calls = 0; const l = mi.createLikeButton(b, { onChange: save, onError() {} });
  l.set({ liked: true, count: 200 }); eq(`${pressed()} ${count()}`, 'true 200', 'both'); eq(calls, 0, 'no callback'); ok(!b.hasAttribute('data-burst'), 'no celebration');
  l.set({ count: 300 }); eq(`${pressed()} ${count()}`, 'true 300', 'count'); l.set({ liked: false }); eq(`${pressed()} ${count()}`, 'false 299', 'liked'); l.set({ count: 0 }); eq(count(), '0', 'zero');
  b.click(); eq(count(), '1', 'liked'); l.set({ count: 11 }); finish.reject(); await sleep(20); eq(`${pressed()} ${count()}`, 'false 10', 'a new count keeps the rollback');
  mi.createLikeButton(b); eq(count(), '10', 'kept when set up again');
});
await test('button: danger is red, readable, and has an outlined form', () => {
  const rgb = (color) => { const c = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d'); c.fillStyle = color; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const light = (c) => rgb(c).map((v) => v / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
  const contrast = (x, y) => { const [hi, lo] = [light(x), light(y)].sort((m, n) => n - m); return (hi + 0.05) / (lo + 0.05); };
  for (const scheme of ['light', 'dark']) {
    fixture.innerHTML = `<div style="color-scheme:${scheme};background:var(--reply-color-surface)"><button class="reply-button reply-button--danger">a</button><button class="reply-button reply-button--quiet reply-button--danger">b</button><i style="color:var(--reply-color-danger)"></i></div>`;
    const [solid, quiet] = [...fixture.querySelectorAll('button')].map((el) => getComputedStyle(el)); const red = getComputedStyle($('i')).color; const page = getComputedStyle($('div')).backgroundColor;
    eq(solid.backgroundColor, red, 'fill'); ok(contrast(solid.color, solid.backgroundColor) >= 4.5, `${scheme} text`);
    eq(quiet.color, red, 'quiet text'); eq(quiet.borderTopColor, red, 'quiet border'); eq(quiet.backgroundColor, 'rgba(0, 0, 0, 0)', 'no fill'); ok(contrast(quiet.color, page) >= 4.5, `${scheme} quiet text`);
  }
});

const frame = () => new Promise(requestAnimationFrame);
const near = (a, b, message, within = 6) => ok(Math.abs(a - b) <= within, `${message}: expected about ${b}, got ${a}`);
await test('toast: older ones slide when a new one arrives', async () => {
  const t = mi.createToaster({ container: fixture }); const top = (el) => el.getBoundingClientRect().top;
  t.success('one'); await sleep(350); const [one] = fixture.querySelectorAll('.reply-toast'); const start = top(one);
  const two = t.success('two'); near(top(one), start, 'no jump'); await sleep(60); const mid = top(one); const end = start - (one.nextElementSibling.offsetTop - one.offsetTop); ok(mid < start - 5 && mid > end + 0.5, `on its way ${start - mid}`);
  t.success('three'); near(top(one), mid, 'a third carries on'); await sleep(400);
  const rows = [...fixture.querySelectorAll('.reply-toast')]; eq(rows.length, 3, 'all'); near(top(rows[1]) - top(one), rows[1].offsetTop - one.offsetTop, 'settled', 1); ok(top(one) < start - 100, 'moved up twice');
  t.success('four'); const leaving = rows[1]; const was = top(leaving); two.dismiss(); near(top(leaving), was, 'leaving mid-slide does not jump'); await sleep(400); eq(fixture.querySelectorAll('.reply-toast').length, 3, 'gone'); t.destroy();
});
await test('list: items slide sideways too', async () => {
  fixture.innerHTML = '<ul class="reply-animated-list" style="display:grid;grid-template-columns:repeat(3,100px);gap:0;margin:0;padding:0;width:300px"><li>a</li><li>b</li><li>c</li><li>d</li></ul>';
  const [a, b, c, d] = $('ul').children; const l = mi.createAnimatedList($('ul')); const at = (el) => { const { left, top } = el.getBoundingClientRect(); return [left, top]; };
  const [from, first, below] = [at(b), at(a), at(d)]; const row = at(c);
  const removing = l.remove(a); near(at(b)[0], from[0], 'starts in place'); near(at(d)[0], below[0], 'wraps from its place'); near(at(d)[1], below[1], 'and row'); near(at(a)[0], first[0], 'the removed one stays put');
  await sleep(100); const x = at(b)[0]; ok(x < from[0] - 5 && x > first[0] + 1, `sliding ${x}`); await removing; await sleep(400);
  near(at(b)[0], first[0], 'arrived', 1); near(at(d)[0], row[0], 'up a row', 1); near(at(d)[1], row[1], 'up a row', 1);
});
await test('menu: only one item is highlighted, with mouse and keyboard', async () => {
  use('menu'); const m = mi.createMenu($('#file-menu')); m.open(); const items = [...fixture.querySelectorAll('.reply-menu__item')];
  const point = (el, pointerType = 'mouse') => el.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, pointerType }));
  point(items[1]); eq(document.activeElement, items[1], 'follows the pointer'); key(items[1], 'ArrowDown'); eq(document.activeElement, items[2] ?? items[0], 'the keyboard goes on from there');
  point(items[0], 'touch'); ok(document.activeElement !== items[0], 'not on touch'); items[0].disabled = true; const was = document.activeElement; point(items[0]); eq(document.activeElement, was, 'not on a disabled item');
  const hover = [...document.styleSheets].flatMap((sheet) => { try { return [...sheet.cssRules]; } catch { return []; } }).flatMap(function all(rule) { return [rule.selectorText ?? '', ...[...(rule.cssRules ?? []), ...(rule.styleSheet?.cssRules ?? [])].flatMap(all)]; }).filter((text) => /menu__item.*:hover/.test(text));
  eq(hover.join(), '', 'no separate hover style'); m.destroy();
});
await test('tooltip: the next one needs no wait', async () => {
  fixture.innerHTML = '<button data-reply-text="A">a</button><button data-reply-text="B">b</button><button data-reply-text="C">c</button>';
  const [a, b, c] = fixture.querySelectorAll('button'); const made = [a, b, c].map((el) => mi.createTooltip(el, { delay: 150 })); await sleep(350);
  const go = (el, type) => el.dispatchEvent(new PointerEvent(type, { pointerType: 'mouse' })); const isOpen = (el) => document.getElementById(el.getAttribute('aria-describedby')).matches(':popover-open');
  go(a, 'pointerenter'); await sleep(60); ok(!isOpen(a), 'the first waits'); await sleep(130); ok(isOpen(a), 'then opens');
  go(a, 'pointerleave'); go(b, 'pointerenter'); await sleep(30); ok(isOpen(b), 'the next at once'); ok(!isOpen(a), 'one at a time');
  go(b, 'pointerleave'); await sleep(200); ok(!isOpen(b), 'closed'); go(c, 'pointerenter'); await sleep(30); ok(isOpen(c), 'shortly after'); go(c, 'pointerleave'); await sleep(480);
  go(a, 'pointerenter'); await sleep(60); ok(!isOpen(a), 'waits again later'); made.forEach((t) => t.destroy());
});
await test('number: counts in 280ms with the shared easing, and keeps decimals', async () => {
  use('animated-number'); const el = $('#total'); const shown = () => el.querySelector('[aria-hidden]').textContent;
  const n = mi.createAnimatedNumber(el, { value: 4.5 }); eq(shown(), '4.5', 'decimals'); n.set(1000.25); eq($('.reply-sr-only').textContent, '1,000.25', 'spoken'); await sleep(360); eq(shown(), '1,000.25', 'done');
  n.set(7); await sleep(360); eq(shown(), '7', 'whole'); n.set(0.1 + 0.2); await sleep(360); eq(shown(), '0.3', 'no rounding noise'); n.set(1 / 3); await sleep(360); eq(shown(), '0.333', 'three at most');
  el.style.setProperty('--reply-ease-out', 'steps(2, end)'); el.style.setProperty('--reply-duration-slow', '400ms');
  mi.createAnimatedNumber(el, { value: 0 }).set(100); const seen = new Set(); for (let i = 0; i < 40; i++) { await frame(); seen.add(shown()); } eq([...seen].join(), '0,50,100', 'uses the tokens');
});
await test('pull to refresh: the result stays 600ms', async () => {
  use('pull-to-refresh'); const el = $('.reply-pull-to-refresh'); mi.createPullToRefresh(el, { onRefresh: async () => {} }).refresh();
  await sleep(450); eq(el.dataset.state, 'done', 'still there'); await sleep(300); eq(el.dataset.state, 'idle', 'gone');
});
await test('counter: says nothing until the limit is close', async () => {
  const setup = (max, options) => { use('character-counter'); const root = $('#bio-counter'); $('textarea').value = ''; mi.createCharacterCounter(root, { max, ...options }); return root; };
  const type = (n) => { const t = $('textarea'); t.value = 'x'.repeat(n); t.dispatchEvent(new Event('input')); return $('.reply-character-counter__text').textContent; };
  for (const [max, near] of [[1000, 100], [140, 14], [30, 5]]) { const root = setup(max); eq(type(max - near - 1), '', `quiet, ${max}`); eq(root.dataset.state, 'ok', 'ok'); eq(type(max - near), `${near} left`, `near, ${max}`); eq(root.dataset.state, 'near', 'near'); }
  const row = $('.reply-character-counter__status'); const height = row.offsetHeight; eq(type(0), '', 'quiet again'); eq(row.offsetHeight, height, 'the row keeps its height');
  setup(140, { warnAt: 50 }); eq(type(90), '50 left', 'warnAt'); setup(10, { warnAt: 0 }); eq(type(9), '', 'warnAt 0'); eq(type(12), '2 over', 'over always shows');
});
await test('form: a tick only when it says something', async () => {
  const row = (name) => `<div class="reply-field"><div class="reply-field__control"><input class="reply-input" name="${name}" required></div><div class="reply-field__error"><span></span></div></div>`;
  fixture.innerHTML = `<form>${row('name')}${row('user')}<button>go</button></form>`; const [name, user] = fixture.querySelectorAll('input');
  const tick = async (el) => { await sleep(260); return getComputedStyle(el.parentElement, '::after').opacity === '1' && el.closest('.reply-field').dataset.state === 'valid'; };
  const type = (el, value) => { el.focus(); el.value = value; el.dispatchEvent(new Event('input')); }; const leave = (el) => el.dispatchEvent(new Event('blur'));
  let answer; mi.createValidatedForm($('form'), { validators: { user: (value) => (value === 'bad' ? 'No' : '') }, onSubmit: () => answer });
  type(name, 'Kim'); leave(name); eq(name.closest('.reply-field').dataset.state, 'valid', 'still marked valid'); ok(!await tick(name), 'a filled field gets none');
  type(name, ''); leave(name); type(name, 'K'); ok(await tick(name), 'a corrected one does'); type(name, 'Kim'); leave(name); ok(await tick(name), 'also after more typing');
  type(user, 'kim'); leave(user); ok(await tick(user), 'your own check passed');
  answer = { errors: { user: 'Taken' } }; $('form').requestSubmit(); type(user, 'kim2'); ok(!await tick(user), 'not when only the server can tell');
  answer = undefined; $('form').requestSubmit(); $('form').reset(); type(name, 'Kim'); leave(name); ok(!await tick(name), 'starts over after a reset');
});
await test('shake: only for a blocked form', () => {
  fixture.innerHTML = '<button class="reply-button reply-loading-button" data-state="error"></button><button class="reply-button reply-copy-button" data-state="error"></button><div class="reply-field" data-shake><div class="reply-field__control"></div></div>';
  eq([...fixture.querySelectorAll('button, .reply-field__control')].map((el) => getComputedStyle(el).animationName).join(), 'none,none,reply-shake', 'animations');
});
const passwordField = `<div class="reply-password-field reply-field"><label class="reply-label" for="pw">Password</label>
  <div class="reply-password-field__control reply-field__control"><input class="reply-input" id="pw" name="pw" type="password" required><button type="button" class="reply-password-field__reveal">Show</button></div>
  <ul class="reply-password-field__rules"><li data-reply-rule=".{8,}">8 characters</li><li data-reply-rule="[0-9]">A number</li></ul><div class="reply-field__error"><span></span></div></div>`;
const typeInto = (el, value) => { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); };
await test('password: requirements update while typing, and say so', async () => {
  fixture.innerHTML = `${passwordField}<button id="next">next</button>`; const root = $('.reply-password-field'); const input = $('input'); const f = mi.createPasswordField(root);
  const met = () => [...root.querySelectorAll('li')].map((li) => Number(li.hasAttribute('data-met'))).join('');
  eq(met(), '00', 'start'); const list = root.querySelector('ul'); ok(input.getAttribute('aria-describedby').includes(list.id) && list.id, 'described'); ok(list.textContent.includes('A number, not met'), list.textContent);
  input.focus(); typeInto(input, 'abc1'); eq(met(), '01', 'number'); ok(list.textContent.includes('A number, met'), 'in words'); ok(!input.hasAttribute('aria-invalid'), 'no blame while typing'); ok(!input.validity.valid, 'blocks a plain form');
  root.querySelector('button').focus(); ok(!input.hasAttribute('aria-invalid'), 'not on the way to the Show button'); await sleep(1200); ok(document.body.textContent.includes('1 of 2 requirements met'), 'announced');
  $('#next').focus(); eq(input.getAttribute('aria-invalid'), 'true', 'after leaving'); input.focus(); typeInto(input, 'abcdefg1'); eq(met(), '11', 'all'); ok(!input.hasAttribute('aria-invalid') && input.validity.valid, 'fixed at once');
  typeInto(input, '😀1'.repeat(3)); eq(met(), '01', 'an emoji counts as one'); typeInto(input, ''); ok(!input.validity.customError, 'empty is up to required');
  input.value = 'abcdefg1'; f.update(); eq(met(), '11', 'update()'); f.destroy(); ok(!input.hasAttribute('aria-describedby') && !input.validity.customError && !list.textContent.includes('met'), 'cleaned up');
});
await test('password: show and hide', async () => {
  fixture.innerHTML = `<form>${passwordField}</form>`; const input = $('input'); const b = $('.reply-password-field__reveal'); const f = mi.createPasswordField($('.reply-password-field'));
  eq(b.getAttribute('aria-label'), 'Show password', 'name'); input.focus(); const down = new MouseEvent('mousedown', { bubbles: true, cancelable: true }); b.dispatchEvent(down); ok(down.defaultPrevented, 'a press keeps the cursor in the field');
  b.click(); eq(input.type, 'text', 'shown'); eq(`${b.textContent} ${b.getAttribute('aria-label')}`, 'Hide Hide password', 'button'); eq(input.getAttribute('spellcheck'), 'false', 'never sent to a spell checker');
  b.click(); eq(input.type, 'password', 'hidden'); b.click(); $('form').addEventListener('submit', (e) => e.preventDefault()); input.value = 'abcdefg1'; f.update(); $('form').requestSubmit(); eq(input.type, 'password', 'hidden again on submit');
  typeInto(input, 'abc1'); b.click(); $('form').reset(); await sleep(20); eq(fixture.querySelectorAll('[data-met]').length, 0, 'reset'); eq(input.type, 'password', 'hidden by reset');
  b.click(); f.destroy(); eq(input.type, 'password', 'hidden by destroy'); ok(!input.hasAttribute('spellcheck') && !b.hasAttribute('aria-label'), 'cleaned up');
});
await test('password: works in a validated form, in either setup order', async () => {
  for (const first of ['form', 'field']) {
    fixture.innerHTML = `<form>${passwordField}<button id="go">go</button></form>`; const input = $('input'); const root = $('.reply-password-field'); let sent = 0; const make = { form: () => mi.createValidatedForm($('form'), { onSubmit: () => { sent++; } }), field: () => mi.createPasswordField(root) };
    make[first](); make[first === 'form' ? 'field' : 'form'](); const error = () => $('.reply-field__error').textContent.trim();
    input.focus(); typeInto(input, 'abc'); root.querySelector('button').focus(); ok(root.dataset.state !== 'invalid', 'not on the way to the Show button'); $('#go').focus(); eq(root.dataset.state, 'invalid', 'after leaving'); ok(error(), 'message');
    $('form').requestSubmit(); eq(sent, 0, 'blocked'); eq(document.activeElement, input, 'focus'); typeInto(input, 'abcdefg1'); eq(root.dataset.state, 'valid', `clears on the same key, ${first} first`); $('form').requestSubmit(); eq(sent, 1, 'sent');
  }
});
await test('password: reveal and rules are optional, and a bad rule is skipped', () => {
  fixture.innerHTML = '<div class="reply-password-field"><input class="reply-input" type="password"></div>'; mi.createPasswordField(fixture.firstElementChild).destroy();
  fixture.innerHTML = passwordField.replace('[0-9]', '[0-9'); const { warn } = console; let warned = ''; console.warn = (text) => { warned += text; };
  try { mi.createPasswordField($('.reply-password-field')); } finally { console.warn = warn; }
  ok(warned.includes('[0-9'), 'warns'); typeInto($('input'), 'abcdefgh'); ok($('input').validity.valid, 'nobody gets stuck');
});
const autosave = (options) => {
  fixture.innerHTML = '<textarea id="doc"></textarea><div class="reply-autosave-status"><span class="reply-autosave-status__icon"></span><span class="reply-autosave-status__text"></span><button type="button" class="reply-autosave-status__retry" hidden>Try again</button></div>';
  const calls = []; const save = (value) => new Promise((resolve, reject) => { calls.push({ value, resolve, reject: () => reject(new Error('demo')) }); });
  const root = $('.reply-autosave-status'); return { calls, root, says: () => $('.reply-autosave-status__text').textContent, retry: $('.reply-autosave-status__retry'), status: mi.createAutosaveStatus(root, { save, delay: 60, onError: () => {}, ...options }) };
};
const leaving = () => { const event = new Event('beforeunload', { cancelable: true }); dispatchEvent(event); return event.defaultPrevented; };
await test('autosave: saves after a pause, one at a time, newest last', async () => {
  const { calls, root, says, status } = autosave(); eq(says(), '', 'nothing before the first change'); ok(!leaving(), 'free to leave');
  status.change('a'); eq(says(), 'Saving…', 'never says saved while it is not'); ok(leaving(), 'asks before leaving'); await sleep(30); status.change('ab'); await sleep(40); eq(calls.length, 0, 'waits for a pause');
  await sleep(40); eq(calls.map((c) => c.value).join(), 'ab', 'the newest'); status.change('abc'); await sleep(90); eq(calls.length, 1, 'no overlap');
  calls[0].resolve(); await sleep(10); eq(root.dataset.state, 'saving', 'a newer one is not saved yet'); eq(calls[1]?.value, 'abc', 'goes next'); calls[1].resolve(); await sleep(10); eq(says(), 'Saved', 'saved'); eq(root.dataset.state, 'saved', 'state'); ok(!leaving(), 'free to leave again');
  status.change('d'); const done = status.flush(); eq(calls[2]?.value, 'd', 'flush() does not wait'); calls[2].resolve(); eq(await done, true, 'true when saved'); eq(await status.flush(), true, 'nothing to do'); eq(calls.length, 3, 'no extra save'); status.destroy();
});
await test('autosave: a failure stays until it is saved, with retry', async () => {
  const errors = []; const { calls, root, says, retry, status } = autosave({ onError: (e) => errors.push(e.message) }); const field = $('#doc'); field.focus();
  status.change('a'); const done = status.flush(); calls[0].reject(); eq(await done, false, 'false when it failed'); eq(says(), 'Couldn’t save', 'says so'); eq(errors.join(), 'demo', 'onError'); ok(!retry.hidden, 'retry'); ok(leaving(), 'still asks before leaving');
  status.change('ab'); eq(root.dataset.state, 'error', 'typing does not hide it'); await sleep(90); eq(calls[1]?.value, 'ab', 'but tries again'); calls[1].reject(); await sleep(10);
  retry.focus(); retry.click(); eq(says(), 'Saving…', 'trying'); eq(document.activeElement, retry, 'keeps focus'); eq(retry.getAttribute('aria-disabled'), 'true', 'busy'); retry.click(); eq(calls.length, 3, 'once'); calls[2].reject(); await sleep(10); eq(says(), 'Couldn’t save', 'again'); ok(!retry.hasAttribute('aria-disabled'), 'can retry');
  retry.click(); calls[3].resolve(); await sleep(10); eq(says(), 'Saved', 'saved'); ok(retry.hidden, 'no retry'); eq(document.activeElement, field, 'focus goes back to the field');
  status.change('b'); status.flush(); calls[4].reject(); await sleep(10); dispatchEvent(new Event('online')); eq(calls.length, 6, 'tries when the connection is back'); calls[5].resolve(); await sleep(10); eq(says(), 'Saved', 'recovered'); status.destroy();
});
await test('autosave: announces failures and recovery, not every save', async () => {
  const { calls, status } = autosave({ messages: { saved: 'Stored', error: 'Not stored' } }); await sleep(20); const spoken = []; const watch = new MutationObserver((all) => all.forEach((m) => m.addedNodes.forEach((n) => { if (m.target.matches?.('[aria-live]')) spoken.push(n.textContent); }))); watch.observe(document.body, { childList: true, subtree: true });
  const go = async (works) => { status.change({}); status.flush(); calls.at(-1)[works ? 'resolve' : 'reject'](); await sleep(130); };
  await go(true); await go(true); await go(false); await go(false); await go(true); await go(true); watch.disconnect(); eq(spoken.filter((line) => /stored$/i.test(line)).join(), 'Stored,Not stored,Stored', 'announced'); status.destroy();
});
await test('autosave: nothing typed is lost', async () => {
  let t = autosave(); t.status.change('last'); t.status.destroy(); eq(t.calls.map((c) => c.value).join(), 'last', 'destroy saves first'); ok(!leaving(), 'listener removed'); t.calls[0].resolve(); await sleep(10); eq(t.says(), '', 'cleaned up');
  t = autosave({ delay: 5000 }); t.status.change('x'); Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.visibilityState; eq(t.calls.length, 1, 'when the page is hidden'); t.calls[0].resolve(); await sleep(10); t.status.destroy();
  t = autosave({ warnOnLeave: false, save: () => { throw new Error('sync'); } }); t.status.change('x'); ok(!leaving(), 'warnOnLeave'); eq(await t.status.flush(), false, 'a save that throws counts as failed'); t.status.destroy();
});
const inRtl = async (work) => { document.documentElement.dir = 'rtl'; try { await work(); } finally { document.documentElement.removeAttribute('dir'); } };
await test('right to left: styles mirror, and follow a nested dir', async () => {
  const measure = () => {
    fixture.innerHTML = '<div id="box"><input type="checkbox" class="reply-toggle" checked><div class="reply-progress-bar" style="width:200px;--reply-progress:.25"><span class="reply-progress-bar__fill"></span></div><div class="reply-progress-bar" data-state="indeterminate" style="width:200px"><span class="reply-progress-bar__fill"></span></div><div class="reply-field" data-state="invalid"><div class="reply-field__control"><input class="reply-input"></div></div><div class="reply-toast">x</div></div>';
    const [bar, unknown] = fixture.querySelectorAll('.reply-progress-bar'); const visible = (el) => { const [a, b] = [el.firstElementChild, el].map((x) => x.getBoundingClientRect()); return [Math.round(a.left - b.left), Math.round(b.right - a.right)]; };
    const thumb = getComputedStyle($('.reply-toggle'), '::before'); const icon = getComputedStyle($('.reply-field__control'), '::after'); const toast = getComputedStyle($('.reply-toast'));
    const [slide] = unknown.firstElementChild.getAnimations(); slide.pause(); slide.currentTime = 0;
    return { thumb: [parseFloat(thumb.left), parseFloat(thumb.right)], shift: parseFloat(thumb.translate), fill: visible(bar), slide: visible(unknown), icon: [parseFloat(icon.left), parseFloat(icon.right)], pad: [toast.paddingLeft, toast.paddingRight] };
  };
  const ltr = measure(); eq(ltr.shift, 18, 'thumb'); eq(ltr.fill.join(), '-150,150', 'fill'); eq(ltr.slide.join(), '-80,200', 'slide');
  const mirrored = (rtl) => { eq(rtl.shift, -ltr.shift, 'thumb moves the other way'); for (const name of ['thumb', 'fill', 'slide', 'icon', 'pad']) eq(rtl[name].join(), [...ltr[name]].reverse().join(), name); };
  await inRtl(() => {
    mirrored(measure()); const box = $('#box'); const shift = () => parseFloat(getComputedStyle($('.reply-toggle'), '::before').translate);
    box.style.setProperty('--reply-duration-base', '0ms'); box.dir = 'ltr'; eq(shift(), 18, 'ltr inside rtl'); box.dir = 'auto'; box.prepend('שלום'); eq(shift(), -18, 'dir="auto"');
  });
});
await test('right to left: menu lines up, and turns around at the edge', () => inRtl(() => {
  const at = (style, options) => { fixture.innerHTML = catalog.find((c) => c.id === 'menu').html; const root = $('.reply-menu'); root.style.cssText = `position:fixed;top:20px;${style}`; const m = mi.createMenu(root, options); m.open(); const list = $('.reply-menu__list'); list.style.scale = '1'; list.style.transition = 'none'; const [a, b] = [list, $('.reply-menu__trigger')].map((el) => el.getBoundingClientRect()); const origin = getComputedStyle(list).transformOrigin.split(' ').map(parseFloat)[0]; m.destroy(); return { a, b, origin }; };
  let { a, b, origin } = at('left:300px'); near(a.right, b.right, 'start is the right edge', 1); near(origin, a.width, 'grows from there', 1);
  ({ a, b, origin } = at('left:300px', { align: 'end' })); near(a.left, b.left, 'end is the left edge', 1); near(origin, 0, 'grows from there', 1);
  ({ a, b } = at('left:10px')); near(a.left, b.left, 'no room on the left', 1);
}));
await test('right to left: toasts, list items and tooltips', () => inRtl(async () => {
  const t = mi.createToaster(); const shown = t.success('one'); await sleep(300); const toast = document.querySelector('.reply-toast'); const at = () => toast.getBoundingClientRect().left; near(at(), 16, 'in the left corner', 1);
  shown.dismiss(); await sleep(110); ok(at() < 15, `leaves to the left ${at()}`); t.destroy();
  use('animated-list'); const l = mi.createAnimatedList($('ul')); const [item] = $('ul').children; const start = item.getBoundingClientRect().left; l.remove(item); near(item.getBoundingClientRect().left, start, 'starts in place', 1); await sleep(110); ok(item.getBoundingClientRect().left > start + 2, 'leaves to the right'); await sleep(300);
  fixture.innerHTML = '<div dir="ltr"><button data-reply-text="Hi!">x</button></div>'; const b = $('button'); const tip = mi.createTooltip(b); tip.show(); eq(getComputedStyle(document.getElementById(b.getAttribute('aria-describedby'))).direction, 'ltr', 'the tooltip reads like its button'); tip.destroy();
}));
await test('toast: update() changes one in place', async () => {
  const t = mi.createToaster({ container: fixture }); const el = () => $('.reply-toast'); const words = () => $('.reply-toast__message').textContent; let ended = 0; let used = 0;
  const one = t.show({ message: 'Sending', type: 'loading', action: { label: 'Cancel', onClick: () => { used++; } }, onEnd: () => { ended++; } }); await sleep(30); const first = el(); const [cancel] = fixture.querySelectorAll('.reply-toast__button'); cancel.focus();
  one.update({ message: 'Sent', type: 'success', action: undefined, duration: 1000 }); eq(el(), first, 'the same toast'); eq(words(), 'Sent', 'text'); eq(first.dataset.type, 'success', 'type'); eq(fixture.querySelectorAll('.reply-toast__button').length, 1, 'action gone'); eq(document.activeElement, $('.reply-toast__button'), 'focus kept'); await sleep(1200); ok(el(), 'waits while focused');
  document.activeElement.blur(); await sleep(1400); ok(!el(), 'then leaves'); eq(`${ended} ${used}`, '1 0', 'onEnd once'); one.update({ message: 'late' }); ok(!el(), 'no way back'); t.destroy();
  const s = mi.createToaster({ container: fixture, max: 1 }); const a = s.error('a'); const b = s.error('b'); b.update({ message: 'b2' }); a.dismiss(); await sleep(250); eq(words(), 'b2', 'also while it waits'); s.destroy();
});
await test('toast: promise() follows a task', async () => {
  const t = mi.createToaster({ container: fixture }); const last = () => [...fixture.querySelectorAll('.reply-toast')].at(-1); const words = () => last()?.querySelector('p').textContent; const errors = []; const texts = { loading: 'Working', success: (n) => `${n} sent`, error: (e) => `No: ${e.message}`, onError: (e) => errors.push(e.message) };
  let finish; t.promise(new Promise((resolve) => { finish = resolve; }), texts); eq(`${last().dataset.type} ${words()}`, 'loading Working', 'loading'); finish(3); await sleep(10); eq(`${last().dataset.type} ${words()} ${fixture.querySelectorAll('.reply-toast').length}`, 'success 3 sent 1', 'success');
  t.promise(Promise.reject(new Error('x')), texts); await sleep(10); eq(`${last().dataset.type} ${words()}`, 'error No: x', 'error'); eq(errors.join(), 'x', 'onError');
  t.promise(new Promise((resolve) => { finish = resolve; }), texts).dismiss(); await sleep(250); let count = fixture.querySelectorAll('.reply-toast').length; finish(1); await sleep(10); eq(fixture.querySelectorAll('.reply-toast').length, count, 'closed: a success stays away');
  let fail; t.promise(new Promise((_, reject) => { fail = reject; }), texts).dismiss(); await sleep(250); count = fixture.querySelectorAll('.reply-toast').length; fail(new Error('y')); await sleep(10); eq(fixture.querySelectorAll('.reply-toast').length, count + 1, 'closed: a failure comes back'); t.destroy();
});
await test('skeleton: empty and error', async () => {
  const markup = '<div id="s"><div class="reply-skeleton__placeholder"></div><div class="reply-skeleton__content" hidden>x</div><div class="reply-skeleton__empty" hidden><p>No files</p></div><div class="reply-skeleton__error" hidden><p>Couldn’t load</p><button>Try again</button></div></div>';
  fixture.innerHTML = markup; const root = $('#s'); const s = mi.createSkeleton(root, { delay: 0, minDuration: 0 }); const shown = () => [...root.children].filter((el) => !el.hidden).map((el) => el.className.split('__')[1]).join();
  eq(shown(), 'placeholder', 'loading'); s.set('error'); eq(shown(), 'error', 'error'); eq(root.getAttribute('aria-busy'), 'false', 'not busy'); await sleep(130); const spoken = [...document.querySelectorAll('[aria-live=assertive]')].map((el) => el.textContent).join(); ok(spoken.includes('Couldn’t load') && !spoken.includes('Try again'), 'announced without its button');
  $('#s button').focus(); s.set('loading'); eq(shown(), 'placeholder', 'again'); eq(document.activeElement, root, 'focus kept'); s.set('empty'); eq(shown(), 'empty', 'empty'); s.setLoading(false); eq(shown(), 'content', 'content'); s.destroy();
  fixture.innerHTML = markup; const slow = mi.createSkeleton($('#s'), { state: 'loading', delay: 0, minDuration: 100 }); await sleep(20); slow.set('ready'); slow.set('empty'); await sleep(120); eq([...$('#s').children].findIndex((el) => !el.hidden), 2, 'the newest result wins'); slow.destroy();
  use('character-counter'); fixture.innerHTML = '<div id="s"><div class="reply-skeleton__placeholder"></div><div class="reply-skeleton__content"></div></div>'; let message = ''; try { mi.createSkeleton($('#s')).set('empty'); } catch (error) { message = error.message; } ok(message.includes('.reply-skeleton__empty'), 'names what is missing');
});
await test('segmented control: the highlight follows the choice', async () => {
  const option = (value, checked = '') => `<label class="reply-segmented-control__option"><input type="radio" name="view" value="${value}" ${checked}><span>${value}</span></label>`;
  fixture.innerHTML = `<form><fieldset class="reply-segmented-control"><legend>View</legend><div class="reply-segmented-control__list">${option('list', 'checked')}${option('calendar')}${option('map')}<span class="reply-segmented-control__indicator"></span></div></fieldset></form>`;
  const seen = []; const c = mi.createSegmentedControl($('fieldset'), { onChange: (v) => seen.push(v) }); const box = (el) => { const { left, width } = el.getBoundingClientRect(); return `${Math.round(left)} ${Math.round(width)}`; }; const [list, calendar, map] = fixture.querySelectorAll('label'); const mark = () => box($('.reply-segmented-control__indicator'));
  eq(mark(), box(list), 'start'); await sleep(60); $('input[value=calendar]').click(); eq(seen.join(), 'calendar', 'onChange'); await sleep(320); eq(mark(), box(calendar), 'moved');
  c.set('map'); await sleep(320); eq(mark(), box(map), 'set()'); eq(seen.length, 1, 'without onChange'); $('form').reset(); await sleep(340); eq(mark(), box(list), 'reset'); eq(new FormData($('form')).get('view'), 'list', 'a native field'); c.destroy();
  await inRtl(async () => { mi.createSegmentedControl($('fieldset')); near(parseInt(mark()), parseInt(box(list)), 'right to left', 1); });
});
await test('notification badge: one pop when it goes up, hidden at 0', async () => {
  fixture.innerHTML = '<button>Inbox<span class="reply-notification-badge" data-reply-count="3"></span></button>'; const el = $('span'); const b = mi.createNotificationBadge(el); const shown = () => el.firstElementChild.textContent; const moves = () => el.getAnimations().length;
  eq($('button').textContent, 'Inbox3 3 new', 'part of the name'); eq(moves(), 0, 'still at first'); b.set(4); eq(shown(), '4', 'count'); eq(moves(), 1, 'pops'); const [first] = el.getAnimations(); b.set(5); eq(el.getAnimations()[0], first, 'one pop for several'); await sleep(350); eq(moves(), 0, 'then still');
  b.set(2); eq(moves(), 0, 'no pop on the way down'); b.set(120); eq(shown(), '99+', 'max'); ok(el.textContent.includes('120 new'), 'exact number in words'); await sleep(300); b.set(0); b.set(1); await sleep(300); ok(!el.hidden && shown() === '1', 'a new one during the exit'); b.set(0); await sleep(300); ok(el.hidden, 'hidden'); b.destroy();
});
await test('connection status: stays while offline, then says it is back', async () => {
  fixture.innerHTML = '<div class="reply-connection-status"><p class="reply-connection-status__text"></p></div>'; const el = $('div'); const seen = []; const c = mi.createConnectionStatus(el, { online: true, delay: 50, backFor: 100, onChange: (v) => seen.push(v) }); const height = () => el.offsetHeight;
  eq(height(), 0, 'takes no space'); dispatchEvent(new Event('offline')); await sleep(20); dispatchEvent(new Event('online')); await sleep(60); eq(el.dataset.state, 'idle', 'a short drop goes unnoticed');
  c.set(false); await sleep(400); eq(el.dataset.state, 'offline', 'offline'); eq(height(), 40, 'open'); eq(el.textContent, 'You’re offline', 'says so'); c.set(true); eq(el.dataset.state, 'online', 'back'); await sleep(450); eq(height(), 0, 'closed again'); eq(seen.join(), 'false,true,false,true', 'onChange');
  c.destroy(); mi.createConnectionStatus(el, { online: false }).destroy(); eq(el.dataset.state, 'idle', 'cleaned up');
});
await test('reorderable list: drag, buttons and Escape', async () => {
  const row = (n) => `<li style="height:48px"><span class="reply-reorderable-list__handle"></span><span class="reply-reorderable-list__label">${n}</span><button class="reply-reorderable-list__move" data-reply-move="up">u</button><button class="reply-reorderable-list__move" data-reply-move="down">d</button></li>`;
  fixture.innerHTML = `<ul class="reply-reorderable-list">${['a', 'b', 'c', 'd'].map(row).join('')}</ul>`; const ul = $('ul'); const moves = []; const r = mi.createReorderableList(ul, { onMove: (from, to) => moves.push(`${from}>${to}`) });
  const order = () => [...ul.querySelectorAll('.reply-reorderable-list__label')].map((el) => el.textContent).join(''); const item = (n) => [...ul.children].find((el) => el.textContent.trim().startsWith(n)); const btn = (n, way) => item(n).querySelector(`[data-reply-move=${way}]`);
  eq(btn('a', 'up').getAttribute('aria-disabled'), 'true', 'first cannot go up'); btn('a', 'up').click(); eq(order(), 'abcd', 'stays');
  btn('b', 'up').focus(); btn('b', 'up').click(); eq(order(), 'bacd', 'button'); eq(document.activeElement, btn('b', 'up'), 'focus kept'); eq(btn('b', 'up').getAttribute('aria-disabled'), 'true', 'now first'); eq(moves.join(), '1>0', 'onMove'); await sleep(300);
  const pointer = (type, y, el = ul) => el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 7, button: 0, clientY: y })); const top = (n) => item(n).getBoundingClientRect().top;
  ul.scrollIntoView({ block: 'center' }); let y = top('b') + 24; pointer('pointerdown', y, item('b').querySelector('.reply-reorderable-list__handle')); await sleep(30); ok(item('b').hasAttribute('data-held'), 'held'); const restA = top('a'); pointer('pointermove', y + 80); await sleep(300); near(top('b'), y - 24 + 80, 'follows the pointer', 1); near(top('a'), restA - 48, 'a gap opens', 1); eq(order(), 'bacd', 'not yet');
  pointer('pointerup', y + 80); eq(order(), 'acbd', 'dropped'); eq(moves.at(-1), '0>2', 'onMove'); near(top('b'), y - 24 + 80, 'settles from the hand', 3); await sleep(300); eq(ul.innerHTML.includes('translate'), false, 'no styles left');
  y = top('a') + 24; pointer('pointerdown', y, item('a').querySelector('.reply-reorderable-list__handle')); pointer('pointermove', y + 200); await sleep(50); key(document.body, 'Escape'); eq(order(), 'acbd', 'Escape'); eq(moves.length, 2, 'no move'); pointer('pointerup', y); eq(moves.length, 2, 'nor later'); await sleep(300);
  await r.move(3, 0); eq(order(), 'dacb', 'from code'); r.destroy(); ok(!ul.querySelector('[aria-disabled]'), 'cleaned up');
});
await test('file upload: progress, failure, retry, cancel and refusals', async () => {
  const html = (more) => `<div class="reply-file-upload"><label class="reply-file-upload__zone">Files <input type="file" ${more}></label><ul class="reply-file-upload__list"></ul></div>`; fixture.innerHTML = html('multiple accept=".txt,image/*"'); const jobs = []; const seen = []; const errors = [];
  const upload = (file, tools) => new Promise((resolve, reject) => { jobs.push({ file, ...tools, resolve, reject: () => reject(new Error('demo')) }); }); const u = mi.createFileUpload($('div'), { upload, parallel: 2, maxSize: 10, onChange: (files) => seen.push(files.map((f) => `${f.file.name}=${f.result}`).join()), onError: (e, f) => errors.push(f.name) });
  const f = (name, type = 'text/plain', size = 3) => new File(['x'.repeat(size)], name, { type }); const row = (name) => [...fixture.querySelectorAll('li')].find((el) => el.textContent.includes(name) && !el.inert); const state = (name) => row(name)?.dataset.state; const press = (name, i) => row(name).querySelectorAll('button')[i];
  const data = new DataTransfer(); [f('a.txt'), f('b.txt'), f('c.TXT'), f('p.png', 'image/png'), f('d.exe', ''), f('e.txt', 'text/plain', 11)].forEach((file) => data.items.add(file)); const zone = $('label'); const fire = (type, target) => { const event = new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: data }); target.dispatchEvent(event); return event; };
  ok(fire('dragover', zone).defaultPrevented && zone.hasAttribute('data-over'), 'shows it can be dropped'); ok(fire('drop', document.body).defaultPrevented, 'a miss does not leave the page'); eq(fixture.querySelectorAll('li').length, 0, 'nor adds'); fire('drop', zone); ok(!zone.hasAttribute('data-over'), 'done');
  eq(['a.txt', 'b.txt', 'c.TXT', 'p.png', 'd.exe', 'e.txt'].map(state).join(), 'uploading,uploading,waiting,waiting,rejected,rejected', 'states'); ok(row('e.txt').textContent.includes('Larger than 10 byte'), 'why'); const bar = row('a.txt').querySelector('[role=progressbar]'); ok(!bar.hasAttribute('aria-valuenow'), 'unknown at first'); jobs[0].onProgress(40); eq(bar.getAttribute('aria-valuenow'), '40', 'progress'); ok(row('a.txt').textContent.includes('40%'), 'in words');
  jobs[0].resolve(1); await sleep(10); eq(state('a.txt'), 'done', 'done'); eq(seen.at(-1), 'a.txt=1', 'onChange'); eq(state('c.TXT'), 'uploading', 'the next one starts');
  jobs[1].reject(); await sleep(10); eq(state('b.txt'), 'error', 'failed'); eq(errors.join(), 'b.txt', 'onError'); press('b.txt', 0).focus(); press('b.txt', 0).click(); eq(document.activeElement, press('b.txt', 1), 'focus kept'); eq(state('b.txt'), 'waiting', 'queued again');
  press('c.TXT', 1).click(); ok(jobs[2].signal.aborted, 'cancel aborts'); jobs[2].resolve(9); await sleep(250); ok(!row('c.TXT'), 'gone'); eq(state('b.txt'), 'uploading', 'takes its turn'); press('a.txt', 1).click(); eq(seen.at(-1), '', 'removed'); u.destroy(); ok(jobs.at(-1).signal.aborted, 'destroy aborts'); eq(fixture.querySelectorAll('li').length, 0, 'empty');
  fixture.innerHTML = html(''); const one = mi.createFileUpload($('div'), { upload }); one.add([f('x.txt')]); one.add([f('y.txt')]); await sleep(250); eq(fixture.querySelectorAll('li').length, 1, 'one file replaces the other'); eq(state('y.txt'), 'uploading', 'the new one'); one.destroy();
});
await test('accordion: eases in and out, instead of jumping most of the way at once', async () => {
  use('accordion'); const a = mi.createAccordion($('#faq')); const panel = [...fixture.querySelectorAll('.reply-accordion__panel')].find((el) => el.dataset.open === 'false'); const index = [...fixture.querySelectorAll('.reply-accordion__panel')].indexOf(panel); eq(panel.offsetHeight, 0, 'closed');
  const at = (part) => { const [move] = panel.getAnimations(); move.pause(); move.currentTime = move.effect.getComputedTiming().duration * part; return panel.offsetHeight; };
  a.toggle(index, true); const full = at(0.999); ok(full > 30, 'opens'); ok(at(0.25) < full * 0.35, 'starts gently'); near(at(0.5), full / 2, 'halfway', full * 0.1); ok(at(0.75) > full * 0.65, 'ends gently'); panel.getAnimations()[0].finish();
  a.toggle(index, false); ok(at(0.25) > full * 0.65, 'closes gently too'); a.destroy();
});
await test('illustration: a part that moves under the pointer is not a new hover', async () => {
  const { shapes, playable } = await import('../landing/bits.js');
  for (const [kind, shape] of Object.entries(shapes)) {
    fixture.innerHTML = `<svg viewBox="-32 -26 64 52" width="320" height="260"><g class="bit">${shape}</g></svg>`; const svg = $('svg'); const bit = $('.bit'); playable(svg); svg.scrollIntoView({ block: 'center' });
    const box = svg.getBoundingClientRect(); const under = (x, y) => document.elementFromPoint(box.left + (x + 32) * 5, box.top + (y + 26) * 5); let last; let flips = 0;
    const hover = () => { const now = under(-12, 0); if (now !== last) { const before = bit.className.baseVal; now.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); if (bit.className.baseVal !== before) flips++; last = now; } };
    hover(); bit.querySelectorAll('.b, .slide, .turn, .mark, .press').forEach((el) => { el.style.translate = '24px 0'; }); hover(); bit.querySelectorAll('[style]').forEach((el) => { el.style.translate = ''; }); hover();
    eq(flips, 1, kind);
  }
});
try {
  const old = new URLSearchParams(location.search).get('react') === '18';
  const { runReactTests, version } = await import(old ? './react-18.bundle.js' : './react.bundle.js');
  window.reactVersion = version;
  await runReactTests({ test, eq, ok, sleep, root: document.querySelector('#react') });
} catch (error) {
  results.push({ name: 'React bundle', pass: false, error: `${error.message}. Run npm run build:test.` });
}

const failed = results.filter((r) => !r.pass);
document.querySelector('#summary').textContent = `${results.length - failed.length} of ${results.length} passed`;
document.querySelector('#summary').insertAdjacentHTML('afterend', failed.map((f) => `<p class="fail"></p>`).join(''));
document.querySelectorAll('p.fail').forEach((p, i) => { p.textContent = `${failed[i].name}: ${failed[i].error}`; });
window.results = results;
