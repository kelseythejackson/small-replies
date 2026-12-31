<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Inputs](../../README.md#inputs)

# Radio group

The dot grows into the choice, and leaves the old one sooner. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#radio-group-specimen).

**When to use:** Choosing one of two to seven options that need a full line each. For short labels next to each other, use a segmented control.

**Trigger:** Click, arrow keys

| Motion | Duration | Easing |
| --- | --- | --- |
| Dot in | 220ms (`base`) | `spring` cubic-bezier(0.34, 1.56, 0.64, 1) |
| Dot out | 100ms (`instant`) | `in` cubic-bezier(0.4, 0, 1, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/radio-group/radio-group.css">

<fieldset class="reply-radio-group">
  <legend class="reply-label">Send me a summary</legend>
  <label class="reply-radio-row"><input type="radio" class="reply-radio" name="summary" value="daily"> Every day</label>
  <label class="reply-radio-row"><input type="radio" class="reply-radio" name="summary" value="weekly" checked> Every week</label>
  <label class="reply-radio-row"><input type="radio" class="reply-radio" name="summary" value="never"> Never</label>
</fieldset>
```

No JavaScript needed.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { RadioGroup } from 'small-replies/react';

<RadioGroup
  legend="Send me a summary" name="summary"
  options={[{ value: 'daily', label: 'Every day' }, { value: 'weekly', label: 'Every week' }]}
  defaultValue="weekly" onChange={setSummary}
/>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { ref } from 'vue';

const summary = ref('weekly');
</script>

<template>
  <fieldset class="reply-radio-group">
    <legend class="reply-label">Send me a summary</legend>
    <label class="reply-radio-row"><input v-model="summary" type="radio" class="reply-radio" name="summary" value="daily"> Every day</label>
    <label class="reply-radio-row"><input v-model="summary" type="radio" class="reply-radio" name="summary" value="weekly"> Every week</label>
    <label class="reply-radio-row"><input v-model="summary" type="radio" class="reply-radio" name="summary" value="never"> Never</label>
  </fieldset>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app

  let summary = $state('weekly');
</script>

<fieldset class="reply-radio-group">
  <legend class="reply-label">Send me a summary</legend>
  <label class="reply-radio-row"><input bind:group={summary} type="radio" class="reply-radio" name="summary" value="daily"> Every day</label>
  <label class="reply-radio-row"><input bind:group={summary} type="radio" class="reply-radio" name="summary" value="weekly"> Every week</label>
  <label class="reply-radio-row"><input bind:group={summary} type="radio" class="reply-radio" name="summary" value="never"> Never</label>
</fieldset>
```

## Options

### HTML, Vue and Svelte

No options to pass. These are native radios, so use `name`, `value`, `checked` and `disabled`, and listen for `change`.

### React

Props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `legend` | `ReactNode` | required | Names the group. |
| `options` | `{ value, label, disabled }[]` | required | The choices, in order. |
| `name` | `string` | – | Form field name. |
| `defaultValue` | `string` | – | The value that starts chosen. |
| `onChange` | `(value) => void` | – | Receives the chosen value. |

## Accessibility

- Native radios in a `fieldset` with a `legend`. Tab reaches the group once, and the arrow keys choose.
- The whole row is clickable.
- Reduced motion: the dot appears at once.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/radio-group/radio-group.css](radio-group.css)
- **React, as well:** [interactions/radio-group/RadioGroup.jsx](RadioGroup.jsx)
