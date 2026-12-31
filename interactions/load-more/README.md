<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Content changes](../../README.md#content-changes)

# Load more

Says how much is left, and continues where you stopped reading. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#load-more-specimen).

**When to use:** Results and feeds where people browse. If they need to find a place again, use numbered pages.

**Trigger:** Click

| Motion | Duration | Easing |
| --- | --- | --- |
| New items | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Spinner | 800ms (`loop`) | linear |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/animated-list/animated-list.css">
<link rel="stylesheet" href="/small-replies/interactions/loading-button/loading-button.css">

<ul class="reply-animated-list" id="stories" aria-label="Stories">
  <li>The lighthouse that moved</li>
  <li>A map of quiet places</li>
  <li>Why owls turn their heads</li>
</ul>
<p id="stories-shown">3 of 8 stories</p>
<button type="button" class="reply-button reply-button--quiet reply-loading-button" id="stories-more">
  <span class="reply-loading-button__label">Load more</span>
  <span class="reply-loading-button__status" aria-hidden="true"></span>
</button>
```

```js
import { announce, createAnimatedList, createLoadingButton } from '/small-replies/index.js';

const stories = document.querySelector('#stories');
const shown = document.querySelector('#stories-shown');
const more = document.querySelector('#stories-more');
const list = createAnimatedList(stories);
const total = 8; // from your server

// Your request. Throw if the response is not ok.
const fetchStories = async (from) => {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return ['The last typewriter shop', 'Bread without a clock', 'A year of small walks', 'The bridge nobody built', 'Letters to a tree'].slice(from - 3, from);
};

createLoadingButton(more, {
  resetAfter: 0, // the new stories show that it worked
  messages: { success: '', error: 'Couldn’t load more. Try again.' },
  action: async () => {
    const items = (await fetchStories(stories.children.length)).map((title) => {
      const item = document.createElement('li');
      item.textContent = title;
      return item;
    });
    list.update(() => stories.append(...items));
    const count = stories.children.length;
    shown.textContent = count < total ? `${count} of ${total} stories` : `That’s all ${total} stories`;
    announce(shown.textContent);
    // Continue at the first new story, where the button was.
    items[0].tabIndex = -1;
    items[0].focus({ preventScroll: true });
    more.hidden = count >= total;
  },
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { useState } from 'react';
import { announce } from 'small-replies';
import { LoadingButton, useAnimatedList } from 'small-replies/react';

const { ref, update } = useAnimatedList();
const [stories, setStories] = useState(firstPage); // [{ id, title }]

async function loadMore() {
  const next = await fetchStories(stories.length); // rejects when it fails
  const all = [...stories, ...next];
  update(() => setStories(all));
  announce(all.length < total ? `${all.length} of ${total} stories` : `That’s all ${total} stories`);
  // Continue at the first new story, where the button was.
  ref.current.children[stories.length]?.focus({ preventScroll: true });
}

<ul ref={ref} className="reply-animated-list" aria-label="Stories">
  {stories.map((story) => <li key={story.id} tabIndex={-1}>{story.title}</li>)}
</ul>
<p>{stories.length < total ? `${stories.length} of ${total} stories` : `That’s all ${total} stories`}</p>
{stories.length < total && (
  <LoadingButton action={loadMore} resetAfter={0} messages={{ success: '', error: 'Couldn’t load more. Try again.' }}>Load more</LoadingButton>
)}
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { announce, createAnimatedList, createLoadingButton } from 'small-replies';

const total = 8; // from your server
// Your request. Throw if the response is not ok.
const fetchStories = async (from) => Array.from({ length: Math.min(3, total - from) }, (_, i) => ({ id: from + i + 1, title: `Story ${from + i + 1}` }));

const stories = ref([{ id: 1, title: 'Story 1' }, { id: 2, title: 'Story 2' }, { id: 3, title: 'Story 3' }]);
const shown = computed(() => (stories.value.length < total ? `${stories.value.length} of ${total} stories` : `That’s all ${total} stories`));

const root = ref(null);
const more = ref(null);
let list;
let button;
onMounted(() => {
  list = createAnimatedList(root.value);
  button = createLoadingButton(more.value, {
    resetAfter: 0, // the new stories show that it worked
    messages: { success: '', error: 'Couldn’t load more. Try again.' },
    action: async () => {
      const from = stories.value.length;
      const next = await fetchStories(from);
      await list.update(() => {
        stories.value.push(...next);
        return nextTick();
      });
      announce(shown.value);
      // Continue at the first new story, where the button was.
      root.value.children[from]?.focus({ preventScroll: true });
    },
  });
});
onBeforeUnmount(() => {
  list.destroy();
  button.destroy();
});
</script>

<template>
  <ul ref="root" class="reply-animated-list" aria-label="Stories">
    <li v-for="story in stories" :key="story.id" tabindex="-1">{{ story.title }}</li>
  </ul>
  <p>{{ shown }}</p>
  <button v-show="stories.length < total" ref="more" type="button" class="reply-button reply-button--quiet reply-loading-button">
    <span class="reply-loading-button__label">Load more</span>
    <span class="reply-loading-button__status" aria-hidden="true"></span>
  </button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { flushSync } from 'svelte';
  import { announce, createAnimatedList, createLoadingButton } from 'small-replies';

  const total = 8; // from your server
  // Your request. Throw if the response is not ok.
  const fetchStories = async (from) => Array.from({ length: Math.min(3, total - from) }, (_, i) => ({ id: from + i + 1, title: `Story ${from + i + 1}` }));

  let stories = $state([{ id: 1, title: 'Story 1' }, { id: 2, title: 'Story 2' }, { id: 3, title: 'Story 3' }]);
  const shown = $derived(stories.length < total ? `${stories.length} of ${total} stories` : `That’s all ${total} stories`);

  let root;
  let list;
  function animatedList(el) {
    root = el;
    list = createAnimatedList(el);
    return list.destroy;
  }
  const loadMore = (el) => createLoadingButton(el, {
    resetAfter: 0, // the new stories show that it worked
    messages: { success: '', error: 'Couldn’t load more. Try again.' },
    action: async () => {
      const from = stories.length;
      const next = await fetchStories(from);
      // flushSync: the page has to change before the list measures it again.
      list.update(() => flushSync(() => { stories.push(...next); }));
      announce(shown);
      // Continue at the first new story, where the button was.
      root.children[from]?.focus({ preventScroll: true });
    },
  }).destroy;
</script>

<ul {@attach animatedList} class="reply-animated-list" aria-label="Stories">
  {#each stories as story (story.id)}
    <li tabindex="-1">{story.title}</li>
  {/each}
</ul>
<p>{shown}</p>
<button {@attach loadMore} hidden={stories.length >= total} type="button" class="reply-button reply-button--quiet reply-loading-button">
  <span class="reply-loading-button__label">Load more</span>
  <span class="reply-loading-button__status" aria-hidden="true"></span>
</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## How it works

This is a recipe, not a function of its own. It uses the options of the [loading button](../loading-button/README.md) and the [animated list](../animated-list/README.md).

- **Why a button:** loading by itself while people scroll keeps the footer out of reach, and nobody can stop it.
- **Where focus goes:** to the first new item, which is where the button was. Left on the button, a keyboard or screen reader user would have to go back past everything new.
- **The end:** the button goes away and the text says so. A button that stops working looks broken.
- **When it fails:** the message stays after the button, and pressing it again tries again. Nothing that was loaded is lost.
- **Coming back:** keep the number of items in the URL or in `history.state`, so the Back button returns to the same place.

## Accessibility

- The number shown, or that it was the last of them, is announced.
- Focus moves to the first new item without scrolling.
- The button says it is loading, and a second press does nothing.
- Reduced motion: new items fade in.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/animated-list/animated-list.css](../../interactions/animated-list/animated-list.css), [interactions/loading-button/loading-button.css](../../interactions/loading-button/loading-button.css)
- **JavaScript:** [interactions/loading-button/loading-button.js](../../interactions/loading-button/loading-button.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js), [interactions/animated-list/animated-list.js](../../interactions/animated-list/animated-list.js), [shared/flip.js](../../shared/flip.js)
- **React, as well:** [interactions/loading-button/LoadingButton.jsx](../../interactions/loading-button/LoadingButton.jsx), [react/useEnhancer.js](../../react/useEnhancer.js), [interactions/animated-list/useAnimatedList.jsx](../../interactions/animated-list/useAnimatedList.jsx)
- **Only for the React example:** [interactions/button/button.css](../../interactions/button/button.css)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
