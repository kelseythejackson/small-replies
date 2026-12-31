// dist/small-replies-elements.min.js on a page without index.css.
import { $, eq, finish, fixture, ok, soon, test } from './harness.js';

const root = document.documentElement;
async function show(html) {
  fixture.innerHTML = html;
  await $(':defined').updateComplete;
}
const button = () => getComputedStyle($('reply-button').shadowRoot.querySelector('button'));

await test('has the tokens, and the font of the page', async () => {
  await show('<reply-button>Save</reply-button>');
  eq(getComputedStyle(root).getPropertyValue('--reply-duration-base').trim(), '220ms', 'duration');
  ok(button().backgroundColor !== 'rgba(0, 0, 0, 0)', 'background');
  ok(button().fontFamily.startsWith('Georgia'), 'font');
});

await test('the tokens of the page win', async () => {
  await show('<div class="themed"><reply-button>Save</reply-button></div>');
  eq(button().backgroundColor, 'rgb(1, 2, 3)', 'accent');
});

await test('follows reduced motion', () => {
  root.dataset.replyMotion = 'reduce';
  const travel = getComputedStyle(root).getPropertyValue('--reply-travel').trim();
  delete root.dataset.replyMotion;
  eq(travel, '0', 'travel');
});

await test('styles the tooltip, which is outside the web component', async () => {
  await show('<reply-tooltip text="A tip"><button type="button">Info</button></reply-tooltip>');
  await $('reply-tooltip').show();
  const tip = getComputedStyle(document.querySelector('.reply-tooltip'));
  eq(tip.maxWidth, '240px', 'width');
  ok(tip.backgroundColor !== getComputedStyle(root).backgroundColor, 'background');
  await $('reply-tooltip').hide();
});

await test('hides what is only for screen readers', async () => {
  await show('<reply-like-button></reply-like-button>');
  $('reply-like-button').addEventListener('reply-change', (event) => event.detail.waitUntil(Promise.reject(new Error('No'))));
  $('reply-like-button').addEventListener('reply-error', (event) => event.preventDefault());
  $('reply-like-button').click();
  const region = await soon(() => {
    const el = document.querySelector('body > [aria-live]');
    ok(el, 'live region');
    return el;
  });
  eq(getComputedStyle(region).position, 'absolute', 'position');
  ok(region.offsetWidth <= 1 && region.offsetHeight <= 1, 'size');
});

finish();
