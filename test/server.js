// Web components that came from a server with their shadow DOM. scripts/build-test.mjs renders them into
// test/server.html from test/server-markup.js, and bundles this file, which makes them work.
import '@lit-labs/ssr-client/lit-element-hydrate-support.js'; // before anything that imports Lit
import 'small-replies/elements';
import { $, eq, finish, fixture, ok, soon, test } from './harness.js';

const page = document.querySelector('#server');
const find = (selector) => $(selector, page);
const source = document.querySelector('#markup').content;
const tags = [...new Set([...source.querySelectorAll('*')].map((el) => el.localName).filter((name) => name.startsWith('reply-')))];

/** What is in the shadow DOM, without the comments of Lit, the numbers in ids and the order of attributes. */
function inside(el) {
  const copy = document.createElement('div');
  copy.append(...[...el.shadowRoot.childNodes].map((node) => node.cloneNode(true)));
  copy.querySelectorAll('style').forEach((style) => style.remove()); // a server sends the styles along
  copy.querySelectorAll('*').forEach((node) => {
    const attributes = [...node.attributes].map(({ name, value }) => [name, value]).sort(([a], [b]) => (a < b ? -1 : 1));
    attributes.forEach(([name]) => node.removeAttribute(name));
    attributes.forEach(([name, value]) => node.setAttribute(name, value));
  });
  return copy.innerHTML.replace(/<!--.*?-->/gs, '').replace(/(reply-[a-z-]+)-\d+/g, '$1-n').replace(/\s+/g, ' ').replace(/ ?([<>]) ?/g, '$1').trim();
}

await test('every web component is there', () => {
  eq(tags.length, 18, 'tags in the markup');
  tags.forEach((tag) => ok(find(tag).shadowRoot, tag));
});

for (const tag of tags) {
  await test(`${tag}: the same as when only the browser renders it`, async () => {
    fixture.append(source.cloneNode(true));
    const theirs = [...page.querySelectorAll(tag)];
    const ours = [...fixture.querySelectorAll(tag)];
    eq(theirs.length, ours.length, 'how many');
    await soon(() => theirs.forEach((el, i) => eq(inside(el), inside(ours[i]), `number ${i + 1}`)));
  });
}

await test('tabs: shows the chosen one, and a click chooses another', async () => {
  const [first, second] = page.querySelectorAll('reply-tab');
  const [one, two] = page.querySelectorAll('reply-tab-panel');
  await soon(() => ok(one.hidden && !two.hidden, 'the second panel'));
  first.click();
  await soon(() => ok(!one.hidden && two.hidden, 'the first panel'));
  ok(first.selected && !second.selected, 'selected');
});

await test('segmented control: has its options and value, also for the form', async () => {
  const el = find('reply-segmented-control');
  const radios = () => [...el.shadowRoot.querySelectorAll('input')];
  await soon(() => eq(radios().map((radio) => radio.checked).join(), 'false,true', 'radios'));
  eq(el.value, 'week', 'value');
  eq(new FormData(find('form')).get('view'), 'week', 'in the form');
  radios()[0].click();
  eq(el.value, 'day', 'after a click');
});

await test('dialog: shows its footer only when it has one, and opens with focus inside', async () => {
  const footer = (el) => el.shadowRoot.querySelector('[part="footer"]');
  const el = find('#with-footer');
  await soon(() => ok(footer(find('#without-footer')).hidden, 'no footer'));
  ok(!footer(el).hidden, 'footer');
  await el.show();
  await soon(() => eq(document.activeElement, $('button', el), 'focus'));
  await el.hide();
});

finish();
