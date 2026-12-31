// Plays every interaction in the catalog twice and looks at each animation the browser runs.
// With full motion something has to move, or the scenario proves nothing. With reduced motion
// only opacity and color may change, and the interaction still has to finish.
// `npm test` opens this page with the system setting on. To watch it, turn on reduced motion in
// your system, run `npm run build:test`, and open /test/reduced-motion.html in a visible window.
import * as mi from '../index.js';
import { catalog } from '../catalog.js';
import { $, eq, finish, fixture, ok, sleep, test, touch, use } from './harness.js';

const root = document.documentElement;
const frame = () => new Promise(requestAnimationFrame);
/** A transition needs a drawn page to start from, and tabs and segmented controls first move after two frames. */
async function drawn() {
  await sleep(50);
  for (let i = 0; i < 3; i++) await frame(); // counted, because a busy machine draws slowly
}

// Everything else counts as movement, so a property nobody thought of fails until it is added here.
const still = /^(opacity|visibility|display|overlay|fill|stroke|color|\w+Color)$/;
const notProperties = new Set(['offset', 'computedOffset', 'easing', 'composite']);

// Two ways to say that nothing is moved, turned or scaled. Browsers mix them.
const unmoved = { transform: 'matrix(1, 0, 0, 1, 0, 0)', translate: '0px', scale: '1', rotate: '0deg' };
const read = (style, name) => (style[name] === 'none' && unmoved[name]) || style[name];

/** What an animation moves: the properties whose value changes on the way, not counting fades and color. */
function movedBy(animation) {
  const { effect, currentTime } = animation;
  const { duration, delay } = effect.getComputedTiming();
  if (!effect.target || !duration || currentTime === null) return [];
  const names = new Set(effect.getKeyframes().flatMap(Object.keys).filter((name) => !notProperties.has(name) && !still.test(name)));
  if (!names.size) return [];
  const style = getComputedStyle(effect.target, effect.pseudoElement);
  const seen = [0, 0.25, 0.5, 0.75, 0.999].map((part) => {
    animation.currentTime = delay + duration * part;
    return Object.fromEntries([...names].map((name) => [name, read(style, name)]));
  });
  animation.currentTime = currentTime;
  const where = `${effect.target.className.baseVal ?? (effect.target.className || effect.target.localName)}${effect.pseudoElement ?? ''}`;
  return [...names].filter((name) => new Set(seen.map((values) => values[name])).size > 1).map((name) => `${where} ${name}`);
}

let moved; // by the scenario that is playing
/** Plays a scenario, and returns what moved. */
async function movements(play) {
  moved = new Set();
  const checked = new WeakSet();
  let playing = true;
  const look = () => document.getAnimations().forEach((animation) => {
    if (checked.has(animation)) return;
    checked.add(animation);
    movedBy(animation).forEach((what) => moved.add(what));
  });
  const watching = (async () => { while (playing) { look(); await frame(); } })();
  try { await play(); }
  finally { playing = false; await watching; }
  return [...moved];
}

// Scripts cannot trigger :active, so each of those rules gets a twin with a class, in its own layer.
(function addPressedRules(list) {
  for (let i = list.cssRules.length - 1; i >= 0; i--) {
    const rule = list.cssRules[i];
    if (rule.styleSheet) addPressedRules(rule.styleSheet);
    else if (rule.selectorText?.includes(':active')) list.insertRule(rule.cssText.replaceAll(':active', '.test-pressed'), i + 1);
    else if (rule.cssRules?.length && !rule.selectorText) addPressedRules(rule);
  }
}([...document.styleSheets].find((sheet) => sheet.href?.endsWith('/index.css'))));
// A press can also jump without an animation, so this compares its shape with how it was.
const shape = (el) => [el, ...el.querySelectorAll('*')].flatMap((part) => [undefined, '::before', '::after'].map((pseudo) => {
  const style = getComputedStyle(part, pseudo);
  return ['transform', 'translate', 'scale', 'rotate', 'width'].map((name) => read(style, name)).join();
})).join('|');
async function press(el) {
  const before = shape(el);
  el.classList.add('test-pressed'); await sleep(120);
  if (shape(el) !== before) moved.add(`${el.className} changes shape`);
  el.classList.remove('test-pressed'); await sleep(120);
}

const type = (el, value) => { el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); };
const visible = (el, pseudo) => Number(getComputedStyle(el, pseudo).opacity) === 1;
/** Retries a check for a while, because a busy machine can be late. */
async function soon(check) {
  for (const end = performance.now() + 3000; ;) {
    try { return check(); } catch (error) { if (performance.now() > end) throw error; }
    await frame();
  }
}
/** Runs the example from the catalog, for recipes. */
function runExample(id) {
  use(id);
  const kit = { ...mi, createToaster: () => mi.createToaster({ container: fixture }) };
  new Function(...Object.keys(kit), catalog.find((c) => c.id === id).js)(...Object.values(kit));
}

// One for every interaction in catalog.js. Each plays all of its motion, then checks where it ends.
const scenarios = {
  button: async () => { use('button'); await drawn(); for (const b of fixture.children) await press(b); },

  'loading-button': async () => {
    use('loading-button'); const b = $('button');
    mi.createLoadingButton(b, { action: () => sleep(250), delay: 0, minDuration: 0 });
    await drawn(); b.click(); eq(b.dataset.state, 'loading', 'loading');
    await sleep(500); await soon(() => eq(b.dataset.state, 'success', 'done')); await soon(() => ok(visible($('.reply-loading-button__status')), 'shows it'));
  },

  'copy-button': async () => {
    use('copy-button'); const real = navigator.clipboard.writeText; navigator.clipboard.writeText = async () => {}; await drawn();
    try { await mi.createCopyButton($('button')).copy(); } finally { navigator.clipboard.writeText = real; }
    await sleep(350); await soon(() => ok(visible($('.reply-copy-button__done')) && !visible($('.reply-copy-button__idle')), 'label swapped'));
  },

  'like-button': async () => {
    use('like-button'); const b = $('button'); mi.createLikeButton(b);
    await drawn(); await press(b); b.click(); await sleep(650);
    await soon(() => eq(b.getAttribute('aria-pressed'), 'true', 'liked')); await soon(() => ok(!b.hasAttribute('data-burst'), 'burst is over'));
  },

  menu: async () => {
    use('menu'); const list = $('.reply-menu__list'); const menu = mi.createMenu($('#file-menu'));
    await drawn(); menu.open(); await sleep(250); await soon(() => ok(list.matches(':popover-open') && visible(list), 'open'));
    menu.close(); await sleep(250); await soon(() => ok(!list.matches(':popover-open'), 'closed')); menu.destroy();
  },

  toggle: async () => {
    use('toggle'); const t = $('input'); mi.createToggle(t);
    const thumb = () => getComputedStyle(t, '::before').translate; const before = thumb();
    await drawn(); await press(t); t.click(); await sleep(300); await soon(() => ok(!t.checked, 'off')); await soon(() => ok(thumb() !== before, 'thumb is on the other side')); await press(t);
  },

  'checkbox-group': async () => {
    use('checkbox-group'); mi.createCheckboxGroup($('#exports')); const [all, , files] = fixture.querySelectorAll('input');
    await drawn(); await press(files); files.click(); await sleep(300); await soon(() => ok(all.checked, 'all')); files.click(); await sleep(300); await soon(() => ok(all.indeterminate, 'some'));
  },

  'radio-group': async () => {
    use('radio-group'); const [daily] = fixture.querySelectorAll('input');
    await drawn(); await press(daily); daily.click(); await sleep(300); await soon(() => ok(daily.checked, 'chosen')); await soon(() => ok(visible(daily, '::before'), 'dot shows'));
  },

  'segmented-control': async () => {
    use('segmented-control'); mi.createSegmentedControl($('fieldset')); await drawn();
    const left = (el) => Math.round(el.getBoundingClientRect().left); $('[value=month]').click(); await sleep(320);
    await soon(() => eq(left($('.reply-segmented-control__indicator')), left($('[value=month]').closest('label')), 'highlight arrived'));
  },

  'validated-form': async () => {
    use('validated-form'); mi.createValidatedForm($('form'), {}); const field = $('.reply-field');
    await drawn(); $('form').requestSubmit(); await sleep(400); await soon(() => eq(field.dataset.state, 'invalid', 'blocked'));
    await soon(() => ok($('.reply-field__error').offsetHeight > 15 && visible($('.reply-field__error')), 'says why')); await soon(() => ok(!field.hasAttribute('data-shake'), 'shake is over'));
    type($('input'), 'kim@company.com'); await sleep(300); await soon(() => eq(field.dataset.state, 'valid', 'fixed')); await soon(() => ok(visible($('.reply-field__control'), '::after'), 'tick shows')); await soon(() => eq($('.reply-field__error').offsetHeight, 0, 'message closed'));
  },

  'character-counter': async () => {
    use('character-counter');
    $('.reply-character-counter__status').insertAdjacentHTML('afterbegin', '<svg class="reply-character-counter__ring" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="8" pathLength="100"/></svg>');
    const counter = $('#bio-counter'); mi.createCharacterCounter(counter, { max: 20 }); type($('textarea'), 'x'); await sleep(200);
    const ring = () => Number(getComputedStyle($('circle + circle')).strokeDashoffset.match(/[\d.]+/)[0]); const before = ring();
    type($('textarea'), 'x'.repeat(19)); await sleep(250); await soon(() => eq(counter.dataset.state, 'near', 'near')); await soon(() => ok(ring() < before - 50, 'ring filled'));
  },

  'password-field': async () => {
    use('password-field'); mi.createPasswordField($('#password-field')); await drawn(); type($('input'), 'Correct horse 1'); await sleep(320);
    const rules = [...fixture.querySelectorAll('[data-reply-rule]')]; await soon(() => ok(rules.every((rule) => rule.matches('[data-met]') && visible(rule, '::after')), 'all checked'));
  },

  'file-upload': async () => {
    use('file-upload'); let progress; let done;
    const u = mi.createFileUpload($('#attachments'), { upload: (file, { onProgress }) => new Promise((resolve) => { progress = onProgress; done = resolve; }) });
    u.add([new File(['x'], 'a.pdf', { type: 'application/pdf' })]); await sleep(300); progress(60); await sleep(320); done(); await sleep(300);
    const row = $('li'); await soon(() => eq(row.dataset.state, 'done', 'uploaded')); await soon(() => ok(visible(row), 'shown')); [...row.querySelectorAll('button')].at(-1).click(); await sleep(300); await soon(() => ok(!$('li'), 'removed')); u.destroy();
  },

  toast: async () => {
    const t = mi.createToaster({ container: fixture }); const first = t.success('one'); await sleep(300); t.show({ message: 'two', type: 'loading' }); await sleep(320);
    await soon(() => eq(fixture.querySelectorAll('.reply-toast').length, 2, 'both')); await soon(() => ok([...fixture.querySelectorAll('.reply-toast')].every((el) => visible(el)), 'shown'));
    first.dismiss(); await sleep(350); await soon(() => eq(fixture.querySelectorAll('.reply-toast').length, 1, 'one left')); t.destroy();
  },

  'progress-bar': async () => {
    use('progress-bar'); const bar = $('#upload'); const p = mi.createProgressBar(bar, { value: 10 }); await drawn(); p.set(60); await sleep(350);
    const fill = $('.reply-progress-bar__fill').getBoundingClientRect(); await soon(() => ok(Math.abs((fill.right - bar.getBoundingClientRect().left) / bar.offsetWidth - 0.6) < 0.02, '60% wide'));
    p.set(null); await sleep(150); p.set(100); await sleep(350); await soon(() => eq(bar.dataset.state, 'complete', 'complete'));
  },

  skeleton: async () => {
    use('skeleton'); const s = mi.createSkeleton($('#profile'), { delay: 0, minDuration: 0 }); await sleep(200); s.set('ready'); await sleep(320);
    await soon(() => ok(!$('.reply-skeleton__content').hidden && visible($('.reply-skeleton__content')), 'content')); await soon(() => ok($('.reply-skeleton__placeholder').hidden, 'placeholder gone'));
  },

  'pull-to-refresh': async () => {
    use('pull-to-refresh'); const el = $('#feed'); let runs = 0; mi.createPullToRefresh(el, { onRefresh: async () => { runs++; await sleep(200); } }); await drawn();
    touch(el, 'touchstart', 0, 0); touch(el, 'touchmove', 0, 200); await frame(); touch(el, 'touchend'); eq(el.dataset.state, 'refreshing', 'refreshing');
    await sleep(1300); await soon(() => eq(runs, 1, 'once')); await soon(() => eq(el.dataset.state, 'idle', 'settled')); await soon(() => eq(getComputedStyle($('.reply-pull-to-refresh__content')).transform, 'matrix(1, 0, 0, 1, 0, 0)', 'list is back'));
  },

  'autosave-status': async () => {
    use('autosave-status'); const el = $('#draft-status'); const a = mi.createAutosaveStatus(el, { save: () => sleep(30), delay: 50 });
    await drawn(); a.change('x'); await sleep(450); await soon(() => eq(el.dataset.state, 'saved', 'saved')); await soon(() => ok($('.reply-autosave-status__text').textContent, 'says so')); a.destroy();
  },

  'connection-status': async () => {
    use('connection-status'); const el = $('#connection'); const c = mi.createConnectionStatus(el, { online: true, delay: 0, backFor: 100 });
    await drawn(); c.set(false); await sleep(400); await soon(() => ok(el.offsetHeight > 20, 'open')); c.set(true); await sleep(500); await soon(() => eq(el.offsetHeight, 0, 'closed')); c.destroy();
  },

  'notification-badge': async () => {
    use('notification-badge'); const el = $('.reply-notification-badge'); const b = mi.createNotificationBadge(el);
    await drawn(); b.set(3); await sleep(330); await soon(() => eq(el.firstElementChild.textContent, '3', 'count')); b.set(0); await sleep(300); await soon(() => ok(el.hidden, 'hidden at 0'));
  },

  tabs: async () => {
    use('tabs'); mi.createTabs($('#plan-tabs')); await drawn(); const tab = fixture.querySelectorAll('[role=tab]')[2]; tab.click(); await sleep(320);
    await soon(() => ok(Math.abs($('.reply-tabs__indicator').getBoundingClientRect().left - tab.getBoundingClientRect().left) < 1.5, 'indicator arrived')); const panel = fixture.querySelectorAll('[role=tabpanel]')[2]; await soon(() => ok(!panel.hidden && visible(panel), 'panel shows'));
  },

  accordion: async () => {
    use('accordion'); mi.createAccordion($('#faq')); const [open, closed] = fixture.querySelectorAll('.reply-accordion__panel');
    await drawn(); fixture.querySelectorAll('button')[1].click(); await sleep(400); await soon(() => ok(closed.offsetHeight > 30, 'opened')); await soon(() => eq(open.offsetHeight, 0, 'the other closed'));
  },

  tooltip: async () => {
    use('tooltip'); const t = mi.createTooltip($('button')); const tip = document.getElementById($('button').getAttribute('aria-describedby'));
    t.show(); await sleep(250); await soon(() => ok(tip.matches(':popover-open') && visible(tip), 'open')); t.hide(); await sleep(50); await soon(() => ok(!tip.matches(':popover-open'), 'closed')); t.destroy();
  },

  dialog: async () => {
    use('dialog'); const el = $('dialog'); const d = mi.createDialog(el); await drawn(); d.open(); await sleep(320); await soon(() => ok(el.open && visible(el), 'open'));
    await d.close(); await soon(() => ok(!el.open, 'closed')); d.destroy();
  },

  'animated-list': async () => {
    use('animated-list'); const ul = $('ul'); const l = mi.createAnimatedList(ul); const item = document.createElement('li'); item.textContent = 'new';
    await drawn(); l.update(() => ul.prepend(item)); await sleep(350); await soon(() => eq(ul.children.length, 3, 'added')); await soon(() => ok(visible(item), 'shown'));
    await l.remove(item); await sleep(350); await soon(() => eq(ul.children.length, 2, 'removed'));
  },

  'reorderable-list': async () => {
    use('reorderable-list'); const ul = $('ol'); const r = mi.createReorderableList(ul); const names = () => [...ul.querySelectorAll('.reply-reorderable-list__label')].map((el) => el.textContent.split(' ')[0]).join();
    const down = $('[data-reply-move=down]'); await press(down); down.click(); await sleep(320); await soon(() => eq(names(), 'Feed,Water,Take', 'button'));
    const pointer = (name, y, el = ul) => el.dispatchEvent(new PointerEvent(name, { bubbles: true, pointerId: 7, button: 0, clientY: y }));
    ul.scrollIntoView({ block: 'center' }); const box = ul.firstElementChild.getBoundingClientRect(); const y = box.top + box.height / 2;
    pointer('pointerdown', y, $('.reply-reorderable-list__handle')); pointer('pointermove', y + box.height * 1.2); await sleep(300); pointer('pointerup', y + box.height * 1.2); await sleep(320);
    await soon(() => eq(names(), 'Water,Feed,Take', 'dragged')); r.destroy();
  },

  undo: async () => {
    runExample('undo'); const rows = () => fixture.querySelectorAll('#files li:not([inert])').length;
    await drawn(); $('#files button').click(); await sleep(350); await soon(() => eq(rows(), 2, 'deleted')); $('.reply-toast .reply-toast__button').click(); await sleep(400); await soon(() => eq(rows(), 3, 'back'));
  },

  'load-more': async () => { runExample('load-more'); await drawn(); $('#stories-more').click(); await sleep(1200); await soon(() => ok($('#stories').children.length > 3, 'more stories')); },

  'animated-number': async () => {
    use('animated-number'); const n = mi.createAnimatedNumber($('#total'), { value: 0 }); const shown = () => $('#total [aria-hidden]').textContent;
    n.set(500); const end = performance.now() + 380;
    while (performance.now() < end) { if (!['0', '500'].includes(shown())) moved.add('the digits'); await frame(); } // drawn by a script, not an animation
    await soon(() => eq(shown(), '500', 'final value'));
  },
};

await test('reduced motion is on in the system', () => ok(matchMedia('(prefers-reduced-motion: reduce)').matches && mi.prefersReducedMotion(), 'turn it on to run these'));
await test('every interaction in the catalog has a scenario', () => eq(Object.keys(scenarios).sort().join(), catalog.map((c) => c.id).sort().join(), 'scenarios'));

for (const [id, play] of Object.entries(scenarios)) {
  await test(`${id}: moves with full motion`, async () => {
    root.dataset.replyMotion = 'full';
    try { ok((await movements(play)).length, 'nothing moved, so the scenario misses its motion'); } finally { delete root.dataset.replyMotion; }
  });
  await test(`${id}: stays in place with reduced motion, and finishes`, async () => eq((await movements(play)).join(), '', 'moved'));
}

await test('the reduced-motion switch does the same as the system setting', () => {
  const rules = (list) => [...list].flatMap((rule) => (rule.styleSheet ? rules(rule.styleSheet.cssRules) : [...(rule.selectorText ? [rule] : []), ...rules(rule.cssRules ?? [])]));
  const all = [...document.styleSheets].flatMap((sheet) => rules(sheet.cssRules));
  const tokens = (selector) => all.find((rule) => rule.selectorText === selector)?.style.cssText;
  const system = tokens(':root:not([data-reply-motion="full"])'); ok(system, 'found'); eq(tokens(':root[data-reply-motion="reduce"]'), system, 'tokens');
});

finish();
