<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Status](../../README.md#status)

# Pull to refresh

Refreshes a feed with a gesture that follows the finger. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#pull-to-refresh-specimen).

**When to use:** Touch-first feeds and inboxes, together with a refresh button.

**Trigger:** Pull the list down past 64px from its top

| Motion | Duration | Easing |
| --- | --- | --- |
| Settle | 280ms (`slow`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Spinner turn | 800ms (`loop`) | linear |
| Result stays | 600ms | – |
| While pulling | 0ms | – |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/animated-list/animated-list.css">
<link rel="stylesheet" href="/small-replies/interactions/pull-to-refresh/pull-to-refresh.css">

<div class="reply-pull-to-refresh" id="feed" role="region" aria-label="Messages" tabindex="0" style="height: 168px">
  <div class="reply-pull-to-refresh__indicator" aria-hidden="true"></div>
  <ul class="reply-pull-to-refresh__content reply-animated-list">
    <li>Design review moved to 3pm</li>
    <li>Invoice paid</li>
    <li>New comment on Homepage</li>
    <li>Build finished</li>
    <li>2 people joined your team</li>
  </ul>
</div>
<button type="button" class="reply-button reply-button--quiet" id="feed-refresh">Refresh</button>
```

```js
import { createPullToRefresh } from '/small-replies/interactions/pull-to-refresh/pull-to-refresh.js';

const feed = createPullToRefresh(document.querySelector('#feed'), {
  mouse: true, // lets you try it without a touch screen
  onRefresh: () => new Promise((resolve) => setTimeout(resolve, 1400)),
});
document.querySelector('#feed-refresh').addEventListener('click', feed.refresh);
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { useRef } from 'react';
import { Button, PullToRefresh } from 'small-replies/react';

const controls = useRef(null);

<PullToRefresh label="Messages" controls={controls} onRefresh={fetchMessages} style={{ height: 320 }}>
  <MessageList />
</PullToRefresh>
<Button quiet onClick={() => controls.current.refresh()}>Refresh</Button>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createPullToRefresh } from 'small-replies';

const messages = ref(['Design review moved to 3pm', 'Invoice paid', 'New comment on Homepage', 'Build finished']);
const fetchMessages = () => new Promise((resolve) => setTimeout(resolve, 1400)); // your request

const root = ref(null);
let feed;
onMounted(() => {
  feed = createPullToRefresh(root.value, { onRefresh: fetchMessages });
});
onBeforeUnmount(() => feed.destroy());
const refresh = () => feed.refresh();
</script>

<template>
  <div ref="root" class="reply-pull-to-refresh" role="region" aria-label="Messages" tabindex="0" style="height: 168px">
    <div class="reply-pull-to-refresh__indicator" aria-hidden="true"></div>
    <ul class="reply-pull-to-refresh__content reply-animated-list">
      <li v-for="message in messages" :key="message">{{ message }}</li>
    </ul>
  </div>
  <button type="button" class="reply-button reply-button--quiet" @click="refresh">Refresh</button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createPullToRefresh } from 'small-replies';

  let messages = $state(['Design review moved to 3pm', 'Invoice paid', 'New comment on Homepage', 'Build finished']);
  const fetchMessages = () => new Promise((resolve) => setTimeout(resolve, 1400)); // your request

  let feed;
  function pullToRefresh(el) {
    feed = createPullToRefresh(el, { onRefresh: fetchMessages });
    return feed.destroy;
  }
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (keyboard users need focus to scroll it) -->
<div {@attach pullToRefresh} class="reply-pull-to-refresh" role="region" aria-label="Messages" tabindex="0" style="height: 168px">
  <div class="reply-pull-to-refresh__indicator" aria-hidden="true"></div>
  <ul class="reply-pull-to-refresh__content reply-animated-list">
    {#each messages as message (message)}
      <li>{message}</li>
    {/each}
  </ul>
</div>
<button type="button" class="reply-button reply-button--quiet" onclick={() => feed.refresh()}>Refresh</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createPullToRefresh(element, options)`. In React, they are props of `<PullToRefresh>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `onRefresh` | `() => Promise` | does nothing | Fetches the new content. Resolve to `{ message }`, such as `3 new`, to show that instead of `messages.done`. |
| `onError` | `(error) => void` | logs to the console | Runs when the promise rejects, for your own logging. |
| `threshold` | `number` | `64` | How far the list must move before letting go refreshes it, in px. The list resists, so 64 takes about 100px of finger travel. It never moves more than 120. |
| `mouse` | `boolean` | `false` | Also allows dragging with a mouse. |
| `messages` | `{ loading, done, error }` | `"Refreshing", "Updated", "Couldn’t refresh. Try again."` | Announced to screen readers. `done` also shows above the list for a moment, and `error` after the list. Set `done` to `''` to skip it. |

### HTML, Vue and Svelte

Methods that `createPullToRefresh(element, options)` returns:

| Method | What it does |
| --- | --- |
| `refresh()` | Refreshes. Call it from your visible refresh button. |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | required | Names the scroll area for screen readers. |
| `controls` | `ref` | – | Receives `{ refresh }`, for your refresh button. |

## Accessibility

- The gesture needs a visible button that does the same thing (WCAG 2.5.7).
- Sideways swipes are left alone, so carousels inside the list still work.
- Announces refreshing, then the result, and sets `aria-busy`.
- A failed refresh also shows a message after the list. It stays until the next try; set it with `messages.error`.
- The scroll area is focusable, so keyboard users can scroll it.
- Reduced motion: still follows the finger, but snaps back instead of gliding.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/pull-to-refresh/pull-to-refresh.css](pull-to-refresh.css)
- **JavaScript:** [interactions/pull-to-refresh/pull-to-refresh.js](pull-to-refresh.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/pull-to-refresh/PullToRefresh.jsx](PullToRefresh.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
- **Only for the React example:** [interactions/button/button.css](../../interactions/button/button.css), [interactions/button/Button.jsx](../../interactions/button/Button.jsx)

The HTML example also borrows styles from [button](../../interactions/button/button.css) and [animated-list](../../interactions/animated-list/animated-list.css). You only need them if you keep that markup.
