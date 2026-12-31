<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Reveal](../../README.md#reveal)

# Dialog

Asks for one answer before anything else can happen. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#dialog-specimen).

**When to use:** Actions that cannot be undone, and short tasks that need full attention. When it can be undone, skip the question and offer undo instead.

**Trigger:** Click on the button that opens it

| Motion | Duration | Easing |
| --- | --- | --- |
| Enter | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Exit | 150ms (`fast`) | `in` cubic-bezier(0.4, 0, 1, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/dialog/dialog.css">

<button type="button" class="reply-button reply-button--quiet" id="delete-project">Delete project</button>

<dialog class="reply-dialog" id="confirm-delete">
  <form method="dialog">
    <h3 class="reply-dialog__title">Delete this project?</h3>
    <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
    <div class="reply-dialog__actions">
      <button type="submit" class="reply-button reply-button--quiet">Keep it</button>
      <button type="submit" class="reply-button reply-button--danger" value="delete">Delete project</button>
    </div>
  </form>
</dialog>
```

```js
import { createDialog } from '/small-replies/interactions/dialog/dialog.js';

const dialog = createDialog(document.querySelector('#confirm-delete'), {
  onClose: (value) => { if (value === 'delete') console.log('Project deleted'); },
});
document.querySelector('#delete-project').addEventListener('click', () => dialog.open());
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { useState } from 'react';
import { Button, Dialog } from 'small-replies/react';

const [asking, setAsking] = useState(false);

<Button quiet onClick={() => setAsking(true)}>Delete project</Button>
<Dialog
  open={asking}
  title="Delete this project?"
  onClose={(value) => {
    setAsking(false);
    if (value === 'delete') deleteProject();
  }}
>
  <form method="dialog">
    <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
    <div className="reply-dialog__actions">
      <Button type="submit" quiet>Keep it</Button>
      <Button type="submit" danger value="delete">Delete project</Button>
    </div>
  </form>
</Dialog>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createDialog } from 'small-replies';

const deleteProject = () => console.log('Project deleted');

const root = ref(null);
let dialog;
onMounted(() => {
  dialog = createDialog(root.value, {
    onClose: (value) => { if (value === 'delete') deleteProject(); },
  });
});
onBeforeUnmount(() => dialog.destroy());
const ask = () => dialog.open();
</script>

<template>
  <button type="button" class="reply-button reply-button--quiet" @click="ask">Delete project</button>

  <dialog ref="root" class="reply-dialog">
    <form method="dialog">
      <h3 class="reply-dialog__title">Delete this project?</h3>
      <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
      <div class="reply-dialog__actions">
        <button type="submit" class="reply-button reply-button--quiet">Keep it</button>
        <button type="submit" class="reply-button reply-button--danger" value="delete">Delete project</button>
      </div>
    </form>
  </dialog>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createDialog } from 'small-replies';

  const deleteProject = () => console.log('Project deleted');

  let dialog;
  function confirmDelete(el) {
    dialog = createDialog(el, {
      onClose: (value) => { if (value === 'delete') deleteProject(); },
    });
    return dialog.destroy;
  }
</script>

<button type="button" class="reply-button reply-button--quiet" onclick={() => dialog.open()}>Delete project</button>

<dialog {@attach confirmDelete} class="reply-dialog">
  <form method="dialog">
    <h3 class="reply-dialog__title">Delete this project?</h3>
    <p>Its 24 files go with it, for everyone. You can’t get them back.</p>
    <div class="reply-dialog__actions">
      <button type="submit" class="reply-button reply-button--quiet">Keep it</button>
      <button type="submit" class="reply-button reply-button--danger" value="delete">Delete project</button>
    </div>
  </form>
</dialog>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createDialog(element, options)`. In React, they are props of `<Dialog>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `onClose` | `(value) => void` | – | Runs once, when the dialog is gone. `value` is the `value` of the button that closed it, or `''` when it was dismissed. |
| `closeOnBackdrop` | `boolean` | `true`, or `false` with fields | Whether a press outside the dialog closes it. By default, a dialog with something to fill in or choose stays open, so a stray press does not lose it. |

### HTML, Vue and Svelte

Methods that `createDialog(element, options)` returns:

| Method | What it does |
| --- | --- |
| `open()` | Opens it as a modal. On its way out, it turns around. |
| `close(value)` | Closes it with motion. The promise it returns resolves when the dialog is gone and focus is back. |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `open` | `boolean` | `false` | Whether it shows. Your app owns this, so set it to `false` in `onClose`. |
| `title` | `ReactNode` | – | The heading, which also names the dialog. Without it, pass `aria-label`. |

## Accessibility

- Uses `<dialog>` and `showModal()`: focus stays inside, the page behind is inert, and focus returns to where it was.
- `.reply-dialog__title` names the dialog, unless it has its own `aria-label` or `aria-labelledby`.
- Focus starts on the first button or field, so put the safe choice first. In HTML, `autofocus` picks another.
- Escape always closes it. A press only counts as outside when it starts and ends there.
- Toasts move inside while it is open. Escape on a toast dismisses only the toast.
- Reduced motion: fades only.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/button/button.css](../../interactions/button/button.css), [interactions/dialog/dialog.css](dialog.css)
- **JavaScript:** [interactions/dialog/dialog.js](dialog.js), [shared/a11y.js](../../shared/a11y.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/dialog/Dialog.jsx](Dialog.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
- **Only for the React example:** [interactions/button/Button.jsx](../../interactions/button/Button.jsx)
