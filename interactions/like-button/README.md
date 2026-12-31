<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Actions](../../README.md#actions)

# Like button

Gives a small reward for a positive action. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#like-button-specimen).

**When to use:** Likes, favorites and bookmarks. Undoing is deliberately quiet.

**Trigger:** Click, Enter, Space

| Motion | Duration | Easing |
| --- | --- | --- |
| Heart pop | 500ms (`slower`) | `spring` cubic-bezier(0.34, 1.56, 0.64, 1) |
| Burst | 500ms (`slower`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Fill | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/like-button/like-button.css">

<button type="button" class="reply-like-button" id="like" aria-pressed="false" data-reply-count="128">
  <span class="reply-like-button__heart" aria-hidden="true">
    <svg viewBox="0 0 20 20"><path d="M10 17.2S2.2 12.7 2.2 7.2A4.1 4.1 0 0 1 10 5.4a4.1 4.1 0 0 1 7.8 1.8c0 5.5-7.8 10-7.8 10Z"/></svg>
  </span>
  Like <span class="reply-like-button__count">128</span>
</button>
```

```js
import { createLikeButton } from '/small-replies/interactions/like-button/like-button.js';

createLikeButton(document.querySelector('#like'), {
  // Updates at once, and goes back if this rejects.
  onChange: (liked) => new Promise((resolve) => setTimeout(resolve, 400)),
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { LikeButton } from 'small-replies/react';

<LikeButton count={post.likes} defaultLiked={post.liked} onChange={(liked) => saveLike(post.id, liked)} />
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createLikeButton } from 'small-replies';

// Updates at once, and goes back if this rejects.
const saveLike = (liked) => new Promise((resolve) => setTimeout(resolve, 400));

const button = ref(null);
let like;
onMounted(() => {
  like = createLikeButton(button.value, { onChange: saveLike });
});
onBeforeUnmount(() => like.destroy());
</script>

<template>
  <button ref="button" type="button" class="reply-like-button" aria-pressed="false" data-reply-count="128">
    <span class="reply-like-button__heart" aria-hidden="true">
      <svg viewBox="0 0 20 20"><path d="M10 17.2S2.2 12.7 2.2 7.2A4.1 4.1 0 0 1 10 5.4a4.1 4.1 0 0 1 7.8 1.8c0 5.5-7.8 10-7.8 10Z"/></svg>
    </span>
    Like <span class="reply-like-button__count">128</span>
  </button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createLikeButton } from 'small-replies';

  // Updates at once, and goes back if this rejects.
  const saveLike = (liked) => new Promise((resolve) => setTimeout(resolve, 400));
</script>

<button {@attach (el) => createLikeButton(el, { onChange: saveLike }).destroy} type="button" class="reply-like-button" aria-pressed="false" data-reply-count="128">
  <span class="reply-like-button__heart" aria-hidden="true">
    <svg viewBox="0 0 20 20"><path d="M10 17.2S2.2 12.7 2.2 7.2A4.1 4.1 0 0 1 10 5.4a4.1 4.1 0 0 1 7.8 1.8c0 5.5-7.8 10-7.8 10Z"/></svg>
  </span>
  Like <span class="reply-like-button__count">128</span>
</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createLikeButton(element, options)`. In React, they are props of `<LikeButton>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `onChange` | `(liked) => Promise or void` | – | Saves the change. If it rejects, the button goes back. |
| `onError` | `(error) => void` | logs to the console | Runs when the promise rejects, for your own logging. |
| `messages` | `{ error }` | `"Couldn’t save that. Try again."` | Shown and announced when saving fails. |

### HTML, Vue and Svelte

Methods that `createLikeButton(element, options)` returns:

| Method | What it does |
| --- | --- |
| `set({ liked, count })` | Shows a change from elsewhere, such as newer data. It counts as saved and does not call `onChange`. Leave out what stays the same. `count` includes the person's own like. |
| `destroy()` | Removes the listeners and anything it added. |

Set the starting count with `data-reply-count`, including the person's own like.

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `count` | `number` | `0` | The count, including the person's own like. The button follows when it changes. |
| `defaultLiked` | `boolean` | `false` | Whether it starts liked. To start over with other data, change its `key`. |
| `label` | `string` | `"Like"` | The button text. |

## Accessibility

- `aria-pressed` carries the state while the name stays "Like". Changing both would read as a double negative.
- The heart fills as well as changing color.
- A failed save shows a message beside the button and announces it. The message stays until the next press; set it with `messages.error`.
- Reduced motion: the heart fills, with no pop or burst.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/like-button/like-button.css](like-button.css)
- **JavaScript:** [interactions/like-button/like-button.js](like-button.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/like-button/LikeButton.jsx](LikeButton.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
