<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Content changes](../../README.md#content-changes)

# Reorderable list

Shows what you hold, and opens a gap where it will land. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#reorderable-list-specimen).

**When to use:** Priorities, playlists and steps where order matters. For a list that never needs a custom order, offer sorting instead.

**Trigger:** Drag the handle, or press a move button

| Motion | Duration | Easing |
| --- | --- | --- |
| Others make room | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Settle | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/reorderable-list/reorderable-list.css">

<ol class="reply-reorderable-list" id="chores" aria-label="Chores" data-reply="reorderable-list">
  <li>
    <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
    <span class="reply-reorderable-list__label">Water the plants</span>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="up" aria-label="Move Water the plants up"></button>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="down" aria-label="Move Water the plants down"></button>
  </li>
  <li>
    <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
    <span class="reply-reorderable-list__label">Feed the cat</span>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="up" aria-label="Move Feed the cat up"></button>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="down" aria-label="Move Feed the cat down"></button>
  </li>
  <li>
    <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
    <span class="reply-reorderable-list__label">Take out the trash</span>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="up" aria-label="Move Take out the trash up"></button>
    <button type="button" class="reply-reorderable-list__move" data-reply-move="down" aria-label="Move Take out the trash down"></button>
  </li>
</ol>
```

```js
import { createReorderableList } from '/small-replies/interactions/reorderable-list/reorderable-list.js';

createReorderableList(document.querySelector('#chores'), {
  onMove: (from, to) => console.log('Moved from', from, 'to', to), // save the new order here
});
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="reorderable-list"` element. It cannot pass `onMove` or `mutate`, so keep the script when you need those.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { useState } from 'react';
import { useReorderableList } from 'small-replies/react';

const [chores, setChores] = useState(initialChores); // [{ id, name }]
const { ref } = useReorderableList((from, to) => setChores((all) => {
  const next = [...all];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}));

<ol ref={ref} className="reply-reorderable-list" aria-label="Chores">
  {chores.map(({ id, name }) => (
    <li key={id}>
      <span className="reply-reorderable-list__handle" aria-hidden="true" />
      <span className="reply-reorderable-list__label">{name}</span>
      <button type="button" className="reply-reorderable-list__move" data-reply-move="up" aria-label={`Move ${name} up`} />
      <button type="button" className="reply-reorderable-list__move" data-reply-move="down" aria-label={`Move ${name} down`} />
    </li>
  ))}
</ol>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { createReorderableList } from 'small-replies';

const chores = ref([{ id: 1, name: 'Water the plants' }, { id: 2, name: 'Feed the cat' }, { id: 3, name: 'Take out the trash' }]);
const root = ref(null);
let list;
onMounted(() => {
  list = createReorderableList(root.value, {
    // Vue changes the page a moment later, so return nextTick() to wait for it.
    mutate: (from, to) => {
      chores.value.splice(to, 0, ...chores.value.splice(from, 1));
      return nextTick();
    },
  });
});
onBeforeUnmount(() => list.destroy());
</script>

<template>
  <ol ref="root" class="reply-reorderable-list" aria-label="Chores">
    <li v-for="{ id, name } in chores" :key="id">
      <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
      <span class="reply-reorderable-list__label">{{ name }}</span>
      <button type="button" class="reply-reorderable-list__move" data-reply-move="up" :aria-label="`Move ${name} up`"></button>
      <button type="button" class="reply-reorderable-list__move" data-reply-move="down" :aria-label="`Move ${name} down`"></button>
    </li>
  </ol>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { flushSync } from 'svelte';
  import { createReorderableList } from 'small-replies';

  let chores = $state([{ id: 1, name: 'Water the plants' }, { id: 2, name: 'Feed the cat' }, { id: 3, name: 'Take out the trash' }]);
  const reorderable = (el) => createReorderableList(el, {
    // flushSync: the page has to change before the list measures it again.
    mutate: (from, to) => flushSync(() => { chores.splice(to, 0, ...chores.splice(from, 1)); }),
  }).destroy;
</script>

<ol {@attach reorderable} class="reply-reorderable-list" aria-label="Chores">
  {#each chores as { id, name } (id)}
    <li>
      <span class="reply-reorderable-list__handle" aria-hidden="true"></span>
      <span class="reply-reorderable-list__label">{name}</span>
      <button type="button" class="reply-reorderable-list__move" data-reply-move="up" aria-label="Move {name} up"></button>
      <button type="button" class="reply-reorderable-list__move" data-reply-move="down" aria-label="Move {name} down"></button>
    </li>
  {/each}
</ol>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createReorderableList(element, options)`. In React, pass them to `useReorderableList(onMove, { messages })`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `onMove` | `(from, to) => void` | – | Runs after a move. Positions count from 0. |
| `messages` | `{ moved }` | `"Moved to 2 of 3"` | `moved(position, total)` returns what is announced. |

Keep the move buttons. Some people cannot drag, and [WCAG 2.5.7](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) asks for a way without it. The list has to be vertical, with one item per line.

### HTML, Vue and Svelte

`createReorderableList(element, options)` also takes:

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `mutate` | `(from, to, item) => void or Promise` | moves the element | Changes the order on the page. Vue and Svelte need it. Return a promise if that takes a moment. |

Methods that `createReorderableList(element, options)` returns:

| Method | What it does |
| --- | --- |
| `move(from, to)` | Moves an item from code. To go back when saving fails, call `move(to, from)`. |
| `destroy()` | Removes the listeners and anything it added. |

### React

`useReorderableList(onMove, { messages })` returns `{ ref, move }`. `onMove` has to change the order in your state, so there is no `mutate`. The items need stable keys.

## Accessibility

- Two named buttons per item do the same as dragging, with a mouse, a finger or a keyboard.
- The new position is announced, and the button keeps focus.
- At the top and bottom, the button that would do nothing is `aria-disabled`, so it keeps focus too.
- Escape puts the item back. Near the edge of the screen, dragging scrolls.
- Only the handle reacts to a drag, so touch still scrolls the list.
- Reduced motion: the item still follows the pointer, and the others move at once.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/reorderable-list/reorderable-list.css](reorderable-list.css)
- **JavaScript:** [interactions/reorderable-list/reorderable-list.js](reorderable-list.js), [shared/a11y.js](../../shared/a11y.js), [shared/flip.js](../../shared/flip.js), [shared/motion.js](../../shared/motion.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/reorderable-list/useReorderableList.jsx](useReorderableList.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
