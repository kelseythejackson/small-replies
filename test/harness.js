// What the test pages share.
import { catalog } from '../catalog.js';

export const fixture = document.querySelector('#fixture');
const results = [];
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const $ = (selector, root = fixture) => root.querySelector(selector);
export const ok = (value, message) => { if (!value) throw new Error(message); };
export const eq = (a, b, message) => ok(Object.is(a, b), `${message}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`);

export async function test(name, fn) {
  fixture.replaceChildren();
  try { await fn(); results.push({ name, pass: true }); }
  catch (error) { results.push({ name, pass: false, error: error.message }); }
  document.querySelector('#results').insertAdjacentHTML('beforeend',
    `<li class="${results.at(-1).pass ? '' : 'fail'}">${results.at(-1).pass ? 'Pass' : 'FAIL'}: ${name}</li>`);
}
export const fail = (name, error) => results.push({ name, pass: false, error });
export const use = (id) => { fixture.innerHTML = catalog.find((c) => c.id === id).html; };

/** Shows the summary, and hands the results to scripts/test.mjs. */
export function finish() {
  const failed = results.filter((r) => !r.pass);
  document.querySelector('#summary').textContent = `${results.length - failed.length} of ${results.length} passed`;
  document.querySelector('#summary').insertAdjacentHTML('afterend', failed.map(() => '<p class="fail"></p>').join(''));
  document.querySelectorAll('p.fail').forEach((p, i) => { p.textContent = `${failed[i].name}: ${failed[i].error}`; });
  window.results = results;
}
