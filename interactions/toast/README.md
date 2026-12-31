<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Status](../../README.md#status)

# Toast

Reports the result of an action without interrupting. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#toast-specimen).

**When to use:** Outcomes that happen away from where people are looking. Put form errors next to the field instead.

**Trigger:** An action completes or fails

| Motion | Duration | Easing |
| --- | --- | --- |
| Enter | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Older ones make room | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Exit | 150ms (`fast`) | `in` cubic-bezier(0.4, 0, 1, 1) |
| New text in an updated toast | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Time on screen | 5000ms | – |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/toast/toast.css">

<button type="button" class="reply-button reply-button--quiet" id="toast-success">Success</button>
<button type="button" class="reply-button reply-button--quiet" id="toast-error">Error</button>
<button type="button" class="reply-button reply-button--quiet" id="toast-undo">With undo</button>
<button type="button" class="reply-button reply-button--quiet" id="toast-task">Follow a task</button>
```

```js
import { createToaster } from '/small-replies/interactions/toast/toast.js';

const toast = createToaster(); // one per app

document.querySelector('#toast-success').addEventListener('click', () => {
  toast.success('Invitation sent');
});
document.querySelector('#toast-error').addEventListener('click', () => {
  toast.error('Couldn’t send the invitation. Check your connection and try again.');
});
document.querySelector('#toast-undo').addEventListener('click', () => {
  toast.show({
    message: 'Project archived',
    action: { label: 'Undo', onClick: () => toast.success('Project restored') },
  });
});
document.querySelector('#toast-task').addEventListener('click', () => {
  const report = new Promise((resolve) => setTimeout(() => resolve(12), 2000)); // your request
  toast.promise(report, {
    loading: 'Exporting report',
    success: (pages) => `Report ready, ${pages} pages`,
    error: 'Couldn’t export the report. Try again.',
  });
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { ToastProvider, useToast } from 'small-replies/react';

// Once, near the root of the app:
<ToastProvider><App /></ToastProvider>

// Anywhere inside it:
const toast = useToast();
toast.success('Invitation sent');

// One toast from start to finish:
toast.promise(exportReport(), {
  loading: 'Exporting report',
  success: 'Report ready',
  error: 'Couldn’t export the report. Try again.',
});
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted } from 'vue';
import { createToaster } from 'small-replies';

// One per app: do this in your root component, and share it with provide().
let toast;
onMounted(() => { toast = createToaster(); });
onBeforeUnmount(() => toast.destroy());

const invite = () => toast.success('Invitation sent');
const fail = () => toast.error('Couldn’t send the invitation. Check your connection and try again.');
const archive = () => toast.show({
  message: 'Project archived',
  action: { label: 'Undo', onClick: () => toast.success('Project restored') },
});
</script>

<template>
  <button type="button" class="reply-button reply-button--quiet" @click="invite">Success</button>
  <button type="button" class="reply-button reply-button--quiet" @click="fail">Error</button>
  <button type="button" class="reply-button reply-button--quiet" @click="archive">With undo</button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { onMount } from 'svelte';
  import { createToaster } from 'small-replies';

  // One per app: do this in your root component, and share it with setContext().
  let toast;
  onMount(() => {
    toast = createToaster();
    return toast.destroy;
  });

  const invite = () => toast.success('Invitation sent');
  const fail = () => toast.error('Couldn’t send the invitation. Check your connection and try again.');
  const archive = () => toast.show({
    message: 'Project archived',
    action: { label: 'Undo', onClick: () => toast.success('Project restored') },
  });
</script>

<button type="button" class="reply-button reply-button--quiet" onclick={invite}>Success</button>
<button type="button" class="reply-button reply-button--quiet" onclick={fail}>Error</button>
<button type="button" class="reply-button reply-button--quiet" onclick={archive}>With undo</button>
```

## Options

### All frameworks

Options of `createToaster(options)`. In React, they are props of `<ToastProvider>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `max` | `number` | `4` | How many toasts show at once. To make room, the oldest timed toast leaves. If all are errors, have an action or are being read, the new one waits. |
| `messages` | `{ label, dismiss }` | `"Notifications", "Dismiss notification"` | Names the region and the close button for screen readers. |

Methods that `createToaster(options)` returns. In React, `useToast()` returns the same ones.

| Method | What it does |
| --- | --- |
| `show({ message, type, duration, action, onEnd })` | Shows a toast and returns `{ dismiss, update }`. `type` is `info`, `success`, `error` or `loading`. `duration` is in ms: 5000 by default, or 0 (stays until dismissed) for errors, loading and toasts with an action. `action` is `{ label, onClick }`. `onEnd({ actionUsed })` runs once, however the toast ends, also when the page closes: see [undo](../undo/README.md). |
| `success(message, options)` | Shortcut for `show` with `type: 'success'`. |
| `error(message, options)` | Shortcut for `show` with `type: 'error'`. |
| `promise(work, { loading, success, error, onError })` | Follows one task in one toast. `success` and `error` are texts, or functions that get the result or the error. If people close it early, a success stays away, but a failure still shows. `onError` is for your own logging. Returns `{ dismiss, update }`. |

`update({ message, type, duration, action })` changes only what you pass, and the time starts again. Set `action: undefined` to take the button away. Once a toast is gone, `update()` does nothing.

### HTML, Vue and Svelte

`createToaster(options)` also takes:

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `container` | `HTMLElement` | `document.body` | Where the stack is added. |

`createToaster(options)` also returns:

| Method | What it does |
| --- | --- |
| `destroy()` | Removes the stack and every toast in it. |

### React

Put one `<ToastProvider>` near the root of the app. Any component inside it can call `useToast()`.

## Accessibility

- Success is announced politely, errors immediately. Focus never moves to a toast.
- Errors and toasts with an action stay until dismissed. The rest pause while hovered or focused.
- While a modal `<dialog>` is open the stack moves inside it, so it stays visible and reachable.
- An updated toast is announced again, keeps its place, and keeps focus.
- Escape dismisses the focused toast, and focus goes to the next toast or back where it was.
- Reduced motion: fades only.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/toast/toast.css](toast.css)
- **JavaScript:** [interactions/toast/toast.js](toast.js), [shared/a11y.js](../../shared/a11y.js), [shared/flip.js](../../shared/flip.js), [shared/motion.js](../../shared/motion.js), [shared/messages.js](../../shared/messages.js)
- **React, as well:** [interactions/toast/Toast.jsx](Toast.jsx)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
