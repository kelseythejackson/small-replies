<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
# Skeleton

Holds the layout while content loads, so nothing jumps when it arrives.

**When to use:** Content whose shape you know. Loads faster than `delay` never show it.

**Trigger:** Data request starts and ends

| Motion | Duration | Easing |
| --- | --- | --- |
| Content fade in | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Wait before showing | 200ms | – |
| Shimmer | 1600ms (`loop` × 2) | linear |

## HTML and JavaScript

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
</div>
<button type="button" class="reply-button reply-button--quiet" id="reload-profile">Load again</button>
```

```js
import { createSkeleton } from '/small-replies/interactions/skeleton/skeleton.js';

const skeleton = createSkeleton(document.querySelector('#profile'));

function load() {
  skeleton.setLoading(true);
  setTimeout(() => skeleton.setLoading(false), 1800); // when your data arrives
}
document.querySelector('#reload-profile').addEventListener('click', load);
load();
```

## React

```jsx
import { Skeleton } from 'small-replies/react';

<Skeleton loading={isLoading} lines={3}>
  <p>{summary}</p>
</Skeleton>
```

## Vue

```vue
<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createSkeleton } from 'small-replies';

const loading = ref(true);
const summary = ref('');
function load() {
  loading.value = true;
  setTimeout(() => { // when your data arrives
    summary.value = 'You closed 12 tasks this week. The last 3 are holding out for Friday.';
    loading.value = false;
  }, 1800);
}

const root = ref(null);
let skeleton;
onMounted(() => {
  skeleton = createSkeleton(root.value);
  load();
});
onBeforeUnmount(() => skeleton.destroy());
watch(loading, (value) => skeleton.setLoading(value));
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
  </div>
  <button type="button" class="reply-button reply-button--quiet" @click="load">Load again</button>
</template>
```

## Svelte

```svelte
<script>
  import { onMount } from 'svelte';
  import { createSkeleton } from 'small-replies';

  let loading = $state(true);
  let summary = $state('');
  function load() {
    loading = true;
    setTimeout(() => { // when your data arrives
      summary = 'You closed 12 tasks this week. The last 3 are holding out for Friday.';
      loading = false;
    }, 1800);
  }
  onMount(load);

  function skeleton(el) {
    const instance = createSkeleton(el);
    $effect(() => instance.setLoading(loading));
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
</div>
<button type="button" class="reply-button reply-button--quiet" onclick={load}>Load again</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

Pass these to `createSkeleton(element, options)`. The React version takes the same names as props.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `loading` | `boolean` | `true` | Whether to start with the placeholder. |
| `messages` | `{ loaded }` | `"Loaded"` | Announced when content appears. Set it to `''` to skip it. |
| `delay` | `number` | `200` | How long to wait before the shapes appear, in ms. Their space is held from the start. |
| `minDuration` | `number` | `400` | Shortest time the shapes show once they have appeared, in ms, so they never flash. |

`createSkeleton(element, options)` returns:

| Method | What it does |
| --- | --- |
| `setLoading(isLoading)` | Shows the placeholder (`true`) or the content (`false`). |
| `destroy()` | Removes the listeners and anything it added. |

React only:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `lines` | `number` | `3` | How many placeholder lines to draw. |

## Accessibility

- The container has `aria-busy`; the placeholder shapes are hidden from screen readers.
- Announces once when content is ready. Pass `messages: { loaded: '' }` when several load together.
- Reduced motion: the shapes stay still.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/skeleton/skeleton.css](skeleton.css)
- **JavaScript:** [interactions/skeleton/skeleton.js](skeleton.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/skeleton/Skeleton.jsx](Skeleton.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
