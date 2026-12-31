<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Inputs](../../README.md#inputs)

# Segmented control

One highlight slides to the choice, so it reads as one setting. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#segmented-control-specimen).

**When to use:** Two to five short options that apply at once, such as a view or a period. If each option shows its own panel, use tabs.

**Trigger:** Click, arrow keys

| Motion | Duration | Easing |
| --- | --- | --- |
| Highlight slide | 220ms (`base`) | `in-out` cubic-bezier(0.65, 0, 0.35, 1) |
| Label color | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/segmented-control/segmented-control.css">

<fieldset class="reply-segmented-control" id="view" data-reply="segmented-control">
  <legend class="reply-label">View</legend>
  <div class="reply-segmented-control__list">
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="day"><span>Day</span></label>
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="week" checked><span>Week</span></label>
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="month"><span>Month</span></label>
    <span class="reply-segmented-control__indicator" aria-hidden="true"></span>
  </div>
</fieldset>
```

```js
import { createSegmentedControl } from '/small-replies/interactions/segmented-control/segmented-control.js';

createSegmentedControl(document.querySelector('#view'), {
  onChange: (value) => console.log('View', value),
});
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="segmented-control"` element. It cannot pass `onChange`, so keep the script when you need that.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { SegmentedControl } from 'small-replies/react';

<SegmentedControl
  legend="View" options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }]}
  defaultValue="week" onChange={setView}
/>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createSegmentedControl } from 'small-replies';

const view = ref('week');
const root = ref(null);
let control;
onMounted(() => {
  control = createSegmentedControl(root.value, { onChange: (value) => { view.value = value; } });
});
onBeforeUnmount(() => control.destroy());
</script>

<template>
  <fieldset ref="root" class="reply-segmented-control">
    <legend class="reply-label">View</legend>
    <div class="reply-segmented-control__list">
      <label class="reply-segmented-control__option"><input type="radio" name="view" value="day"><span>Day</span></label>
      <label class="reply-segmented-control__option"><input type="radio" name="view" value="week" checked><span>Week</span></label>
      <label class="reply-segmented-control__option"><input type="radio" name="view" value="month"><span>Month</span></label>
      <span class="reply-segmented-control__indicator" aria-hidden="true"></span>
    </div>
  </fieldset>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createSegmentedControl } from 'small-replies';

  let view = $state('week');
  const segmented = (el) => createSegmentedControl(el, { onChange: (value) => { view = value; } }).destroy;
</script>

<fieldset {@attach segmented} class="reply-segmented-control">
  <legend class="reply-label">View</legend>
  <div class="reply-segmented-control__list">
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="day"><span>Day</span></label>
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="week" checked><span>Week</span></label>
    <label class="reply-segmented-control__option"><input type="radio" name="view" value="month"><span>Month</span></label>
    <span class="reply-segmented-control__indicator" aria-hidden="true"></span>
  </div>
</fieldset>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createSegmentedControl(element, options)`. In React, they are props of `<SegmentedControl>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `onChange` | `(value) => void` | – | Receives the `value` of the chosen radio. |

### HTML, Vue and Svelte

Methods that `createSegmentedControl(element, options)` returns:

| Method | What it does |
| --- | --- |
| `set(value)` | Chooses an option from code. Does not call `onChange`. |
| `destroy()` | Removes the listeners and anything it added. |

To hide the legend but keep it for screen readers, add `reply-sr-only` to it.

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `legend` | `ReactNode` | required | Names the group. |
| `options` | `{ value, label, disabled }[]` | required | The choices, in order. |
| `name` | `string` | – | Form field name. |
| `defaultValue` | `string` | – | The value that starts chosen. Without it, the first one is. |

## Accessibility

- Native radios in a `fieldset` with a `legend`, so screen readers say "2 of 3" and forms send the value.
- Tab reaches the group once, and the arrow keys choose.
- Works without the script: the chosen option then has its own background.
- On a narrow screen the options scroll sideways instead of shrinking.
- Reduced motion: the highlight moves at once.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/segmented-control/segmented-control.css](segmented-control.css)
- **JavaScript:** [interactions/segmented-control/segmented-control.js](segmented-control.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/segmented-control/SegmentedControl.jsx](SegmentedControl.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
