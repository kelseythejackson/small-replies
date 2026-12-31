<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Content changes](../../README.md#content-changes)

# Animated list

Shows which item came or went, and where the others moved. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#animated-list-specimen).

**When to use:** Tasks, carts, and lists people edit. Skip it for hundreds of items at once.

**Trigger:** Item added, removed or reordered

| Motion | Duration | Easing |
| --- | --- | --- |
| Enter | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Leave | 150ms (`fast`) | `in` cubic-bezier(0.4, 0, 1, 1) |
| Move | 280ms (`slow`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/animated-list/animated-list.css">
<link rel="stylesheet" href="/small-replies/interactions/toast/toast.css">

<ul class="reply-animated-list" id="tasks" aria-label="Tasks">
  <li>Send the brief <button type="button" class="reply-toast__button" aria-label="Remove Send the brief">Remove</button></li>
  <li>Book the room <button type="button" class="reply-toast__button" aria-label="Remove Book the room">Remove</button></li>
</ul>
<button type="button" class="reply-button reply-button--quiet" id="add-task">Add task</button>
```

```js
import { createAnimatedList } from '/small-replies/interactions/animated-list/animated-list.js';

const tasks = document.querySelector('#tasks');
const list = createAnimatedList(tasks);

tasks.addEventListener('click', (event) => {
  if (event.target.closest('button')) list.remove(event.target.closest('li'), { message: 'Task removed' });
});
let added = 0;
document.querySelector('#add-task').addEventListener('click', () => {
  const item = document.createElement('li');
  const name = `New task ${++added}`;
  item.innerHTML = `${name} <button type="button" class="reply-toast__button" aria-label="Remove ${name}">Remove</button>`;
  list.update(() => tasks.prepend(item)); // any DOM change goes inside update()
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Button, useAnimatedList } from 'small-replies/react';

const { ref, update, remove } = useAnimatedList();

<ul ref={ref} className="reply-animated-list">
  {tasks.map((task) => (
    <li key={task.id}>
      {task.name}
      <Button quiet onClick={(event) => remove(
        event.currentTarget.closest('li'),
        () => setTasks((all) => all.filter((t) => t.id !== task.id)),
      )}>Remove</Button>
    </li>
  ))}
</ul>
<Button onClick={() => update(() => setTasks((all) => [newTask(), ...all]))}>Add task</Button>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { createAnimatedList } from 'small-replies';

const tasks = ref([{ id: 1, name: 'Send the brief' }, { id: 2, name: 'Book the room' }]);
const root = ref(null);
let list;
onMounted(() => { list = createAnimatedList(root.value); });
onBeforeUnmount(() => list.destroy());

// Vue changes the page a moment later, so return nextTick() to wait for it.
let id = 2;
const add = () => list.update(() => {
  id += 1;
  tasks.value.unshift({ id, name: `New task ${id - 2}` });
  return nextTick();
});
const remove = (event, task) => list.remove(event.currentTarget.closest('li'), {
  message: 'Task removed',
  mutate: () => {
    tasks.value = tasks.value.filter((other) => other.id !== task.id);
    return nextTick();
  },
});
</script>

<template>
  <ul ref="root" class="reply-animated-list" aria-label="Tasks">
    <li v-for="task in tasks" :key="task.id">
      {{ task.name }}
      <button type="button" class="reply-button reply-button--quiet" :aria-label="`Remove ${task.name}`" @click="remove($event, task)">Remove</button>
    </li>
  </ul>
  <button type="button" class="reply-button reply-button--quiet" @click="add">Add task</button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { flushSync } from 'svelte';
  import { createAnimatedList } from 'small-replies';

  let tasks = $state([{ id: 1, name: 'Send the brief' }, { id: 2, name: 'Book the room' }]);
  let list;
  function animatedList(el) {
    list = createAnimatedList(el);
    return list.destroy;
  }

  // flushSync: the page has to change before update() measures it again.
  let id = 2;
  const add = () => list.update(() => flushSync(() => {
    id += 1;
    tasks.unshift({ id, name: `New task ${id - 2}` });
  }));
  const remove = (event, task) => list.remove(event.currentTarget.closest('li'), {
    message: 'Task removed',
    mutate: () => flushSync(() => { tasks = tasks.filter((other) => other.id !== task.id); }),
  });
</script>

<ul {@attach animatedList} class="reply-animated-list" aria-label="Tasks">
  {#each tasks as task (task.id)}
    <li>
      {task.name}
      <button type="button" class="reply-button reply-button--quiet" aria-label="Remove {task.name}" onclick={(event) => remove(event, task)}>Remove</button>
    </li>
  {/each}
</ul>
<button type="button" class="reply-button reply-button--quiet" onclick={add}>Add task</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### HTML, Vue and Svelte

Methods that `createAnimatedList(element)` returns:

| Method | What it does |
| --- | --- |
| `update(change)` | Runs `change`, which edits the list, and animates the difference. If `change` returns a promise, it waits for that first. |
| `remove(item, { mutate, message })` | Fades an item out while the gap closes, then removes it. `mutate` replaces the default removal. `message` is announced: "Item removed" by default. |
| `destroy()` | Removes the listeners and anything it added. |

### React

`useAnimatedList()` takes no options and returns `{ ref, update, remove }`. Here `remove(item, setState, { message })` takes your state change second.

## Accessibility

- When a focused item goes, focus moves to its neighbor, or to the list if it was the last one.
- Removals are announced. Give each remove button a name that includes its item.
- Reduced motion: items fade and nothing slides.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/animated-list/animated-list.css](animated-list.css)
- **JavaScript:** [interactions/animated-list/animated-list.js](animated-list.js), [shared/a11y.js](../../shared/a11y.js), [shared/flip.js](../../shared/flip.js), [shared/motion.js](../../shared/motion.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/animated-list/useAnimatedList.jsx](useAnimatedList.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
- **Only for the React example:** [interactions/button/button.css](../../interactions/button/button.css), [interactions/button/Button.jsx](../../interactions/button/Button.jsx)

The HTML example also borrows styles from [button](../../interactions/button/button.css) and [toast](../../interactions/toast/toast.css). You only need them if you keep that markup.
