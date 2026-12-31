<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Actions](../../README.md#actions)

# Copy button

Confirms that something invisible, the clipboard, has changed. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#copy-button-specimen).

**When to use:** Code, links, keys and IDs.

**Trigger:** Click

| Motion | Duration | Easing |
| --- | --- | --- |
| Label swap | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Icon pop | 220ms (`base`) | `spring` cubic-bezier(0.34, 1.56, 0.64, 1) |
| Resets after | 2000ms | – |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/copy-button/copy-button.css">

<button type="button" class="reply-button reply-button--quiet reply-copy-button" id="copy-link"
  data-reply="copy-button" data-reply-copy="https://example.com/invite/8f3k">
  <span class="reply-copy-button__icon" aria-hidden="true"></span>
  <span class="reply-copy-button__labels">
    <span class="reply-copy-button__idle">Copy link</span>
    <span class="reply-copy-button__done">Copied</span>
  </span>
</button>
```

```js
import { createCopyButton } from '/small-replies/interactions/copy-button/copy-button.js';

createCopyButton(document.querySelector('#copy-link'));
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="copy-button"` element.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { CopyButton } from 'small-replies/react';

<CopyButton text={inviteUrl} label="Copy link" />
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createCopyButton } from 'small-replies';

const inviteUrl = 'https://example.com/invite/8f3k';
const button = ref(null);
let copy;
onMounted(() => {
  copy = createCopyButton(button.value, { text: inviteUrl });
});
onBeforeUnmount(() => copy.destroy());
</script>

<template>
  <button ref="button" type="button" class="reply-button reply-button--quiet reply-copy-button">
    <span class="reply-copy-button__icon" aria-hidden="true"></span>
    <span class="reply-copy-button__labels">
      <span class="reply-copy-button__idle">Copy link</span>
      <span class="reply-copy-button__done">Copied</span>
    </span>
  </button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createCopyButton } from 'small-replies';

  const inviteUrl = 'https://example.com/invite/8f3k';
</script>

<button {@attach (el) => createCopyButton(el, { text: inviteUrl }).destroy} type="button" class="reply-button reply-button--quiet reply-copy-button">
  <span class="reply-copy-button__icon" aria-hidden="true"></span>
  <span class="reply-copy-button__labels">
    <span class="reply-copy-button__idle">Copy link</span>
    <span class="reply-copy-button__done">Copied</span>
  </span>
</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createCopyButton(element, options)`. In React, they are props of `<CopyButton>`.

| Option | Type | Default | What it does | HTML attribute |
| --- | --- | --- | --- | --- |
| `text` | `string` | – | The text to copy. | `data-reply-copy` |
| `resetAfter` | `number` | `2000` | How long "Copied" stays, in ms. | – |
| `messages` | `{ copied, error }` | `"Copied to clipboard", "Couldn’t copy that. Try again, or copy it by hand."` | `copied` is announced. `error` is shown and announced when the browser blocks copying. | – |

To copy the text of another element, leave out `text` and set `data-reply-copy-from` to its selector. It is read at the moment of the click.

### HTML, Vue and Svelte

Methods that `createCopyButton(element, options)` returns:

| Method | What it does |
| --- | --- |
| `copy()` | Copies, as a click does. |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | `"Copy"` | The button text. |
| `copiedLabel` | `string` | `"Copied"` | The button text after copying. |

## Accessibility

- Announces "Copied to clipboard". If the browser blocks it, a message beside the button says what to do and stays until the next try. If the text is not on the page, set your own `messages.error`.
- The label changes as well as the icon, so color is not the only signal.
- Reduced motion: the labels cross-fade in place.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/button/button.css](../../interactions/button/button.css), [interactions/copy-button/copy-button.css](copy-button.css)
- **JavaScript:** [interactions/copy-button/copy-button.js](copy-button.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/copy-button/CopyButton.jsx](CopyButton.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
