<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Status](../../README.md#status)

# Skeleton

Holds the layout while content loads, and tells loading, empty and broken apart. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#skeleton-specimen).

**When to use:** Content whose shape you know. Loads faster than `delay` never show it.

**Trigger:** Data request starts and ends

| Motion | Duration | Easing |
| --- | --- | --- |
| Content fade in | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Wait before showing | 200ms | – |
| Shimmer | 1600ms (`loop` × 2) | linear |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/skeleton/skeleton.css">

<div id="profile">
  <div class="reply-skeleton__placeholder" aria-hidden="true">
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line reply-skeleton__line--short"></div>
  </div>
  <div class="reply-skeleton__content" hidden>
    <p>You closed 12 tasks this week. The last 3 are holding out for Friday.</p>
  </div>
  <div class="reply-skeleton__empty" hidden>
    <p>Nothing closed this week. Finished tasks show up here.</p>
  </div>
  <div class="reply-skeleton__error" hidden>
    <p>Couldn’t load your week.</p>
    <button type="button" class="reply-button reply-button--quiet" id="retry-profile">Try again</button>
  </div>
</div>
<button type="button" class="reply-button reply-button--quiet" id="load-ready">Load</button>
<button type="button" class="reply-button reply-button--quiet" id="load-empty">Load nothing</button>
<button type="button" class="reply-button reply-button--quiet" id="load-error">Fail</button>
```

```js
import { createSkeleton } from '/small-replies/interactions/skeleton/skeleton.js';

const skeleton = createSkeleton(document.querySelector('#profile'));

let timer;
function load(result) { // 'ready', 'empty' or 'error'
  skeleton.set('loading');
  clearTimeout(timer);
  timer = setTimeout(() => skeleton.set(result), 1800); // when your data arrives
}
document.querySelector('#load-ready').addEventListener('click', () => load('ready'));
document.querySelector('#load-empty').addEventListener('click', () => load('empty'));
document.querySelector('#load-error').addEventListener('click', () => load('error'));
document.querySelector('#retry-profile').addEventListener('click', () => load('ready'));
load('ready');
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Button, Skeleton } from 'small-replies/react';

// 'loading', 'ready', 'empty' or 'error'
<Skeleton
  state={state} lines={3}
  empty={<p>Nothing closed this week. Finished tasks show up here.</p>}
  error={<><p>Couldn’t load your week.</p><Button quiet onClick={load}>Try again</Button></>}
>
  <p>{summary}</p>
</Skeleton>

// When it can only load or be ready, this is enough:
<Skeleton loading={isLoading}><p>{summary}</p></Skeleton>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createSkeleton } from 'small-replies';

const state = ref('loading');
const summary = ref('');
// Your request. Throw if the response is not ok.
const fetchSummary = async () => 'You closed 12 tasks this week. The last 3 are holding out for Friday.';
async function load() {
  state.value = 'loading';
  try {
    summary.value = await fetchSummary();
    state.value = summary.value ? 'ready' : 'empty';
  } catch {
    state.value = 'error';
  }
}

const root = ref(null);
let skeleton;
onMounted(() => {
  skeleton = createSkeleton(root.value);
  load();
});
onBeforeUnmount(() => skeleton.destroy());
watch(state, (value) => skeleton.set(value));
</script>

<template>
  <div ref="root">
    <div class="reply-skeleton__placeholder" aria-hidden="true">
      <div class="reply-skeleton__line"></div>
      <div class="reply-skeleton__line"></div>
      <div class="reply-skeleton__line reply-skeleton__line--short"></div>
    </div>
    <div class="reply-skeleton__content" hidden>
      <p>{{ summary }}</p>
    </div>
    <div class="reply-skeleton__empty" hidden>
      <p>Nothing closed this week. Finished tasks show up here.</p>
    </div>
    <div class="reply-skeleton__error" hidden>
      <p>Couldn’t load your week.</p>
      <button type="button" class="reply-button reply-button--quiet" @click="load">Try again</button>
    </div>
  </div>
  <button type="button" class="reply-button reply-button--quiet" @click="load">Load again</button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { onMount } from 'svelte';
  import { createSkeleton } from 'small-replies';

  let status = $state('loading');
  let summary = $state('');
  // Your request. Throw if the response is not ok.
  const fetchSummary = async () => 'You closed 12 tasks this week. The last 3 are holding out for Friday.';
  async function load() {
    status = 'loading';
    try {
      summary = await fetchSummary();
      status = summary ? 'ready' : 'empty';
    } catch {
      status = 'error';
    }
  }
  onMount(load);

  function skeleton(el) {
    const instance = createSkeleton(el);
    $effect(() => { instance.set(status); });
    return instance.destroy;
  }
</script>

<div {@attach skeleton}>
  <div class="reply-skeleton__placeholder" aria-hidden="true">
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line"></div>
    <div class="reply-skeleton__line reply-skeleton__line--short"></div>
  </div>
  <div class="reply-skeleton__content" hidden>
    <p>{summary}</p>
  </div>
  <div class="reply-skeleton__empty" hidden>
    <p>Nothing closed this week. Finished tasks show up here.</p>
  </div>
  <div class="reply-skeleton__error" hidden>
    <p>Couldn’t load your week.</p>
    <button type="button" class="reply-button reply-button--quiet" onclick={load}>Try again</button>
  </div>
</div>
<button type="button" class="reply-button reply-button--quiet" onclick={load}>Load again</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createSkeleton(element, options)`. In React, they are props of `<Skeleton>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `loading` | `boolean` | `true` | Whether to start with the placeholder. In React it is `false` by default, and changing it switches between the two. |
| `state` | `'loading' \| 'ready' \| 'empty' \| 'error'` | – | Where to start, instead of `loading`. |
| `messages` | `{ loaded, empty, error }` | `"Loaded"` | Announced when that state appears. Without `empty` and `error`, the words on the page are announced. Set one to `''` to skip it. |
| `delay` | `number` | `200` | How long to wait before the shapes appear, in ms. Their space is held from the start. |
| `minDuration` | `number` | `400` | Shortest time the shapes show once they have appeared, in ms, so they never flash. |

The parts `empty` and `error` are optional. Say in `empty` how to get the first item, and give `error` a way to try again. An empty result is not an error, so it is never red.

### HTML, Vue and Svelte

Methods that `createSkeleton(element, options)` returns:

| Method | What it does |
| --- | --- |
| `set(state)` | Shows `loading`, `ready`, `empty` or `error`. The last two need their part in the markup. |
| `setLoading(isLoading)` | Shows the placeholder (`true`) or the content (`false`). |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `lines` | `number` | `3` | How many placeholder lines to draw. |
| `empty` | `ReactNode` | – | Shown in the state `empty`. |
| `error` | `ReactNode` | – | Shown in the state `error`. |

## Accessibility

- The container has `aria-busy`; the placeholder shapes are hidden from screen readers.
- Announces once when content is ready. Pass `messages: { loaded: '' }` when several load together.
- An error is announced at once, and an empty result politely.
- If the focused button goes away, as "Try again" does, focus moves to the container.
- Reduced motion: the shapes stay still.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/skeleton/skeleton.css](skeleton.css)
- **JavaScript:** [interactions/skeleton/skeleton.js](skeleton.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/skeleton/Skeleton.jsx](Skeleton.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
- **Only for the React example:** [interactions/button/button.css](../../interactions/button/button.css), [interactions/button/Button.jsx](../../interactions/button/Button.jsx)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
