// What the test pages share.
import { catalog } from '../catalog.js';

// Safari can run scripts before the CSS is there, and lists a stylesheet before its imports have arrived.
const loaded = (sheet) => Boolean(sheet) && [...sheet.cssRules].every((rule) => !(rule instanceof CSSImportRule) || loaded(rule.styleSheet));
const styles = () => [...document.styleSheets].find((sheet) => sheet.href?.endsWith('/index.css'));
while (document.querySelector('link[href$="index.css"]') && !loaded(styles())) await new Promise((r) => setTimeout(r, 10));

export const fixture = document.querySelector('#fixture');
const results = [];
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const $ = (selector, root = fixture) => root.querySelector(selector);
export const ok = (value, message) => { if (!value) throw new Error(message); };
export const eq = (a, b, message) => ok(Object.is(a, b), `${message}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);

/** Retries a check for a while, because a busy machine can be late. */
export async function soon(check) {
  for (const end = performance.now() + 3000; ;) {
    try { return check(); } catch (error) { if (performance.now() > end) throw error; }
    await new Promise(requestAnimationFrame);
  }
}

export async function test(name, fn) {
  fixture.replaceChildren();
  try { await fn(); results.push({ name, pass: true }); }
  catch (error) { results.push({ name, pass: false, error: error.message }); }
  document.querySelector('#results').insertAdjacentHTML('beforeend',
    `<li class="${results.at(-1).pass ? '' : 'fail'}">${results.at(-1).pass ? 'Pass' : 'FAIL'}: ${name}</li>`);
}
export const fail = (name, error) => results.push({ name, pass: false, error });
export const use = (id) => { fixture.innerHTML = catalog.find((c) => c.id === id).html; };

/** A touch at x, y, or a lifted finger without them. Safari and Firefox on a computer cannot build a real TouchEvent.
    Returns false when the library handled it, like dispatchEvent(). */
export function touch(el, type, x, y) {
  const touches = x === undefined ? [] : [{ identifier: 1, target: el, clientX: x, clientY: y }];
  return el.dispatchEvent(Object.assign(new Event(type, { bubbles: true, cancelable: true }), { touches }));
}

/** Scripts cannot trigger :active or :hover, so each rule with it gets a twin with a class, in its own layer. */
export function standIn(state, name, list = styles()) {
  for (let i = list.cssRules.length - 1; i >= 0; i--) {
    const rule = list.cssRules[i];
    if (rule.styleSheet) standIn(state, name, rule.styleSheet);
    else if (rule.selectorText?.includes(state)) list.insertRule(rule.cssText.replaceAll(state, `.${name}`), i + 1);
    else if (rule.cssRules?.length && !rule.selectorText) standIn(state, name, rule);
  }
}

/** Shows the summary, and hands the results to scripts/test.mjs. */
export function finish() {
  const failed = results.filter((r) => !r.pass);
  document.querySelector('#summary').textContent = `${results.length - failed.length} of ${results.length} passed`;
  document.querySelector('#summary').insertAdjacentHTML('afterend', failed.map(() => '<p class="fail"></p>').join(''));
  document.querySelectorAll('p.fail').forEach((p, i) => { p.textContent = `${failed[i].name}: ${failed[i].error}`; });
  window.results = results;
}
