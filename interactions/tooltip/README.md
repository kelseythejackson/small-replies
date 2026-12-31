<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Reveal](../../README.md#reveal)

# Tooltip

Adds a short explanation to a control. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#tooltip-specimen).

**When to use:** Extra help only. Touch users may never see it, so nothing essential goes here.

**Trigger:** Hover for 400ms, or keyboard focus at once

| Motion | Duration | Easing |
| --- | --- | --- |
| Enter | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Hover delay | 400ms | – |
| Exit | 0ms | – |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/tooltip/tooltip.css">

<button type="button" class="reply-button reply-button--quiet" id="export"
  data-reply="tooltip" data-reply-text="Downloads a CSV of the current view">
  Export
</button>
```

```js
import { createTooltip } from '/small-replies/interactions/tooltip/tooltip.js';

createTooltip(document.querySelector('#export'));
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="tooltip"` element.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Button, Tooltip } from 'small-replies/react';

<Tooltip text="Downloads a CSV of the current view">
  <Button quiet>Export</Button>
</Tooltip>
```

The child must be one element that accepts a `ref`, such as any button in this library. A `ref` of its own keeps working.

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createTooltip } from 'small-replies';

const hint = 'Downloads a CSV of the current view';
const button = ref(null);
let tooltip;
onMounted(() => {
  tooltip = createTooltip(button.value, { text: hint });
});
onBeforeUnmount(() => tooltip.destroy());
</script>

<template>
  <button ref="button" type="button" class="reply-button reply-button--quiet">Export</button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createTooltip } from 'small-replies';

  const hint = 'Downloads a CSV of the current view';
</script>

<button {@attach (el) => createTooltip(el, { text: hint }).destroy} type="button" class="reply-button reply-button--quiet">Export</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createTooltip(element, options)`. In React, they are props of `<Tooltip>`.

| Option | Type | Default | What it does | HTML attribute |
| --- | --- | --- | --- | --- |
| `text` | `string` | – | The explanation to show. | `data-reply-text` |
| `placement` | `"top" or "bottom"` | `"top"` | Preferred side. It flips when there is no room. | `data-reply-placement` |
| `delay` | `number` | `400` | How long to hover before it opens, in ms. It opens at once on keyboard focus, and right after another tooltip. | – |

### HTML, Vue and Svelte

Methods that `createTooltip(element, options)` returns:

| Method | What it does |
| --- | --- |
| `show()` | Opens it. |
| `hide()` | Closes it. |
| `destroy()` | Removes the listeners and anything it added. |

## Accessibility

- Linked with `aria-describedby`. The trigger still needs its own name, so give icon buttons an `aria-label`.
- Opens on keyboard focus, closes with Escape, and stays open while the pointer is on it (WCAG 1.4.13).
- Reduced motion: fades only.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/tooltip/tooltip.css](tooltip.css)
- **JavaScript:** [interactions/tooltip/tooltip.js](tooltip.js), [shared/a11y.js](../../shared/a11y.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/tooltip/Tooltip.jsx](Tooltip.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
- **Only for the React example:** [interactions/button/button.css](../../interactions/button/button.css), [interactions/button/Button.jsx](../../interactions/button/Button.jsx)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
