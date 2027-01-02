// Only checked, never run: the types as people get them from the package.
import type { JSX } from 'react';
import type { SvelteHTMLElements } from 'svelte/elements';
import type { ReplyOtpInput, ReplyCompleteButton, ReplyDropzone, ReplyReorderList, ReplySwitch, ReplyTabGroup, ReplyTabPanel, ReplyTextSwap } from 'small-replies';
import type {} from 'small-replies/react-jsx';
import type {} from 'small-replies/svelte';

const button: ReplyCompleteButton = document.createElement('reply-complete-button');
button.appearance = 'key';
// @ts-expect-error: a look that does not exist
button.appearance = 'square';
button.addEventListener('reply-action', (event) => event.detail.waitUntil(fetch('/tasks/7')));

const tabs: ReplyTabGroup = document.createElement('reply-tab-group');
tabs.label = 'Project';
const panel: ReplyTabPanel = document.createElement('reply-tab-panel');
panel.active = true;
export const tabsInReact: JSX.Element = (
  <reply-tab-group label="Project">
    <reply-tab panel="one">One</reply-tab><reply-tab panel="two" disabled>Two</reply-tab>
    <reply-tab-panel name="one" active>First</reply-tab-panel>
  </reply-tab-group>
);
export const tabInSvelte: SvelteHTMLElements['reply-tab'] = { panel: 'one', disabled: true };

const field: ReplyOtpInput = document.createElement('reply-otp-input');
field.length = 4;
field.addEventListener('reply-action', (event) => event.detail.waitUntil(fetch(`/codes/${field.value}`)));
export const fieldInReact: JSX.Element = <reply-otp-input name="code" length={4} onreply-action={(event) => event.detail.waitUntil(fetch('/'))} />;

const list: ReplyReorderList = document.createElement('reply-reorder-list');
list.addEventListener('reply-reorder', (event) => { event.preventDefault(); const places: number = event.detail.from + event.detail.to; console.log(places, event.detail.item.id); });
export const listInReact: JSX.Element = (
  <reply-reorder-list label="Tasks" onreply-reorder={(event) => console.log(event.detail.to)}><reply-reorder-item key="a">One</reply-reorder-item></reply-reorder-list>
);

const zone: ReplyDropzone = document.createElement('reply-dropzone');
zone.addEventListener('reply-action', (event) => { event.detail.waitUntil(fetch('/upload', { method: 'POST', body: zone.file, signal: event.detail.signal })); zone.progress = 50; });
export const zoneInReact: JSX.Element = <reply-dropzone name="photo" accept="image/*" max-size={10}>An image</reply-dropzone>;

const toggle: ReplySwitch = document.createElement('reply-switch');
toggle.addEventListener('change', () => { const on: boolean = toggle.checked; console.log(on); });
export const toggleInReact: JSX.Element = <reply-switch name="news" checked onChange={(event) => { const on: boolean = event.currentTarget.checked; console.log(on); }}>News</reply-switch>;
export const toggleInSvelte: SvelteHTMLElements['reply-switch'] = { checked: true, onchange: (event) => console.log(event.currentTarget.checked) };

const words: ReplyTextSwap = document.createElement('reply-text-swap');
words.textContent = 'Our work';
export const wordsInReact: JSX.Element = <a href="/work"><reply-text-swap className="big">Our work</reply-text-swap></a>;
export const wordsInSvelte: SvelteHTMLElements['reply-text-swap'] = { class: 'big' };

export const inReact: JSX.Element = (
  <reply-complete-button className="wide" appearance="fill" onreply-action={(event) => event.detail.waitUntil(fetch('/'))}>Complete</reply-complete-button>
);
// @ts-expect-error: a property that does not exist
export const wrong = <reply-complete-button loud />;
export const inSvelte: SvelteHTMLElements['reply-complete-button'] = { appearance: 'checkbox', 'onreply-action': (event) => event.detail.waitUntil(fetch('/')) };
