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
  use('character-counter'); const root = $('#bio-counter'); mi.createCharacterCounter(root, { max: 30 }); const t = $('textarea');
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
  use('character-counter'); mi.createCharacterCounter($('#bio-counter'), { max: 60, messages: { limit: (n) => `max ${n}`, left: (n) => `${n} frei` } });
  eq($('.reply-character-counter__text').textContent, '27 frei', 'counter'); eq(document.getElementById($('textarea').getAttribute('aria-describedby')).textContent, 'max 60', 'limit');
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
