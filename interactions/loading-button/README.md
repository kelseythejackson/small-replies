<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Actions](../../README.md#actions)

# Loading button

Shows an action is running, then whether it worked, in the place people are already looking. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#loading-button-specimen).

**When to use:** Actions that take roughly 0.3 to 10 seconds. For longer ones, use a progress bar.

**Trigger:** Click

| Motion | Duration | Easing |
| --- | --- | --- |
| Label and icon swap | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Wait before spinner | 150ms | – |
| Spinner turn | 800ms (`loop`) | linear |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/loading-button/loading-button.css">

<button type="button" class="reply-button reply-loading-button" id="publish">
  <span class="reply-loading-button__label">Publish post</span>
  <span class="reply-loading-button__status" aria-hidden="true"></span>
</button>
```

```js
import { createLoadingButton } from '/small-replies/interactions/loading-button/loading-button.js';

createLoadingButton(document.querySelector('#publish'), {
  // Return a promise. If it rejects, the error state shows.
  action: () => new Promise((resolve) => setTimeout(resolve, 1200)),
  messages: { loading: 'Publishing', success: 'Post published' },
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { LoadingButton } from 'small-replies/react';

<LoadingButton action={() => publish(post)} messages={{ success: 'Post published' }}>
  Publish post
</LoadingButton>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createLoadingButton } from 'small-replies';

// Return a promise. If it rejects, the error state shows.
const publish = () => new Promise((resolve) => setTimeout(resolve, 1200));

const button = ref(null);
let loading;
onMounted(() => {
  loading = createLoadingButton(button.value, {
    action: publish,
    messages: { loading: 'Publishing', success: 'Post published' },
  });
});
onBeforeUnmount(() => loading.destroy());
</script>

<template>
  <button ref="button" type="button" class="reply-button reply-loading-button">
    <span class="reply-loading-button__label">Publish post</span>
    <span class="reply-loading-button__status" aria-hidden="true"></span>
  </button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createLoadingButton } from 'small-replies';

  // Return a promise. If it rejects, the error state shows.
  const publish = () => new Promise((resolve) => setTimeout(resolve, 1200));

  const loadingButton = (el) => createLoadingButton(el, {
    action: publish,
    messages: { loading: 'Publishing', success: 'Post published' },
  }).destroy;
</script>

<button {@attach loadingButton} type="button" class="reply-button reply-loading-button">
  <span class="reply-loading-button__label">Publish post</span>
  <span class="reply-loading-button__status" aria-hidden="true"></span>
</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createLoadingButton(element, options)`. In React, they are props of `<LoadingButton>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `action` | `(event) => Promise` | does nothing | The work to run. If it rejects, the error state shows. Leave it out on the submit button of a validated form, where `onSubmit` does this. |
| `onError` | `(error) => void` | logs to the console | Runs when the promise rejects, for your own logging. |
| `messages` | `{ loading, success, error }` | `"Loading", "Done", "That didn’t work. Try again."` | Announced to screen readers. `error` is also shown after the button. Set one to `''` to skip it. |
| `delay` | `number` | `150` | How long the label stays before the spinner appears, in ms. Faster actions go straight to the result. |
| `minDuration` | `number` | `400` | Shortest time the spinner shows once it has appeared, in ms, so it never flashes. |
| `resetAfter` | `number` | `1600` | How long the success or error icon stays, in ms. |

### HTML, Vue and Svelte

Methods that `createLoadingButton(element, options)` returns:

| Method | What it does |
| --- | --- |
| `run()` | Starts the action, as a click does. |
| `track(promise)` | Shows loading until your promise settles, then the result. Resolve to `{ state, message }` to choose `success`, `error` or `idle`. |
| `destroy()` | Removes the listeners and anything it added. |

## Accessibility

- Uses `aria-disabled`, not `disabled`, so keyboard focus is not lost while loading.
- Announces loading, success and error. Write specific `messages`.
- A failed action also shows a message after the button. It stays until the next try; set it with `messages.error`.
- The button keeps its name while the label is hidden.
- Reduced motion: the spinner pulses instead of turning.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/button/button.css](../../interactions/button/button.css), [interactions/loading-button/loading-button.css](loading-button.css)
- **JavaScript:** [interactions/loading-button/loading-button.js](loading-button.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/loading-button/LoadingButton.jsx](LoadingButton.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
