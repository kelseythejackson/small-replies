<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Reveal](../../README.md#reveal)

# Tabs

The indicator slides, showing how the new view relates to the last one. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#tabs-specimen).

**When to use:** Two to six related views on one page. Use links when each view has its own URL.

**Trigger:** Click, arrow keys

| Motion | Duration | Easing |
| --- | --- | --- |
| Indicator slide | 220ms (`base`) | `in-out` cubic-bezier(0.65, 0, 0.35, 1) |
| Panel fade | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/tabs/tabs.css">

<div class="reply-tabs" id="plan-tabs" data-reply="tabs">
  <div class="reply-tabs__list" aria-label="Project">
    <button type="button" class="reply-tabs__tab" aria-selected="true">Overview</button>
    <button type="button" class="reply-tabs__tab">Activity</button>
    <button type="button" class="reply-tabs__tab">Team members</button>
    <span class="reply-tabs__indicator" aria-hidden="true"></span>
  </div>
  <div class="reply-tabs__panel">Due Friday. 4 of 6 milestones are done.</div>
  <div class="reply-tabs__panel" hidden>2 files were updated this morning.</div>
  <div class="reply-tabs__panel" hidden>3 editors, and 1 viewer with opinions.</div>
</div>
```

```js
import { createTabs } from '/small-replies/interactions/tabs/tabs.js';

createTabs(document.querySelector('#plan-tabs'), {
  onChange: (value) => console.log('Tab', value),
});
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="tabs"` element. It cannot pass `onChange`, so keep the script when you need that.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Tabs } from 'small-replies/react';

<Tabs label="Project" items={[
  { id: 'overview', label: 'Overview', content: <Overview /> },
  { id: 'activity', label: 'Activity', content: <Activity /> },
]} />
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createTabs } from 'small-replies';

const track = (value) => console.log('Tab', value);
const root = ref(null);
let tabs;
onMounted(() => {
  tabs = createTabs(root.value, { onChange: track });
});
onBeforeUnmount(() => tabs.destroy());
</script>

<template>
  <div ref="root" class="reply-tabs">
    <div class="reply-tabs__list" role="tablist" aria-label="Project">
      <button type="button" role="tab" class="reply-tabs__tab" aria-selected="true">Overview</button>
      <button type="button" role="tab" class="reply-tabs__tab" aria-selected="false">Activity</button>
      <button type="button" role="tab" class="reply-tabs__tab" aria-selected="false">Team members</button>
      <span class="reply-tabs__indicator" aria-hidden="true"></span>
    </div>
    <div class="reply-tabs__panel">Due Friday. 4 of 6 milestones are done.</div>
    <div class="reply-tabs__panel" hidden>2 files were updated this morning.</div>
    <div class="reply-tabs__panel" hidden>3 editors, and 1 viewer with opinions.</div>
  </div>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createTabs } from 'small-replies';

  const track = (value) => console.log('Tab', value);
</script>

<div {@attach (el) => createTabs(el, { onChange: track }).destroy} class="reply-tabs">
  <div class="reply-tabs__list" role="tablist" aria-label="Project">
    <button type="button" role="tab" class="reply-tabs__tab" aria-selected="true">Overview</button>
    <button type="button" role="tab" class="reply-tabs__tab" aria-selected="false">Activity</button>
    <button type="button" role="tab" class="reply-tabs__tab" aria-selected="false">Team members</button>
    <span class="reply-tabs__indicator" aria-hidden="true"></span>
  </div>
  <div class="reply-tabs__panel">Due Friday. 4 of 6 milestones are done.</div>
  <div class="reply-tabs__panel" hidden>2 files were updated this morning.</div>
  <div class="reply-tabs__panel" hidden>3 editors, and 1 viewer with opinions.</div>
</div>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createTabs(element, options)`. In React, they are props of `<Tabs>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `onChange` | `(value, index) => void` | – | Runs when another tab is selected. `value` is its `data-value`, or its text. In React, it is the `id`. |

### HTML, Vue and Svelte

Methods that `createTabs(element, options)` returns:

| Method | What it does |
| --- | --- |
| `select(tab, { focus })` | Selects a tab, by its value or its position from 0. Set `focus: true` to move focus to it too. |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ id, label, content }[]` | required | The tabs, in order. |
| `label` | `string` | – | Names the tab list for screen readers. |
| `defaultTab` | `string` | the first tab | The `id` of the tab that starts selected. |

## Accessibility

- Follows the ARIA tabs pattern; JavaScript adds the roles.
- Left and Right move and select, Home and End jump, Tab goes to the panel. Arrow keys flip in right-to-left layouts.
- Reduced motion: the indicator jumps and the panel fades.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/tabs/tabs.css](tabs.css)
- **JavaScript:** [interactions/tabs/tabs.js](tabs.js), [shared/a11y.js](../../shared/a11y.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/tabs/Tabs.jsx](Tabs.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
