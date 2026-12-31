<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Status](../../README.md#status)

# Progress bar

Shows how far along a long task is. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#progress-bar-specimen).

**When to use:** Uploads, imports and anything over about 10 seconds.

**Trigger:** Progress events

| Motion | Duration | Easing |
| --- | --- | --- |
| Fill | 280ms (`slow`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Complete color | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Unknown length | 1400ms (`loop` × 1.75) | `in-out` cubic-bezier(0.65, 0, 0.35, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/progress-bar/progress-bar.css">

<div class="reply-progress-bar" id="upload" role="progressbar" aria-label="Uploading photos">
  <span class="reply-progress-bar__fill"></span>
</div>
<button type="button" class="reply-button reply-button--quiet" id="upload-start">Upload</button>
<button type="button" class="reply-button reply-button--quiet" id="upload-unknown">Unknown length</button>
```

```js
import { createProgressBar } from '/small-replies/interactions/progress-bar/progress-bar.js';

const progress = createProgressBar(document.querySelector('#upload'), {
  value: 35,
  messages: { complete: 'Photos uploaded' },
});

let ticking;
document.querySelector('#upload-start').addEventListener('click', () => {
  let value = 0;
  progress.set(value);
  clearInterval(ticking);
  ticking = setInterval(() => {
    value += 20;
    progress.set(value);
    if (value >= 100) clearInterval(ticking);
  }, 500);
});
document.querySelector('#upload-unknown').addEventListener('click', () => {
  clearInterval(ticking);
  progress.set(null);
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { ProgressBar } from 'small-replies/react';

<ProgressBar label="Uploading photos" value={percent} />
<ProgressBar label="Preparing" value={null} />
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createProgressBar } from 'small-replies';

const percent = ref(35); // null when the length is unknown
const root = ref(null);
let bar;
onMounted(() => {
  bar = createProgressBar(root.value, { value: percent.value, messages: { complete: 'Photos uploaded' } });
});
onBeforeUnmount(() => bar.destroy());
watch(percent, (value) => bar.set(value));
</script>

<template>
  <div ref="root" class="reply-progress-bar" role="progressbar" aria-label="Uploading photos">
    <span class="reply-progress-bar__fill"></span>
  </div>
  <button type="button" class="reply-button reply-button--quiet" @click="percent = Math.min(100, percent + 20)">Add 20%</button>
  <button type="button" class="reply-button reply-button--quiet" @click="percent = null">Unknown length</button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { untrack } from 'svelte';
  import { createProgressBar } from 'small-replies';

  let percent = $state(35); // null when the length is unknown

  function progressBar(el) {
    // untrack: a new value should move this bar, not set it up again.
    const bar = createProgressBar(el, { value: untrack(() => percent), messages: { complete: 'Photos uploaded' } });
    $effect(() => bar.set(percent));
    return bar.destroy;
  }
</script>

<div {@attach progressBar} class="reply-progress-bar" role="progressbar" aria-label="Uploading photos">
  <span class="reply-progress-bar__fill"></span>
</div>
<button type="button" class="reply-button reply-button--quiet" onclick={() => { percent = Math.min(100, percent + 20); }}>Add 20%</button>
<button type="button" class="reply-button reply-button--quiet" onclick={() => { percent = null; }}>Unknown length</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createProgressBar(element, options)`. In React, they are props of `<ProgressBar>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `number or null` | `0` | Starting value, 0 to 100. `null` means the length is unknown. |
| `messages` | `{ complete }` | `"Done"` | Announced at 100. Set it to `''` to skip it. |

### HTML, Vue and Svelte

Methods that `createProgressBar(element, options)` returns:

| Method | What it does |
| --- | --- |
| `set(value)` | Moves to a value from 0 to 100, or `null` for unknown. |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the bar for screen readers. |

## Accessibility

- `role="progressbar"` with a name and a current value. The value is removed when the length is unknown.
- Completion is announced once.
- Reduced motion: the bar steps, and the unknown state pulses.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/progress-bar/progress-bar.css](progress-bar.css)
- **JavaScript:** [interactions/progress-bar/progress-bar.js](progress-bar.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/progress-bar/ProgressBar.jsx](ProgressBar.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
