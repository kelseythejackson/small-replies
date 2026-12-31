<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Actions](../../README.md#actions)

# Menu

Grows out of its button, which shows what the actions belong to. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#menu-specimen).

**When to use:** Three or more actions on one thing. For site navigation, use a list of links.

**Trigger:** Click, Enter, Space, Up or Down arrow

| Motion | Duration | Easing |
| --- | --- | --- |
| Open | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Close | 100ms (`instant`) | `in` cubic-bezier(0.4, 0, 1, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/menu/menu.css">

<div class="reply-menu" id="file-menu">
  <button type="button" class="reply-button reply-button--quiet reply-menu__trigger">File actions</button>
  <div class="reply-menu__list">
    <button type="button" class="reply-menu__item" data-value="rename">Rename</button>
    <button type="button" class="reply-menu__item" data-value="duplicate">Duplicate</button>
    <button type="button" class="reply-menu__item" data-value="move">Move to folder</button>
  </div>
</div>
```

```js
import { createMenu } from '/small-replies/interactions/menu/menu.js';

createMenu(document.querySelector('#file-menu'), {
  onSelect: (value) => console.log('Chose', value),
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Menu } from 'small-replies/react';

<Menu
  label="File actions"
  items={[{ value: 'rename', label: 'Rename' }, { value: 'move', label: 'Move to folder' }]}
  onSelect={(value) => run(value)}
/>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createMenu } from 'small-replies';

const run = (value) => console.log('Chose', value);
const root = ref(null);
let menu;
onMounted(() => {
  menu = createMenu(root.value, { onSelect: run });
});
onBeforeUnmount(() => menu.destroy());
</script>

<template>
  <div ref="root" class="reply-menu">
    <button type="button" class="reply-button reply-button--quiet reply-menu__trigger">File actions</button>
    <div class="reply-menu__list">
      <button type="button" class="reply-menu__item" data-value="rename">Rename</button>
      <button type="button" class="reply-menu__item" data-value="duplicate">Duplicate</button>
      <button type="button" class="reply-menu__item" data-value="move">Move to folder</button>
    </div>
  </div>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createMenu } from 'small-replies';

  const run = (value) => console.log('Chose', value);
</script>

<div {@attach (el) => createMenu(el, { onSelect: run }).destroy} class="reply-menu">
  <button type="button" class="reply-button reply-button--quiet reply-menu__trigger">File actions</button>
  <div class="reply-menu__list">
    <button type="button" class="reply-menu__item" data-value="rename">Rename</button>
    <button type="button" class="reply-menu__item" data-value="duplicate">Duplicate</button>
    <button type="button" class="reply-menu__item" data-value="move">Move to folder</button>
  </div>
</div>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createMenu(element, options)`. In React, they are props of `<Menu>`.

| Option | Type | Default | What it does | HTML attribute |
| --- | --- | --- | --- | --- |
| `onSelect` | `(value, item) => void` | – | Runs when an item is chosen. `value` is its `data-value`, or its text. | – |
| `align` | `"start" or "end"` | `"start"` | Which edge of the button the list lines up with. Use `end` for a button at the end of a card or toolbar. | `data-reply-align` |

### HTML, Vue and Svelte

Methods that `createMenu(element, options)` returns:

| Method | What it does |
| --- | --- |
| `open(index)` | Opens the menu and focuses an item, the first by default. |
| `close({ returnFocus })` | Closes it. Focus goes back to the button unless `returnFocus` is `false`. |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | required | The button text. |
| `items` | `{ value, label, disabled }[]` | required | The actions, in order. |

## Accessibility

- Follows the ARIA menu button pattern; JavaScript adds the roles.
- Arrow keys, Home, End and typing a letter move between items. Escape closes and returns focus to the button.
- Stays on screen: it opens upward, or lines up with the other edge of its button, when there is no room. A long list scrolls. Nothing around it can clip it.
- Reduced motion: fades without scaling.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/button/button.css](../../interactions/button/button.css), [interactions/menu/menu.css](menu.css)
- **JavaScript:** [interactions/menu/menu.js](menu.js), [shared/a11y.js](../../shared/a11y.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/menu/Menu.jsx](Menu.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
