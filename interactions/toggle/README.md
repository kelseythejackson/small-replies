<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Inputs](../../README.md#inputs)

# Toggle

Shows a setting is on or off, and that it changed right away. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#toggle-specimen).

**When to use:** Settings that apply at once. If there is a Save button, use a checkbox.

**Trigger:** Click, Space

| Motion | Duration | Easing |
| --- | --- | --- |
| Thumb | 220ms (`base`) | `spring` cubic-bezier(0.34, 1.56, 0.64, 1) |
| Track color | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Press stretch | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/toggle/toggle.css">

<label class="reply-toggle-row">
  Email notifications
  <input type="checkbox" role="switch" class="reply-toggle" id="email-toggle" checked>
</label>
<label class="reply-toggle-row">
  Weekly digest (fails to save)
  <input type="checkbox" role="switch" class="reply-toggle" id="digest-toggle">
</label>
```

```js
import { createToggle } from '/small-replies/interactions/toggle/toggle.js';

// Works with CSS alone. The script adds saving, with rollback on failure.
createToggle(document.querySelector('#email-toggle'), {
  onChange: (checked) => new Promise((resolve) => setTimeout(resolve, 600)),
});
createToggle(document.querySelector('#digest-toggle'), {
  onChange: () => new Promise((_, reject) => setTimeout(() => reject(new Error('Demo failure')), 900)),
  onError: () => {},
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Toggle } from 'small-replies/react';

<Toggle defaultChecked onChange={(checked) => saveSetting({ email: checked })}>
  Email notifications
</Toggle>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createToggle } from 'small-replies';

// Switches at once, and goes back with a message if this rejects.
const saveSetting = (checked) => new Promise((resolve) => setTimeout(resolve, 600));

const input = ref(null);
let toggle;
onMounted(() => {
  toggle = createToggle(input.value, { onChange: saveSetting });
});
onBeforeUnmount(() => toggle.destroy());
</script>

<template>
  <label class="reply-toggle-row">
    Email notifications
    <input ref="input" type="checkbox" role="switch" class="reply-toggle" checked>
  </label>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createToggle } from 'small-replies';

  // Switches at once, and goes back with a message if this rejects.
  const saveSetting = (checked) => new Promise((resolve) => setTimeout(resolve, 600));
</script>

<label class="reply-toggle-row">
  Email notifications
  <input {@attach (el) => createToggle(el, { onChange: saveSetting }).destroy} type="checkbox" role="switch" class="reply-toggle" checked>
</label>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createToggle(element, options)`. In React, they are props of `<Toggle>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `onChange` | `(checked) => Promise or void` | – | Saves the change. If it rejects, the switch goes back. |
| `onError` | `(error) => void` | logs to the console | Runs when the promise rejects, for your own logging. |
| `messages` | `{ error }` | `"Couldn’t save that, so the setting is back to how it was."` | Shown and announced when saving fails. |

### HTML, Vue and Svelte

Methods that `createToggle(element, options)` returns:

| Method | What it does |
| --- | --- |
| `set(checked)` | Shows a change from elsewhere, such as newer data. It counts as saved and does not call `onChange`. |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `defaultChecked` | `boolean` | `false` | Whether it starts on. To start over with other data, change its `key`. |

## Accessibility

- A native checkbox with `role="switch"`: it works in forms, with labels and without JavaScript.
- State shows in the thumb position, not just color, and is adapted for Windows high contrast.
- A failed save shows a message under the row and announces it. The message stays until the next change; set it with `messages.error`.
- Reduced motion: the thumb jumps and the color fades.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/toggle/toggle.css](toggle.css)
- **JavaScript:** [interactions/toggle/toggle.js](toggle.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/toggle/Toggle.jsx](Toggle.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
