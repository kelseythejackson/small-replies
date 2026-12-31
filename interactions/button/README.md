<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Actions](../../README.md#actions)

# Button

Confirms a button is clickable and that the press registered. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#button-specimen).

**When to use:** Every button.

**Trigger:** Hover, pointer down, Space

| Motion | Duration | Easing |
| --- | --- | --- |
| Press | 100ms (`instant`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Release | 220ms (`base`) | `spring` cubic-bezier(0.34, 1.56, 0.64, 1) |
| Hover color | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">

<button type="button" class="reply-button">Save changes</button>
<button type="button" class="reply-button reply-button--quiet">Cancel</button>
<button type="button" class="reply-button reply-button--danger">Delete</button>
```

No JavaScript needed.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Button } from 'small-replies/react';

<Button onClick={save}>Save changes</Button>
<Button quiet onClick={cancel}>Cancel</Button>
<Button danger onClick={remove}>Delete</Button>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app

const save = () => console.log('Saved');
const cancel = () => console.log('Canceled');
const remove = () => console.log('Deleted');
</script>

<template>
  <button type="button" class="reply-button" @click="save">Save changes</button>
  <button type="button" class="reply-button reply-button--quiet" @click="cancel">Cancel</button>
  <button type="button" class="reply-button reply-button--danger" @click="remove">Delete</button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app

  const save = () => console.log('Saved');
  const cancel = () => console.log('Canceled');
  const remove = () => console.log('Deleted');
</script>

<button type="button" class="reply-button" onclick={save}>Save changes</button>
<button type="button" class="reply-button reply-button--quiet" onclick={cancel}>Cancel</button>
<button type="button" class="reply-button reply-button--danger" onclick={remove}>Delete</button>
```

## Options

### HTML, Vue and Svelte

No options to pass. Add `reply-button--quiet` or `reply-button--danger` to the class, or both.

### React

Props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `quiet` | `boolean` | `false` | The outlined style, for secondary actions. |
| `danger` | `boolean` | `false` | Red, for actions that delete something or cannot be undone. Works with `quiet` too. |

## Accessibility

- Native `<button>`, so Enter and Space already work.
- Danger is a color, so let the label say what happens: "Delete project", not "Yes".
- 44px minimum height for touch.
- Hover styles apply only to devices that hover, so they never stick after a tap.
- Reduced motion: no scaling; the color change stays.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/button/button.css](button.css)
- **React, as well:** [interactions/button/Button.jsx](Button.jsx)
