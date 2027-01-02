// Runs in a page that scripts/test.mjs makes, which provides pressKey() and leaves the results in window.results.
import '@lit-labs/ssr-client/lit-element-hydrate-support.js'; // before anything that imports Lit
import axe from 'axe-core';
import 'small-replies';

const fixture = document.querySelector('#fixture');
const results = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const ok = (value, message) => { if (!value) throw new Error(message); };
const eq = (a, b, message) => ok(Object.is(a, b), `${message}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);
/** Retries a check for a while, because a busy machine can be late. */
async function soon(check) {
  for (const end = performance.now() + 5000; ;) {
    try { return check(); } catch (error) { if (performance.now() > end) throw error; }
    await sleep(15);
  }
}
/** Waits for the motion of elements to end, however late a busy machine starts it. */
const still = (...elements) => Promise.all(elements.flatMap((el) => el.getAnimations()).map((one) => one.finished.catch(() => {})));
async function test(name, fn) {
  try { await fn(); results.push({ name, pass: true }); }
  catch (error) { results.push({ name, pass: false, error: error.message }); }
  fixture.replaceChildren();
}

const show = async (style = '') => {
  fixture.innerHTML = `<reply-complete-button style="${style}">Complete</reply-complete-button>`;
  await fixture.firstElementChild.updateComplete;
  return fixture.firstElementChild;
};
const part = (el, selector) => el.shadowRoot.querySelector(selector);
const inner = (el) => part(el, 'button');
const state = (el) => inner(el).dataset.state;
const width = (el) => Math.round(part(el, '.pill').getBoundingClientRect().width);
const listen = (el, type, act = () => {}) => {
  const events = [];
  el.addEventListener(type, (event) => { events.push(event); act(event); });
  return events;
};
async function accessible(el) {
  const { violations } = await axe.run(el);
  eq(violations.map(({ id }) => id).join(), '', 'accessibility problems');
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

await test('from a server: is the same, and works', async () => {
  const el = document.querySelector('#server reply-complete-button');
  await el.updateComplete;
  eq(el.shadowRoot.querySelectorAll('button').length, 1, 'buttons');
  el.click(); await soon(() => eq(state(el), 'success', 'done'));
});

await test('shrinks to a circle, turns green, and comes back', async () => {
  const el = await show();
  await accessible(el);
  const [full, height, place] = [width(el), inner(el).offsetHeight, el.offsetWidth];
  ok(full > height * 1.5, `wide at first: ${full}`);
  const middle = (selector) => { const box = part(el, selector).getBoundingClientRect(); return Math.round(box.left + box.width / 2); };
  const inOne = (when) => ['.pill', '.label', '.spinner', '.check'].forEach((one) => ok(Math.abs(middle(one) - middle('button')) <= 1, `${when}: ${one} is in the middle`));
  eq(full, inner(el).offsetWidth, 'the pill covers the button'); inOne('at first');
  inner(el).click(); await el.updateComplete;
  eq(state(el), 'loading', 'state');
  await soon(() => eq(width(el), reduced ? full : height, 'width while it runs'));
  eq(inner(el).offsetHeight, height, 'same height'); eq(el.offsetWidth, place, 'keeps its place'); inOne('as a circle');
  await soon(() => eq(state(el), 'success', 'done'));
  await soon(() => eq(getComputedStyle(part(el, '.pill')).backgroundColor, 'rgb(21, 128, 61)', 'green'));
  await accessible(el);
  await soon(() => eq(state(el), 'idle', 'back')); await soon(() => eq(width(el), full, 'full width'));
});

for (const appearance of ['circle', 'checkbox', 'fill', 'underline', 'key']) {
  await test(`${appearance}: works, and with reduced motion nothing moves`, async () => {
    const el = await show();
    el.setAttribute('appearance', appearance); await el.updateComplete;
    const box = () => { const { x, y, width: w, height } = part(el, '.pill').getBoundingClientRect(); return [x, y, w, height].map(Math.round).join(); };
    const moves = () => inner(el).getAnimations({ subtree: true }).map((one) => one.transitionProperty ?? one.animationName)
      .filter((name) => /width|inset|top|bottom|scale|translate|transform|dash|turn|pace|pop|tick/.test(name));
    await sleep(500); await accessible(el); // the look has changed
    const [rest, place] = [box(), el.offsetWidth];
    el.click(); await el.updateComplete; await sleep(80);
    eq(moves().length > 0, !reduced, `moving at first: ${moves()}`);
    await sleep(520); await accessible(el);
    if (reduced) eq(box(), rest, 'the shape while it works');
    await soon(() => eq(state(el), 'success', 'done')); await sleep(80);
    if (reduced) eq(moves().join(), '', 'moving when done');
    eq(el.offsetWidth, place, 'keeps its place');
    await sleep(600); eq(getComputedStyle(part(el, '.check')).opacity, '1', 'check'); await accessible(el);
  });
}

await test('has the circle for a look it does not know', async () => {
  const el = await show();
  el.setAttribute('appearance', 'square'); await el.updateComplete;
  eq(inner(el).dataset.appearance, 'circle', 'look');
});

await test('waits for your work, reads out each step, and keeps focus', async () => {
  const el = await show();
  const said = () => part(el, '[role="status"]').textContent;
  let finish;
  const presses = listen(el, 'reply-action', (event) => event.detail.waitUntil(new Promise((resolve) => { finish = resolve; })));
  el.focus(); await window.pressKey('Enter');
  await soon(() => eq(said(), 'Completing', 'while it runs'));
  await window.pressKey('Space'); el.click(); await sleep(1000);
  eq(presses.length, 1, 'only once'); eq(state(el), 'loading', 'still waits');
  eq(inner(el).getAttribute('aria-disabled'), 'true', 'busy'); await accessible(el);
  finish(); await soon(() => eq(said(), 'Completed', 'done'));
  eq(el.shadowRoot.activeElement, inner(el), 'focus');
});

await test('says when it failed, and can try again', async () => {
  const el = await show();
  const full = width(el);
  const logged = [];
  const real = console.error;
  console.error = (error) => logged.push(error.message);
  try {
    el.addEventListener('reply-action', (event) => event.detail.waitUntil(Promise.reject(new Error('Offline'))), { once: true });
    el.click(); await soon(() => eq(part(el, '[role="alert"]').textContent, 'That didn’t work. Try again.', 'message'));
  } finally { console.error = real; }
  eq(logged.join(), 'Offline', 'in the console');
  await soon(() => eq(width(el), full, 'full width again')); eq(el.offsetWidth, full, 'the message does not widen it'); await accessible(el);
  el.click(); await el.updateComplete; eq(part(el, '[role="alert"]').textContent, '', 'cleared');
  await soon(() => eq(state(el), 'success', 'worked'));
});

await test('takes its colors and size from the page', async () => {
  const el = await show('--reply-size: 40px; --reply-surface: rgb(1, 2, 3)');
  eq(inner(el).offsetHeight, 40, 'height'); eq(getComputedStyle(part(el, '.pill')).backgroundColor, 'rgb(1, 2, 3)', 'color');
});

/* ---- Tabs ---- */

const showTabs = async (names, inside = 'width: 500px', active) => {
  fixture.innerHTML = `<div style="${inside}"><reply-tab-group label="Project">
    ${names.map((name, i) => `<reply-tab panel="p${i}">${name}</reply-tab>`).join('')}
    ${names.map((name, i) => `<reply-tab-panel name="p${i}" ${i === active ? 'active' : ''}>About ${name}</reply-tab-panel>`).join('')}
  </reply-tab-group></div>`;
  const el = fixture.querySelector('reply-tab-group');
  await el.updateComplete; await sleep(60);
  return el;
};
const tabsOf = (el) => [...el.querySelectorAll('reply-tab')];
const panelsOf = (el) => [...el.querySelectorAll('reply-tab-panel')];
const chosenTab = (el) => tabsOf(el).find((tab) => tab.getAttribute('aria-selected') === 'true');
const chosen = (el) => tabsOf(el).filter((tab) => tab.getAttribute('aria-selected') === 'true').map((tab) => tab.textContent).join();
const shown = (el) => panelsOf(el).filter((one) => one.checkVisibility()).map((one) => one.textContent).join();
const settle = async (el) => { await el.updateComplete; await Promise.all(panelsOf(el).map((one) => one.updateComplete)); };
/** The line is right under the text of the chosen tab. */
const lineFits = (el) => {
  const line = part(el, '.line').getBoundingClientRect();
  const text = part(chosenTab(el), '.text').getBoundingClientRect();
  ok(Math.abs(line.left - text.left) <= 1 && Math.abs(line.width - text.width) <= 1, `line ${line.left} ${line.width}, text ${text.left} ${text.width}`);
};
const running = (el) => [part(el, '.line'), ...panelsOf(el)].flatMap((one) => one.getAnimations()).length;

await test('tabs from a server: are the same, and work', async () => {
  const el = document.querySelector('#server reply-tab-group');
  await el.updateComplete; await sleep(60);
  eq(chosen(el), 'Two', 'active'); eq(shown(el), 'Second', 'content'); lineFits(el);
  tabsOf(el)[0].click(); await settle(el); eq(shown(el), 'First', 'content');
});

await test('tabs: the line slides to the chosen one, and stretches', async () => {
  const el = await showTabs(['One', 'A much longer name', 'Three']);
  await accessible(el); eq(chosen(el), 'One', 'first'); eq(shown(el), 'About One', 'content'); lineFits(el); eq(running(el), 0, 'still at first');
  const width = () => part(el, '.line').getBoundingClientRect().width;
  tabsOf(el)[2].click(); await settle(el);
  eq(running(el) > 0, !reduced, 'moving'); eq(chosen(el), 'Three', 'chosen'); eq(shown(el), 'About Three', 'content');
  if (reduced) lineFits(el);
  else {
    let widest = 0;
    for (let i = 0; i < 25; i++) { widest = Math.max(widest, width()); await sleep(12); }
    ok(widest > part(chosenTab(el), '.text').offsetWidth * 2, `stretches: ${widest}`);
  }
  await soon(() => lineFits(el)); await accessible(el);
  tabsOf(el)[0].click(); await settle(el); eq(part(el, '.line').dataset.to, 'left', 'direction'); await soon(() => lineFits(el));
});

await test('tabs: screen readers know which panel belongs to which tab', async () => {
  const el = await showTabs(['One', 'Two']);
  tabsOf(el).forEach((tab, i) => {
    const panel = panelsOf(el)[i];
    eq(`${tab.role} ${panel.role}`, 'tab tabpanel', 'roles');
    eq(tab.getAttribute('aria-controls'), panel.id, 'panel of the tab'); eq(panel.getAttribute('aria-labelledby'), tab.id, 'name of the panel');
  });
  eq(new Set([...el.children].map((one) => one.id)).size, 4, 'different ids');
});

await test('tabs: work with the keyboard', async () => {
  const el = await showTabs(['One', 'Two', 'Three']);
  tabsOf(el)[0].focus();
  for (const [press, name] of [['ArrowRight', 'Two'], ['End', 'Three'], ['ArrowRight', 'One'], ['ArrowLeft', 'Three'], ['Home', 'One']]) {
    await window.pressKey(press); await settle(el);
    eq(chosen(el), name, press); eq(document.activeElement.textContent, name, `focus after ${press}`);
  }
  eq(tabsOf(el).map((tab) => tab.tabIndex).join(), '0,-1,-1', 'one stop for Tab');
  fixture.firstElementChild.dir = 'rtl'; await window.pressKey('ArrowLeft'); await settle(el); eq(chosen(el), 'Two', 'right to left'); await soon(() => lineFits(el));
});

await test('tabs: active chooses one, at first and later', async () => {
  const el = await showTabs(['One', 'Two', 'Three'], undefined, 1);
  eq(chosen(el), 'Two', 'at first'); eq(running(el), 0, 'without moving'); lineFits(el);
  panelsOf(el)[2].active = true; await soon(() => eq(chosen(el), 'Three', 'as a property')); await soon(() => eq(shown(el), 'About Three', 'only that one'));
  panelsOf(el)[0].setAttribute('active', ''); await soon(() => eq(chosen(el), 'One', 'as an attribute')); await soon(() => eq(shown(el), 'About One', 'only that one'));
  panelsOf(el)[0].removeAttribute('active'); await sleep(60); eq(shown(el), 'About One', 'always shows one'); await soon(() => lineFits(el));
});

await test('tabs: a disabled one cannot be chosen', async () => {
  const el = await showTabs(['One', 'Two', 'Three']);
  tabsOf(el)[1].disabled = true; await sleep(60); await accessible(el);
  tabsOf(el)[1].click(); await settle(el); eq(chosen(el), 'One', 'click');
  panelsOf(el)[1].active = true; await sleep(60); eq(shown(el), 'About One', 'active');
  tabsOf(el)[0].focus(); await window.pressKey('ArrowRight'); await settle(el); eq(chosen(el), 'Three', 'the keyboard skips it');
  tabsOf(el)[2].disabled = true; await soon(() => eq(chosen(el), 'One', 'another one when it gets disabled'));
});

await test('tabs: can come, go and change their text, also inside each other', async () => {
  const el = await showTabs(['One', 'Two', 'Three']);
  tabsOf(el)[1].click(); await settle(el);
  tabsOf(el)[0].textContent = 'One with a longer name'; await soon(() => lineFits(el)); eq(chosen(el), 'Two', 'stays');
  tabsOf(el)[0].remove(); await sleep(60); eq(chosen(el), 'Two', 'stays'); await soon(() => lineFits(el));
  tabsOf(el)[0].remove(); await soon(() => eq(chosen(el), 'Three', 'the next one')); await soon(() => eq(shown(el), 'About Three', 'content'));
  panelsOf(el).at(-1).innerHTML = '<reply-tab-group><reply-tab panel="a">A</reply-tab><reply-tab panel="b">B</reply-tab><reply-tab-panel name="a">1</reply-tab-panel><reply-tab-panel name="b">2</reply-tab-panel></reply-tab-group>';
  await sleep(60); const inner = el.querySelector('reply-tab-group');
  tabsOf(inner)[1].click(); await settle(inner); eq(chosen(inner), 'B', 'inside'); eq(tabsOf(el)[0].getAttribute('aria-selected'), 'true', 'outside');
  el.replaceChildren(); await soon(() => ok(part(el, '.line').hidden, 'no line without tabs'));
});

await test('tabs: scroll when they do not fit, and nothing else gets wider', async () => {
  const many = ['Overview', 'Activity', 'Team members', 'Files', 'Settings'];
  const el = await showTabs(many, 'width: 220px');
  eq(el.offsetWidth, 220, 'width');
  tabsOf(el)[0].focus(); await window.pressKey('End'); await sleep(700);
  const all = el.getBoundingClientRect();
  ok(tabsOf(el)[4].getBoundingClientRect().right <= all.right + 1, 'the last one is in view'); lineFits(el); await accessible(el);
  tabsOf(el)[0].click(); await sleep(700); ok(tabsOf(el)[0].getBoundingClientRect().left >= all.left - 1, 'a click shows all of the tab');
  for (const display of ['grid', 'flex']) {
    const { offsetWidth } = await showTabs(many, `width: 220px; display: ${display}`);
    ok(offsetWidth <= 220, `${offsetWidth} wide in ${display}`);
  }
});

const showCode = async (attributes = '', style = '') => {
  fixture.innerHTML = `<form style="${style}"><reply-otp-input name="code" ${attributes}></reply-otp-input></form>`;
  const el = fixture.querySelector('reply-otp-input');
  await el.updateComplete;
  return el;
};
const typed = async (el, keys) => { for (const key of keys) await window.pressKey(key); await el.updateComplete; };
const digits = (el) => [...el.shadowRoot.querySelectorAll('.cell')].map((cell) => cell.textContent.trim() || '-').join('');
const phase = (el) => part(el, '.row').dataset.state;
const box = (el, selector) => part(el, selector).getBoundingClientRect();
/** The frame is around the cell with this number, or around all of them. */
const frameOn = (el, first, last = first) => {
  const cells = [...el.shadowRoot.querySelectorAll('.cell')].map((cell) => cell.getBoundingClientRect());
  const frame = box(el, '.frame');
  ok(Math.abs(frame.left + 3 - cells[first].left) <= 1 && Math.abs(frame.right - 3 - cells[last].right) <= 1, `frame ${frame.left} to ${frame.right}, cells ${cells[first].left} to ${cells[last].right}`);
};

await test('code from a server: is the same, and works', async () => {
  const el = document.querySelector('#server reply-otp-input');
  await el.updateComplete; eq(digits(el), '12----', 'digits'); eq(el.shadowRoot.querySelectorAll('input').length, 1, 'fields');
  el.focus(); await typed(el, '3'); eq(el.value, '123', 'typed');
});

await test('code: takes digits, and the frame goes along', async () => {
  const el = await showCode(); await accessible(el);
  el.focus(); await soon(() => frameOn(el, 0));
  await typed(el, '1a2'); eq(el.value, '12', 'only digits'); eq(digits(el), '12----', 'shown'); await soon(() => frameOn(el, 2));
  await typed(el, ['Backspace']); eq(digits(el), '1-----', 'removed'); await soon(() => frameOn(el, 1));
  await typed(el, '23456'); eq(digits(el), '123456', 'complete'); eq(phase(el), 'idle', 'nobody checks it'); await soon(() => frameOn(el, 0, 5)); await accessible(el);
  await typed(el, '7'); eq(el.value, '123456', 'no more than fit');
  await typed(el, ['ArrowLeft', 'ArrowLeft', 'ArrowLeft', 'Backspace']); eq(el.value, '12456', 'in the middle'); await soon(() => frameOn(el, 2));
  await typed(el, '9'); eq(el.value, '129456', 'corrected');
});

await test('code: can be pasted with spaces and dashes', async () => {
  const el = await showCode(); const events = listen(el, 'reply-action');
  const input = part(el, 'input'); el.focus();
  input.value = 'G-123 456 '; input.dispatchEvent(new InputEvent('input', { bubbles: true })); await el.updateComplete;
  eq(el.value, '123456', 'value'); eq(input.value, '123456', 'field'); eq(events.length, 1, 'one event');
});

await test('code: when it is right, the cells become one bar', async () => {
  const el = await showCode(); let finish; let seen;
  listen(el, 'reply-action', (event) => { seen = el.value; event.detail.waitUntil(new Promise((resolve) => { finish = resolve; })); });
  const height = el.offsetHeight; el.focus(); await typed(el, '123456');
  eq(seen, '123456', 'value in the event'); await soon(() => eq(phase(el), 'checking', 'state')); await accessible(el);
  await typed(el, ['Backspace']); eq(el.value, '123456', 'cannot change while it runs');
  finish(); await soon(() => eq(phase(el), 'success', 'state')); eq(part(el, '[role=status]').textContent, 'Code accepted', 'announced');
  await sleep(600); await accessible(el); eq(el.offsetHeight, height, 'same height');
  const cells = [...el.shadowRoot.querySelectorAll('.cell')].map((cell) => cell.getBoundingClientRect());
  const gap = Math.max(...cells.slice(1).map((cell, i) => cell.left - cells[i].right));
  ok(reduced ? Math.abs(gap - 8) <= 1 : gap <= 0.5, `space between cells: ${gap}`); frameOn(el, 0, 5);
  el.value = ''; await el.updateComplete; eq(phase(el), 'idle', 'starts again'); eq(digits(el), '------', 'empty');
});

await test('code: when it is wrong, people can try again', async () => {
  const el = await showCode();
  listen(el, 'reply-action', (event) => event.detail.waitUntil(el.value === '222222' ? Promise.resolve() : Promise.reject(new Error('Test'))));
  el.focus(); await typed(el, '111111'); await soon(() => eq(phase(el), 'error', 'state'));
  eq(el.value, '', 'emptied'); ok(document.activeElement === el, 'keeps focus'); eq(part(el, 'input').getAttribute('aria-invalid'), 'true', 'invalid');
  ok(part(el, '[role=alert]').textContent.includes('Try again'), 'says so');
  await sleep(1100); await accessible(el); ok([...el.shadowRoot.querySelectorAll('.gone')].every((one) => getComputedStyle(one).opacity === '0'), 'the digits are gone'); frameOn(el, 0);
  await typed(el, '2'); eq(phase(el), 'idle', 'back'); eq(digits(el), '2-----', 'new digits');
  await typed(el, '22222'); await soon(() => eq(phase(el), 'success', 'right this time'));
});

await test('code: an answer that comes after it was emptied is left out', async () => {
  const el = await showCode(); let finish;
  listen(el, 'reply-action', (event) => event.detail.waitUntil(new Promise((resolve) => { finish = resolve; })));
  el.focus(); await typed(el, '123456'); await soon(() => eq(phase(el), 'checking', 'state'));
  el.value = ''; await el.updateComplete; finish(); await sleep(800); eq(phase(el), 'idle', 'state');
});

await test('code: works in a form', async () => {
  const el = await showCode(); const form = el.closest('form'); let sent = 0;
  form.addEventListener('submit', (event) => { event.preventDefault(); sent += 1; });
  el.focus(); await typed(el, '123'); await typed(el, ['Enter']); eq(form.checkValidity(), false, 'not complete'); eq(sent, 0, 'not sent');
  el.focus(); await typed(el, '456'); eq(new FormData(form).get('code'), '123456', 'value'); await typed(el, ['Enter']); eq(sent, 1, 'sent with Enter');
  form.reset(); await el.updateComplete; eq(digits(el), '------', 'reset');
  form.innerHTML = '<fieldset disabled><reply-otp-input name="code" value="123456"></reply-otp-input></fieldset>'; await sleep(60);
  eq(part(form.querySelector('reply-otp-input'), 'input').disabled, true, 'disabled'); eq(new FormData(form).get('code'), null, 'not sent');
});

await test('code: other lengths, disabled, narrow and right to left', async () => {
  let el = await showCode('length="4" label="PIN"'); eq(digits(el), '----', 'cells'); eq(part(el, 'label').textContent, 'PIN', 'label');
  el.length = 8; await el.updateComplete; eq(digits(el), '--------', 'cells');
  el = await showCode('disabled value="12"'); eq(part(el, 'input').disabled, true, 'disabled');
  for (const display of ['block', 'grid', 'flex']) { el = await showCode('', `width: 220px; display: ${display}`); ok(box(el, '.row').width <= 220, `${box(el, '.row').width} wide in ${display}`); }
  for (const style of ['display: grid; place-items: center', 'display: flex; justify-content: center', 'width: fit-content']) {
    el = await showCode('', style); const size = () => `${Math.round(el.offsetWidth)} ${Math.round(box(el, '.cell').width)}`;
    const empty = size(); eq(empty, '321 47', `size in ${style}`); el.focus(); await typed(el, '123'); eq(size(), empty, 'same size with digits');
    listen(el, 'reply-action', (event) => event.detail.waitUntil(Promise.reject(new Error('Test')))); await typed(el, '456'); await soon(() => eq(phase(el), 'error', 'state')); await sleep(60); eq(size(), empty, 'same size with the message');
  }
  fixture.dir = 'rtl'; el = await showCode(); el.focus(); await typed(el, '1'); await soon(() => frameOn(el, 1)); ok(box(el, '.cell').left < box(el, '.cell.last').left, 'codes read left to right'); fixture.dir = '';
  if (reduced) { await typed(el, '2'); eq(part(el, '.row').getAnimations({ subtree: true }).filter((one) => /left|width|translate|scale|stamp|drop|ripple/.test(one.transitionProperty ?? one.animationName)).length, 0, 'nothing moves'); }
});

const showList = async (names = ['One', 'Two', 'Three', 'Four'], style = 'width: 300px') => {
  fixture.innerHTML = `<div style="${style}"><reply-reorder-list label="Tasks">${names.map((name) => `<reply-reorder-item>${name}</reply-reorder-item>`).join('')}</reply-reorder-list></div>`;
  const el = fixture.querySelector('reply-reorder-list');
  el.scrollIntoView({ block: 'center' }); await el.updateComplete; await sleep(60);
  return el;
};
const order = (el) => [...el.children].map((item) => item.textContent).join();
const handleOf = (item) => part(item, '.handle');
const rowOf = (item) => part(item, '.row').getBoundingClientRect();
const grab = async (item) => { const { left, top, height, width: w } = handleOf(item).getBoundingClientRect(); const at = [left + w / 2, top + height / 2]; await window.mouse('move', ...at); await window.mouse('down'); return at; };
/** Every row is back in its own place, with nothing left of the drag. */
const inPlace = (el) => {
  for (const item of el.children) ok(Math.abs(rowOf(item).top - item.getBoundingClientRect().top) < 1 && !part(item, '.row').dataset.state, `${item.textContent} is in its place`);
  ok(part(el, '.slot').hidden, 'no slot');
};

const running_ = (el) => [...el.children].flatMap((item) => part(item, '.row').getAnimations()).filter((one) => one.id === 'settle').length;

await test('list from a server: is the same, and works', async () => {
  const el = document.querySelector('#server reply-reorder-list'); await el.updateComplete; await sleep(60);
  eq(handleOf(el.children[0]).getAttribute('aria-label'), 'Move One', 'label');
  handleOf(el.children[0]).focus(); await window.pressKey('ArrowDown'); eq(order(el), 'Two,One', 'order');
});

await test('list: a drag shows a slot, and moves the row', async () => {
  const el = await showList(); const events = listen(el, 'reply-reorder'); await accessible(el);
  const [one, two, , four] = el.children; const last = four.getBoundingClientRect(); const second = two.getBoundingClientRect();
  const [x, y] = await grab(one); await window.mouse('move', x, y + 2); eq(part(el, '.slot').hidden, true, 'a click is not a drag');
  await window.mouse('move', x, last.bottom, { steps: 6 });
  eq(order(el), 'One,Two,Three,Four', 'not yet');
  await soon(() => ok(Math.abs(part(el, '.slot').getBoundingClientRect().top - last.top) < 1, 'the slot is last'));
  await soon(() => ok(rowOf(two).top < second.top - 40, 'the others make room'));
  ok(Math.abs((rowOf(one).top + rowOf(one).bottom) / 2 - (last.top + last.bottom) / 2) < 1, 'stays in the list');
  await window.mouse('up'); eq(order(el), 'Two,Three,Four,One', 'order');
  eq(events.length, 1, 'events'); const { item, from, to } = events[0].detail; ok(item === one, 'item'); eq(`${from} ${to}`, '0 3', 'places');
  await soon(() => inPlace(el)); eq(part(el, '[role=status]').textContent, 'One, 4 of 4', 'announced');
  eq(part(one, '.steps').hidden, true, 'letting go is not a click'); await accessible(el);
  const [x2, y2] = await grab(one); await window.mouse('move', x2, y2 - 65, { steps: 4 }); await window.mouse('up'); eq(order(el), 'Two,Three,One,Four', 'up one');
});

await test('list: rows of different heights land where the slot is', async () => {
  const el = await showList(['One', '<div style="height: 90px">Two</div>', 'Three']); const [one, two] = el.children;
  const [x, y] = await grab(one); await window.mouse('move', x, y + 90, { steps: 5 });
  await still(part(el, '.slot'), part(two, '.row')); const slot = part(el, '.slot').getBoundingClientRect(); const other = rowOf(two);
  await window.mouse('up'); eq(order(el), 'Two,One,Three', 'order'); await soon(() => inPlace(el));
  ok(Math.abs(rowOf(one).top - slot.top) < 1 && Math.abs(rowOf(one).height - slot.height) < 1, 'the row is in the slot'); ok(Math.abs(rowOf(two).top - other.top) < 1, 'the other one had moved enough');
});

await test('list: Escape and a lost pointer cancel a drag', async () => {
  const el = await showList(); const events = listen(el, 'reply-reorder');
  for (const stop of [() => window.pressKey('Escape'), () => handleOf(el.children[0]).dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, composed: true }))]) {
    const [x, y] = await grab(el.children[0]); await window.mouse('move', x, y + 120, { steps: 4 }); ok(!part(el, '.slot').hidden, 'drags');
    await stop(); await soon(() => inPlace(el)); await window.mouse('up');
  }
  eq(order(el), 'One,Two,Three,Four', 'order'); eq(events.length, 0, 'events');
  const [x, y] = await grab(el.children[0]); await window.mouse('move', x, y + 60, { steps: 4 }); el.lastElementChild.remove(); await soon(() => inPlace(el)); await window.mouse('up'); eq(order(el), 'One,Two,Three', 'when the page removes one');
});

await test('list: works with the keyboard, and keeps focus', async () => {
  const el = await showList(); const [one] = el.children; const events = listen(el, 'reply-reorder');
  handleOf(one).focus();
  for (const [press, expected] of [['ArrowDown', 'Two,One,Three,Four'], ['End', 'Two,Three,Four,One'], ['ArrowDown', 'Two,Three,Four,One'], ['ArrowUp', 'Two,Three,One,Four'], ['Home', 'One,Two,Three,Four']]) {
    await soon(() => inPlace(el)); const before = order(el); await window.pressKey(press); eq(order(el), expected, press); if (before !== expected) eq(running_(el) > 0, !reduced, `slides after ${press}`); ok(document.activeElement === one, `focus after ${press}`);
  }
  eq(events.length, 4, 'events'); await soon(() => inPlace(el));
});

await test('list: buttons move a row without dragging', async () => {
  const el = await showList(['One', 'Two', 'Three']); const [one, two] = el.children;
  await grab(one); await window.mouse('up'); await one.updateComplete; eq(part(one, '.steps').hidden, false, 'a click shows them'); await accessible(el);
  const [up, down] = one.shadowRoot.querySelectorAll('.steps button'); eq(up.getAttribute('aria-label'), 'Move One up', 'label'); eq(up.getAttribute('aria-disabled'), 'true', 'already first');
  const press = async (button) => { const { left, top } = button.getBoundingClientRect(); await window.mouse('click', left + 20, top + 20); await soon(() => inPlace(el)); };
  await press(down); eq(order(el), 'Two,One,Three', 'down'); eq(part(one, '.steps').hidden, false, 'still there');
  await press(down); eq(order(el), 'Two,Three,One', 'down again'); await press(down); eq(order(el), 'Two,Three,One', 'already last');
  await press(up); eq(order(el), 'Two,One,Three', 'up');
  handleOf(two).focus(); await one.updateComplete; eq(part(one, '.steps').hidden, true, 'gone with focus elsewhere');
});

await test('list: a framework can move the items itself', async () => {
  const el = await showList(['One', 'Two', 'Three']); const [one] = el.children; let act = (item) => el.append(item);
  el.addEventListener('reply-reorder', (event) => { event.preventDefault(); setTimeout(() => act(event.detail.item), 40); });
  const [x, y] = await grab(one); await window.mouse('move', x, y + 120, { steps: 4 }); await window.mouse('up');
  eq(order(el), 'One,Two,Three', 'left alone'); await soon(() => eq(order(el), 'Two,Three,One', 'moved by the page')); await soon(() => inPlace(el));
  eq(part(el, '[role=status]').textContent, 'One, 3 of 3', 'announced');
  act = (item) => el.prepend(item); handleOf(one).focus(); await window.pressKey('Home'); await soon(() => eq(order(el), 'One,Two,Three', 'with the keyboard')); await soon(() => ok(document.activeElement === one, 'focus comes back'));
  await sleep(400); act = () => {}; await window.pressKey('End'); await sleep(700); inPlace(el); eq(order(el), 'One,Two,Three', 'when the page does not want it');
});

await test('list: scrolls near the edge, and holds links and other lists', async () => {
  const el = await showList(Array.from({ length: 12 }, (_, i) => `Row ${i}`), 'width: 220px; height: 200px; overflow: auto'); const box_ = el.parentElement; box_.scrollTop = 0; await sleep(60);
  const [x] = await grab(el.children[0]); const edge = box_.getBoundingClientRect().bottom - 4; await window.mouse('move', x, edge, { steps: 4 });
  await soon(() => ok(box_.scrollTop + box_.clientHeight >= box_.scrollHeight - 1, 'scrolls to the end')); await soon(() => ok(true)); await window.mouse('move', x, edge + 40); await window.mouse('up');
  eq(el.lastElementChild.textContent, 'Row 0', 'last'); eq(box_.scrollWidth, box_.clientWidth, 'not wider');
  const outer = await showList(['<a href="#x">Link</a>', '<reply-reorder-list label="Inner"><reply-reorder-item>A</reply-reorder-item><reply-reorder-item>B</reply-reorder-item></reply-reorder-list>']);
  const inner_ = outer.querySelector('reply-reorder-list'); const events = listen(outer, 'reply-reorder');
  handleOf(inner_.children[0]).focus(); await window.pressKey('ArrowDown'); eq(order(inner_), 'B,A', 'inside'); eq(events.length, 1, 'only the inner one'); eq(outer.children[0].textContent, 'Link', 'outside');
  inner_.children[0].firstChild.data = 'Bee'; await soon(() => eq(handleOf(inner_.children[0]).getAttribute('aria-label'), 'Move Bee', 'new text'));
});

const showZone = async (attributes = '', inside = 'A hint') => {
  fixture.innerHTML = `<form style="width: 340px"><reply-dropzone name="photo" ${attributes}>${inside}</reply-dropzone></form>`;
  const el = fixture.querySelector('reply-dropzone'); await el.updateComplete; return el;
};
const file = (name = 'photo.png', type = 'image/png', bytes = 2000) => new File([new Uint8Array(bytes)], name, { type });
/** What a browser sends while people drag files. Says whether the page handled it. */
const dragOn = (target, type, ...files) => {
  const dataTransfer = new DataTransfer(); files.forEach((one) => dataTransfer.items.add(one));
  return !target.dispatchEvent(new DragEvent(type, { bubbles: true, composed: true, cancelable: true, dataTransfer }));
};
const drop = async (el, ...files) => { const on = part(el, '.choose') ?? part(el, '.file'); dragOn(on, 'dragover', ...files); dragOn(on, 'drop', ...files); await el.updateComplete; await el.updateComplete; };
const zoneState = (el) => part(el, '.zone').dataset.state;
const problemOf = (el) => part(el, '[role=alert]').textContent;
/** Starts an upload that the test ends itself. */
const uploads = (el) => { const all = []; el.addEventListener('reply-action', (event) => { event.detail.waitUntil(new Promise((resolve, reject) => { all.push({ resolve, reject, signal: event.detail.signal, file: el.file }); })); }); return all; };

await test('drop zone from a server: is the same, and works', async () => {
  const el = document.querySelector('#server reply-dropzone'); await el.updateComplete; eq(el.shadowRoot.querySelectorAll('.choose').length, 1, 'buttons');
  await drop(el, file('notes.txt', 'text/plain')); eq(zoneState(el), 'idle', 'has the file');
});

await test('drop zone: closes around a file, uploads it, and can be emptied', async () => {
  const el = await showZone(); await accessible(el); const all = uploads(el); const height = el.offsetHeight;
  const choose = part(el, '.choose'); ok(dragOn(choose, 'dragover', file()), 'takes files'); await el.updateComplete; ok(part(el, '.zone').classList.contains('over'), 'shows it'); await sleep(450); await accessible(el);
  eq(getComputedStyle(part(el, '.frame')).maskSize.split(',')[0], '51% 51%', 'the corners meet');
  dragOn(choose, 'dragleave', file()); await el.updateComplete; ok(!part(el, '.zone').classList.contains('over'), 'and leaves');
  await drop(el, file()); await soon(() => eq(zoneState(el), 'uploading', 'state')); eq(all.length, 1, 'uploads'); eq(all[0].file.name, 'photo.png', 'file in the event'); eq(el.offsetHeight, height, 'same height');
  const bar = part(el, '[role=progressbar]'); eq(bar.getAttribute('aria-valuenow'), null, 'not known yet'); await sleep(450); await accessible(el);
  el.progress = 50; await el.updateComplete; eq(bar.getAttribute('aria-valuenow'), '50', 'progress'); ok(bar.textContent.includes('50%'), 'in words');
  await soon(() => ok(Math.abs(part(el, '.fill').getBoundingClientRect().width / part(el, '.zone').offsetWidth - 0.5) < 0.02, 'half full'));
  await drop(el, file('other.png')); eq(el.file.name, 'photo.png', 'no other file while it uploads');
  all[0].resolve(); await soon(() => eq(zoneState(el), 'success', 'state')); eq(part(el, '[role=status]').textContent, 'photo.png is uploaded', 'announced'); await sleep(600); await accessible(el);
  part(el, '.empty').focus(); part(el, '.empty').click(); await soon(() => eq(zoneState(el), 'empty', 'emptied')); eq(el.file, undefined, 'no file'); await soon(() => ok(el.shadowRoot.activeElement === part(el, '.choose'), 'focus stays in it'));
});

await test('drop zone: a failed upload can be tried again', async () => {
  const el = await showZone(); const all = uploads(el); await drop(el, file()); await soon(() => eq(all.length, 1, 'uploads')); all[0].reject(new Error('Test'));
  await soon(() => eq(zoneState(el), 'error', 'state')); ok(problemOf(el).includes('didn’t upload'), 'says so'); await sleep(450); await accessible(el);
  const again = [...el.shadowRoot.querySelectorAll('button')].find((one) => one.textContent === 'Try again'); again.focus(); again.click();
  await soon(() => eq(zoneState(el), 'uploading', 'again')); eq(all.length, 2, 'uploads'); await soon(() => ok(el.shadowRoot.activeElement === part(el, '.empty'), 'focus stays in it')); all[1].resolve(); await soon(() => eq(zoneState(el), 'success', 'state'));
});

await test('drop zone: stopping an upload aborts it', async () => {
  const el = await showZone(); const all = uploads(el); await drop(el, file()); await soon(() => eq(zoneState(el), 'uploading', 'state'));
  part(el, '.empty').click(); await soon(() => eq(zoneState(el), 'empty', 'state')); ok(all[0].signal.aborted, 'aborted');
  await drop(el, file('second.png')); await soon(() => eq(all.length, 2, 'uploads')); all[0].resolve(); await sleep(700); eq(zoneState(el), 'uploading', 'the first answer is left out');
  all[1].resolve(); await soon(() => eq(zoneState(el), 'success', 'state'));
  el.file = undefined; await el.updateComplete; eq(zoneState(el), 'empty', 'emptied by the page');
});

await test('drop zone: says why it does not take a file', async () => {
  const el = await showZone('accept="image/*, .PDF" max-size="0.01"'); const all = uploads(el);
  for (const [files, problem] of [[[file('notes.txt', 'text/plain')], 'type of file'], [[file('big.png', 'image/png', 20000)], 'limit is 0.01 MB'], [[file(), file()], 'one file']]) {
    await drop(el, ...files); ok(problemOf(el).includes(problem), problemOf(el)); eq(el.file, undefined, 'not taken');
  }
  await accessible(el); eq(all.length, 0, 'uploads');
  await drop(el, file('paper.pdf', '')); await soon(() => eq(zoneState(el), 'uploading', 'by its ending')); all[0].resolve(); await soon(() => eq(zoneState(el), 'success', 'state')); eq(problemOf(el), '', 'no problem any more');
  await drop(el, file('notes.txt', 'text/plain')); eq(el.file.name, 'paper.pdf', 'the good one stays'); ok(problemOf(el).includes('type of file'), 'and says why');
});

await test('drop zone: a file dropped next to it does not replace the page', async () => {
  const el = await showZone(); ok(dragOn(document.body, 'dragover', file()) && dragOn(document.body, 'drop', file()), 'stopped'); eq(el.file, undefined, 'not taken');
  const native = document.createElement('input'); native.type = 'file'; fixture.append(native); ok(!dragOn(native, 'dragover', file()), 'other fields still work'); ok(!dragOn(document.body, 'dragover'), 'and so does other dragging');
  fixture.replaceChildren(); document.querySelector('#server reply-dropzone').remove(); ok(!dragOn(document.body, 'dragover', file()), 'only while there is one');
});

await test('drop zone: works in a form', async () => {
  const el = await showZone(); const form = el.closest('form'); await drop(el, file()); await sleep(60);
  eq(zoneState(el), 'idle', 'waits for the form'); eq(new FormData(form).get('photo').name, 'photo.png', 'sent'); await sleep(450); await accessible(el);
  form.reset(); await el.updateComplete; eq(zoneState(el), 'empty', 'reset'); eq(new FormData(form).get('photo'), null, 'not sent');
  form.innerHTML = '<fieldset disabled><reply-dropzone></reply-dropzone></fieldset>'; await sleep(60); const off = form.querySelector('reply-dropzone');
  eq(part(off, '.choose').disabled, true, 'disabled'); await drop(off, file()); eq(off.file, undefined, 'takes nothing');
});

await test('drop zone: long names fit, and with reduced motion nothing moves', async () => {
  const el = await showZone(); el.parentElement.style.width = '240px'; const all = uploads(el); await drop(el, file(`${'a-very-long-name-'.repeat(6)}.png`)); await soon(() => eq(zoneState(el), 'uploading', 'state'));
  ok(part(el, '.file').scrollWidth <= part(el, '.file').clientWidth, 'fits'); ok(part(el, '.empty').getBoundingClientRect().right <= el.getBoundingClientRect().right, 'the cross is in view');
  const moves = () => part(el, '.zone').getAnimations({ subtree: true }).map((one) => one.transitionProperty ?? one.animationName).filter((one) => /mask|translate|transform|land|draw/.test(one)).join();
  if (reduced) { eq(moves(), '', 'moves'); el.progress = 40; await el.updateComplete; eq(moves(), '', 'moves'); all[0].resolve(); await soon(() => eq(zoneState(el), 'success', 'state')); eq(moves(), '', 'moves'); }
});

const showSwitch = async (attributes = '', wrap = '') => {
  fixture.innerHTML = `<form ${wrap}><reply-switch name="news" ${attributes}>Send me news</reply-switch></form>`;
  const el = fixture.querySelector('reply-switch'); await el.updateComplete; return el;
};
const thumb = (el) => { // its place from the left of the track, and its width
  const [box, track] = ['.thumb', '.track'].map((one) => part(el, one).getBoundingClientRect());
  return [Math.round(box.left - track.left), Math.round(box.width)].join();
};
const centerOf = (element) => { const { x, y, width: w, height } = element.getBoundingClientRect(); return [x + w / 2, y + height / 2]; };

await test('switch: from a server, it is on and works', async () => {
  const el = document.querySelector('#server reply-switch'); await el.updateComplete;
  eq(el.shadowRoot.querySelectorAll('input').length, 1, 'inputs'); eq(part(el, 'input').checked, true, 'on'); el.click(); eq(el.checked, false, 'off');
});

await test('switch: the track, the label and Space flip it, with one event each', async () => {
  const el = await showSwitch(); await accessible(el); const heard = [];
  for (const type of ['input', 'change']) fixture.addEventListener(type, function hear(event) { if (!el.isConnected) fixture.removeEventListener(type, hear); else heard.push(`${type} ${event.target.localName} ${event.target.checked} ${new FormData(el.closest('form')).get('news')}`); });
  const flips = async (act, on) => { heard.length = 0; await act(); const end = `reply-switch ${on} ${on ? 'on' : null}`; await soon(() => eq(heard.join(), `input ${end},change ${end}`, 'events')); await el.updateComplete; eq(part(el, 'input').checked, on, 'the checkbox'); };
  el.scrollIntoView({ block: 'center', behavior: 'instant' });
  await flips(() => window.mouse('click', ...centerOf(part(el, '.track'))), true); await sleep(300); await accessible(el);
  await flips(() => window.mouse('click', ...centerOf(part(el, '.label'))), false);
  el.focus(); // Safari does not, when people click
  await flips(() => window.pressKey('Space'), true); ok(document.activeElement === el, 'focus');
  await flips(() => el.click(), false);
  heard.length = 0; el.checked = true; await el.updateComplete; eq(part(el, 'input').checked, true, 'set by the page'); eq(heard.length, 0, 'events');
  el.addEventListener('change', () => { el.checked = true; }, { once: true }); el.click(); await el.updateComplete; eq(part(el, 'input').checked, true, 'the page can turn it back');
});

await test('switch: stretches toward where it will go', async () => {
  for (const [attributes, wrap, rest, held, after] of [['', '', '3,24', '3,30', '25,24'], ['checked', '', '25,24', '19,30', '3,24'], ['', 'dir="rtl"', '25,24', '19,30', '3,24']]) {
    const el = await showSwitch(attributes, wrap); const name = `${attributes} ${wrap}`; el.scrollIntoView({ block: 'center', behavior: 'instant' });
    eq(thumb(el), rest, `${name} at rest`); eq(part(el, '.thumb').getAnimations().length, 0, 'no motion at first');
    await window.mouse('move', ...centerOf(part(el, '.track'))); await window.mouse('down');
    await soon(() => eq(thumb(el), reduced ? rest : held, `${name} held`)); eq(el.checked, attributes === 'checked', 'waits for the release');
    await window.mouse('up'); await el.updateComplete;
    if (reduced) { eq(thumb(el), after, 'jumps'); eq(part(el, '.thumb').getAnimations().length, 0, 'moves'); }
    await soon(() => eq(thumb(el), after, `${name} after`));
  }
});

await test('switch: also stretches while Space is held', async () => {
  const el = await showSwitch(); el.focus();
  await window.keyboard('down', 'Space'); await soon(() => eq(thumb(el), reduced ? '3,24' : '3,30', 'held'));
  await window.keyboard('up', 'Space'); await soon(() => eq(thumb(el), '25,24', 'after')); eq(el.checked, true, 'on');
});

await test('switch: works in a form', async () => {
  const el = await showSwitch('checked'); const form = el.closest('form'); const sent = () => new FormData(form).get('news');
  eq(sent(), 'on', 'on'); el.click(); eq(sent(), null, 'off'); eq(el.hasAttribute('checked'), true, 'the attribute stays');
  form.reset(); await el.updateComplete; eq(el.checked, true, 'reset'); eq(sent(), 'on', 'sent again');
  el.disabled = true; await el.updateComplete; el.click(); eq(el.checked, true, 'disabled'); eq(sent(), null, 'not sent'); await accessible(el);
  form.innerHTML = '<fieldset disabled><reply-switch name="news" checked>News</reply-switch></fieldset>'; await sleep(60);
  eq(part(form.querySelector('reply-switch'), 'input').disabled, true, 'disabled by the fieldset'); eq(sent(), null, 'not sent');
});

await test('switch: fits, and follows its size', async () => {
  const el = await showSwitch('style="width: 300px; --reply-size: 104px"'); const track = () => part(el, '.track').getBoundingClientRect();
  eq([track().width, Math.round(track().height)].join(), '104,60', 'size'); eq(Math.round(track().right), Math.round(el.getBoundingClientRect().right), 'at the other end');
  el.textContent = 'A very long label that needs more than one line '.repeat(3); el.style.width = '200px'; eq(track().width, 104, 'keeps its size'); ok(el.scrollWidth <= 200, 'wraps');
});

const showWords = async (markup) => {
  await window.mouse('move', 0, 0);
  fixture.innerHTML = markup;
  const el = fixture.querySelector('reply-text-swap'); await el.updateComplete;
  el.scrollIntoView({ block: 'center', behavior: 'instant' }); return el;
};
const letters = (el) => [...el.shadowRoot.querySelectorAll('.letter')];
const spelled = (el) => letters(el).map((one) => one.querySelector('.next').textContent).join('');
const isSwapped = (el) => part(el, '.letters').classList.contains('swapped');
const point = (el) => window.mouse('move', ...centerOf(el));
const swaps = (el, text, when) => (reduced ? sleep(120).then(() => eq(spelled(el), '', `${when}, reduced`)) : soon(() => { eq(spelled(el), text, when); eq(isSwapped(el), true, when); }));
const rests = (el, when) => soon(() => eq(letters(el).length, 0, when));

await test('text swap: from a server, it shows its text and works', async () => {
  const el = document.querySelector('#server reply-text-swap'); await el.updateComplete;
  eq(el.shadowRoot.querySelectorAll('slot').length, 1, 'slots'); eq(el.innerText, 'Server text', 'text');
  el.scrollIntoView({ block: 'center', behavior: 'instant' }); await point(el); await swaps(el, 'Servertext', 'pointed at'); await window.mouse('move', 0, 0); await rests(el, 'after');
});

await test('text swap: the padding of the button sets it off, and it comes back', async () => {
  const el = await showWords('<button style="padding: 30px"><reply-text-swap>Our work</reply-text-swap></button>'); const button = el.parentElement;
  await accessible(button); const size = button.getBoundingClientRect().width; const { x, y } = button.getBoundingClientRect();
  await window.mouse('move', x + 8, y + 8); await swaps(el, 'Ourwork', 'pointed at'); await accessible(button);
  eq(button.getBoundingClientRect().width, size, 'keeps its width');
  if (!reduced) {
    await still(...el.shadowRoot.querySelectorAll('.now, .next'));
    const [box, now, next] = [letters(el)[0], part(el, '.now'), part(el, '.next')].map((one) => one.getBoundingClientRect());
    ok(Math.abs(centerOf(letters(el)[0])[1] - centerOf(part(el, '.next'))[1]) < 1, 'the copy is in place');
    ok(next.top > box.top && now.bottom < box.top - 1, 'the first letter is out of sight, also the parts that reach out of its line');
  }
  await window.mouse('move', 0, 0); await rests(el, 'after');
});

await test('text swap: the letters lie exactly over the text, on every line', async () => {
  const el = await showWords('<a href="#a" style="display: block; width: 110px; font-size: 24px"><reply-text-swap>AVATAR types jogging, fine</reply-text-swap></a>');
  await point(el.parentElement); await swaps(el, 'AVATARtypesjogging,fine', 'pointed at'); if (reduced) return;
  const range = document.createRange(); const { data } = el.firstChild; const places = [...data].flatMap((text, i) => { if (text === ' ') return []; range.setStart(el.firstChild, i); range.setEnd(el.firstChild, i + 1); return [range.getBoundingClientRect()]; });
  letters(el).forEach((one, i) => { const box = one.getBoundingClientRect(); ok(Math.abs(box.left - places[i].left) < 1 && Math.abs(box.top + box.height / 2 - places[i].top - places[i].height / 2) < 1, `letter ${i}: ${box.left}, ${box.top} and not ${places[i].left}, ${places[i].top}`); });
  ok(new Set(places.map(({ top }) => Math.round(top))).size > 1, 'more than one line');
});

await test('text swap: keyboard focus sets it off, also in the Complete button', async () => {
  for (const [open, close] of [['<button>', '</button>'], ['<reply-complete-button>', '</reply-complete-button>']]) {
    const el = await showWords(`${open}<reply-text-swap>Go on</reply-text-swap>${close}`); const control = el.parentElement; await control.updateComplete;
    await window.pressKey('Shift'); control.focus({ focusVisible: true }); await swaps(el, 'Goon', open); control.blur(); await rests(el, `${open} after`);
  }
});

await test('text swap: works by itself, and stays still for touch, disabled buttons and joined letters', async () => {
  let el = await showWords('<p><reply-text-swap>Alone</reply-text-swap></p>'); await point(el); await swaps(el, 'Alone', 'by itself');
  el = await showWords('<button><reply-text-swap>Touch</reply-text-swap></button>'); el.parentElement.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'touch' })); await sleep(80); eq(letters(el).length, 0, 'touch');
  el = await showWords('<button disabled><reply-text-swap>Off</reply-text-swap></button>'); await point(el); await sleep(80); eq(letters(el).length, 0, 'disabled');
  el = await showWords('<button><reply-text-swap>مرحبا</reply-text-swap></button>'); await point(el); await sleep(80); eq(letters(el).length, 0, 'Arabic');
});

await test('text swap: a button that gets disabled while it is pointed at does not stay swapped', async () => {
  const el = await showWords('<button><reply-text-swap>Send</reply-text-swap></button>'); await point(el); await swaps(el, 'Send', 'pointed at');
  el.parentElement.disabled = true; await window.mouse('move', 0, 0); await rests(el, 'after');
});

await test('text swap: whole characters, a limit to the delay, and new text at once', async () => {
  const el = await showWords('<button style="text-transform: capitalize"><reply-text-swap>né 👩‍🚀 go</reply-text-swap></button>'); await point(el);
  if (reduced) { await swaps(el, '', 'pointed at'); return; }
  await soon(() => eq(letters(el).length, 5, 'characters')); eq(letters(el).map((one) => getComputedStyle(one).textTransform).join(), 'capitalize,none,capitalize,capitalize,none', 'capitals');
  el.textContent = 'x'.repeat(60); await rests(el, 'new text'); await window.mouse('move', 0, 0); await sleep(50); await point(el);
  await soon(() => eq(letters(el).at(-1)?.style.getPropertyValue('--delay'), '400ms', 'the last letter')); el.remove(); eq(el.isConnected, false, 'removed');
});

window.results = results;
