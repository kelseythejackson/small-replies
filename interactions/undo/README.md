<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Content changes](../../README.md#content-changes)

# Undo

Removes at once, and leaves time to change your mind. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#undo-specimen).

**When to use:** Deleting or archiving something you can still bring back. If a mistake would be serious, ask first with a dialog.

**Trigger:** Item removed

| Motion | Duration | Easing |
| --- | --- | --- |
| Leave | 150ms (`fast`) | `in` cubic-bezier(0.4, 0, 1, 1) |
| Come back | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Time to undo | 10000ms | – |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/animated-list/animated-list.css">
<link rel="stylesheet" href="/small-replies/interactions/toast/toast.css">

<ul class="reply-animated-list" id="files" aria-label="Files">
  <li data-name="Budget">Budget <button type="button" class="reply-toast__button" aria-label="Delete Budget">Delete</button></li>
  <li data-name="Contract">Contract (locked) <button type="button" class="reply-toast__button" aria-label="Delete Contract">Delete</button></li>
  <li data-name="Floor plan">Floor plan <button type="button" class="reply-toast__button" aria-label="Delete Floor plan">Delete</button></li>
</ul>
```

```js
import { announce, createAnimatedList, createToaster } from '/small-replies/index.js';

const files = document.querySelector('#files');
const list = createAnimatedList(files);
const toast = createToaster(); // one per app
const order = [...files.children];

// Your request. Use fetch(url, { method: 'DELETE', keepalive: true }), so it still
// arrives when the page closes, and throw if the response is not ok.
const deleteFile = async (name) => {
  if (name === 'Contract') throw new Error('Locked');
};

files.addEventListener('click', (event) => {
  const row = event.target.closest('button')?.closest('li');
  if (!row || row.inert) return;
  const { name } = row.dataset;
  const gone = list.remove(row, { message: '' }); // the toast speaks instead
  const restore = async () => {
    await gone;
    const next = order.slice(order.indexOf(row) + 1).find((other) => other.isConnected);
    list.update(() => files.insertBefore(row, next ?? null));
  };
  toast.show({
    message: `${name} deleted`,
    duration: 10000,
    action: { label: 'Undo', onClick: () => { restore(); announce(`${name} is back`); } },
    onEnd: async ({ actionUsed }) => {
      if (actionUsed) return;
      try {
        await deleteFile(name);
      } catch {
        restore();
        toast.error(`Couldn’t delete ${name}. It’s back in the list.`);
      }
    },
  });
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { useState } from 'react';
import { announce } from 'small-replies';
import { Button, useAnimatedList, useToast } from 'small-replies/react';

const toast = useToast(); // needs a <ToastProvider> near the root of the app
const { ref, update, remove } = useAnimatedList();
const [files, setFiles] = useState(initialFiles); // [{ id, name }]
// Deleted files stay in the state, so each one comes back to its own place.
const mark = (id, deleted) => setFiles((all) => all.map((file) => (file.id === id ? { ...file, deleted } : file)));

function removeFile(file, row) {
  const gone = remove(row, () => mark(file.id, true), { message: '' }); // the toast speaks instead
  const restore = async () => {
    await gone;
    update(() => mark(file.id, false));
  };
  toast.show({
    message: `${file.name} deleted`,
    duration: 10000,
    action: { label: 'Undo', onClick: () => { restore(); announce(`${file.name} is back`); } },
    onEnd: async ({ actionUsed }) => {
      if (actionUsed) return;
      try {
        await deleteFile(file.id); // your request, with keepalive: true
      } catch {
        restore();
        toast.error(`Couldn’t delete ${file.name}. It’s back in the list.`);
      }
    },
  });
}

<ul ref={ref} className="reply-animated-list" aria-label="Files">
  {files.filter((file) => !file.deleted).map((file) => (
    <li key={file.id}>
      {file.name}
      <Button quiet aria-label={`Delete ${file.name}`} onClick={(event) => removeFile(file, event.currentTarget.closest('li'))}>Delete</Button>
    </li>
  ))}
</ul>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import { announce, createAnimatedList, createToaster } from 'small-replies';

// Your request. Use fetch(url, { method: 'DELETE', keepalive: true }), and throw if the response is not ok.
const deleteFile = async (id) => console.log('Deleted', id);

const files = ref([{ id: 1, name: 'Budget' }, { id: 2, name: 'Contract' }, { id: 3, name: 'Floor plan' }]);
// Deleted files stay in the state, so each one comes back to its own place.
const shown = computed(() => files.value.filter((file) => !file.deleted));

const root = ref(null);
let list;
let toast; // one per app: do this in your root component, and share it with provide()
onMounted(() => {
  list = createAnimatedList(root.value);
  toast = createToaster();
});
onBeforeUnmount(() => {
  list.destroy();
  toast.destroy(); // saves what is still waiting
});

// Vue changes the page a moment later, so return nextTick() to wait for it.
const mark = (file, deleted) => {
  file.deleted = deleted;
  return nextTick();
};
function removeFile(event, file) {
  const gone = list.remove(event.currentTarget.closest('li'), { message: '', mutate: () => mark(file, true) });
  const restore = async () => {
    await gone;
    list.update(() => mark(file, false));
  };
  toast.show({
    message: `${file.name} deleted`,
    duration: 10000,
    action: { label: 'Undo', onClick: () => { restore(); announce(`${file.name} is back`); } },
    onEnd: async ({ actionUsed }) => {
      if (actionUsed) return;
      try {
        await deleteFile(file.id);
      } catch {
        restore();
        toast.error(`Couldn’t delete ${file.name}. It’s back in the list.`);
      }
    },
  });
}
</script>

<template>
  <ul ref="root" class="reply-animated-list" aria-label="Files">
    <li v-for="file in shown" :key="file.id">
      {{ file.name }}
      <button type="button" class="reply-toast__button" :aria-label="`Delete ${file.name}`" @click="removeFile($event, file)">Delete</button>
    </li>
  </ul>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { flushSync, onMount } from 'svelte';
  import { announce, createAnimatedList, createToaster } from 'small-replies';

  // Your request. Use fetch(url, { method: 'DELETE', keepalive: true }), and throw if the response is not ok.
  const deleteFile = async (id) => console.log('Deleted', id);

  let files = $state([{ id: 1, name: 'Budget' }, { id: 2, name: 'Contract' }, { id: 3, name: 'Floor plan' }]);
  // Deleted files stay in the state, so each one comes back to its own place.
  const shown = $derived(files.filter((file) => !file.deleted));

  let list;
  function animatedList(el) {
    list = createAnimatedList(el);
    return list.destroy;
  }
  let toast; // one per app: do this in your root component, and share it with setContext()
  onMount(() => {
    toast = createToaster();
    return toast.destroy; // saves what is still waiting
  });

  // flushSync: the page has to change before the list measures it again.
  const mark = (file, deleted) => flushSync(() => { file.deleted = deleted; });
  function removeFile(event, file) {
    const gone = list.remove(event.currentTarget.closest('li'), { message: '', mutate: () => mark(file, true) });
    const restore = async () => {
      await gone;
      list.update(() => mark(file, false));
    };
    toast.show({
      message: `${file.name} deleted`,
      duration: 10000,
      action: { label: 'Undo', onClick: () => { restore(); announce(`${file.name} is back`); } },
      onEnd: async ({ actionUsed }) => {
        if (actionUsed) return;
        try {
          await deleteFile(file.id);
        } catch {
          restore();
          toast.error(`Couldn’t delete ${file.name}. It’s back in the list.`);
        }
      },
    });
  }
</script>

<ul {@attach animatedList} class="reply-animated-list" aria-label="Files">
  {#each shown as file (file.id)}
    <li>
      {file.name}
      <button type="button" class="reply-toast__button" aria-label="Delete {file.name}" onclick={(event) => removeFile(event, file)}>Delete</button>
    </li>
  {/each}
</ul>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## How it works

This is a recipe, not a function of its own. It uses the options of the [toast](../toast/README.md) and the [animated list](../animated-list/README.md).

- **When it saves:** when the toast ends without Undo. That is after 10 seconds, when it is dismissed, or when a fifth toast needs its place.
- **When saving fails:** the item comes back to its place, and an error toast says so.
- **When the page closes:** the toast ends, so waiting removals are saved then. Browsers let a request outlive the page only with `keepalive: true`. If the browser is stopped before that, as phones do with apps in the background, nothing is deleted and the item is there next time.
- **Several at once:** each item has its own toast and its own Undo.
- **More time:** leave out `duration` and the toast stays until someone answers it. Nothing is saved until then.

## Accessibility

- Focus moves to the next item, not to the toast. The toast is announced.
- The 10 seconds pause while the toast is hovered or focused. Some people need longer, so also offer another way back, such as a list of recently deleted items.
- Coming back is announced.
- Reduced motion: fades only.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/animated-list/animated-list.css](../../interactions/animated-list/animated-list.css), [interactions/toast/toast.css](../../interactions/toast/toast.css)
- **JavaScript:** [interactions/toast/toast.js](../../interactions/toast/toast.js), [shared/a11y.js](../../shared/a11y.js), [shared/flip.js](../../shared/flip.js), [shared/motion.js](../../shared/motion.js), [shared/messages.js](../../shared/messages.js), [interactions/animated-list/animated-list.js](../../interactions/animated-list/animated-list.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/toast/Toast.jsx](../../interactions/toast/Toast.jsx), [interactions/animated-list/useAnimatedList.jsx](../../interactions/animated-list/useAnimatedList.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
- **Only for the React example:** [interactions/button/button.css](../../interactions/button/button.css), [interactions/button/Button.jsx](../../interactions/button/Button.jsx)
