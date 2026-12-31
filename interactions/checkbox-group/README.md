<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Inputs](../../README.md#inputs)

# Checkbox group

Draws the check, so the change is easy to notice in a long list. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#checkbox-group-specimen).

**When to use:** Choosing any number of options. The script adds "select all".

**Trigger:** Click, Space

| Motion | Duration | Easing |
| --- | --- | --- |
| Check draw | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Uncheck | 150ms (`fast`) | `in` cubic-bezier(0.4, 0, 1, 1) |
| Fill | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/checkbox-group/checkbox-group.css">

<fieldset class="reply-checkbox-group" id="exports" data-reply="checkbox-group">
  <legend class="reply-label">Include in export</legend>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" data-reply-parent> Everything</label>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="comments" checked> Comments</label>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="files"> Files</label>
</fieldset>
```

```js
import { createCheckboxGroup } from '/small-replies/interactions/checkbox-group/checkbox-group.js';

createCheckboxGroup(document.querySelector('#exports'), {
  onChange: (values) => console.log(values),
});
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="checkbox-group"` element. It cannot pass `onChange`, so keep the script when you need that.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { CheckboxGroup } from 'small-replies/react';

<CheckboxGroup
  legend="Include in export" allLabel="Everything" name="include"
  options={[{ value: 'comments', label: 'Comments' }, { value: 'files', label: 'Files' }]}
  defaultValue={['comments']} onChange={setIncluded}
/>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createCheckboxGroup } from 'small-replies';

// Kept up to date by onChange. v-model would miss changes made by “Everything”.
const included = ref(['comments']);

const root = ref(null);
let group;
onMounted(() => {
  group = createCheckboxGroup(root.value, {
    onChange: (values) => { included.value = values; },
  });
});
onBeforeUnmount(() => group.destroy());
</script>

<template>
  <fieldset ref="root" class="reply-checkbox-group">
    <legend class="reply-label">Include in export</legend>
    <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" data-reply-parent> Everything</label>
    <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="comments" checked> Comments</label>
    <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="files"> Files</label>
  </fieldset>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createCheckboxGroup } from 'small-replies';

  // Kept up to date by onChange. bind:group would miss changes made by “Everything”.
  let included = $state(['comments']);

  const checkboxGroup = (el) => createCheckboxGroup(el, {
    onChange: (values) => { included = values; },
  }).destroy;
</script>

<fieldset {@attach checkboxGroup} class="reply-checkbox-group">
  <legend class="reply-label">Include in export</legend>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" data-reply-parent> Everything</label>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="comments" checked> Comments</label>
  <label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" name="include" value="files"> Files</label>
</fieldset>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createCheckboxGroup(element, options)`. In React, they are props of `<CheckboxGroup>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `onChange` | `(values) => void` | – | Runs on every change, with the `value` of each checked box. |

### HTML, Vue and Svelte

Methods that `createCheckboxGroup(element, options)` returns:

| Method | What it does |
| --- | --- |
| `sync()` | Updates "select all" after you change boxes from code. |
| `destroy()` | Removes the listeners and anything it added. |

Put `data-reply-parent` on the "select all" checkbox. It is optional: leave it out for a plain group.

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `legend` | `string` | required | Names the group. |
| `options` | `{ value, label }[]` | required | The choices, in order. |
| `name` | `string` | – | Form field name for the choices. |
| `allLabel` | `string` | `"Select all"` | Label for the "select all" box. |
| `defaultValue` | `string[]` | `[]` | Values that start checked. |

## Accessibility

- Native checkboxes in a `fieldset` with a `legend`.
- "Select all" uses the real `indeterminate` state, which screen readers read as mixed.
- The whole row is clickable.
- Reduced motion: the check appears at once.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/checkbox-group/checkbox-group.css](checkbox-group.css)
- **JavaScript:** [interactions/checkbox-group/checkbox-group.js](checkbox-group.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/checkbox-group/CheckboxGroup.jsx](CheckboxGroup.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
