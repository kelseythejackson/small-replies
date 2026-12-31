<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Reveal](../../README.md#reveal)

# Accordion

Opens a section in place, so people keep their position on the page. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#accordion-specimen).

**When to use:** Secondary detail such as FAQs and advanced settings.

**Trigger:** Click, Enter, Space

| Motion | Duration | Easing |
| --- | --- | --- |
| Height | 280ms (`slow`) | `in-out` cubic-bezier(0.65, 0, 0.35, 1) |
| Content fade | 280ms (`slow`) | `in-out` cubic-bezier(0.65, 0, 0.35, 1) |
| Chevron | 280ms (`slow`) | `in-out` cubic-bezier(0.65, 0, 0.35, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/accordion/accordion.css">

<div class="reply-accordion" id="faq" data-reply="accordion" data-reply-single>
  <div class="reply-accordion__item">
    <h4 class="reply-accordion__heading">
      <button type="button" class="reply-accordion__trigger" aria-expanded="true">Can I change plans later?</button>
    </h4>
    <div class="reply-accordion__panel" data-open="true">
      <div class="reply-accordion__content"><p>Yes. Changes apply from your next billing date.</p></div>
    </div>
  </div>
  <div class="reply-accordion__item">
    <h4 class="reply-accordion__heading">
      <button type="button" class="reply-accordion__trigger" aria-expanded="false">Who can see my projects?</button>
    </h4>
    <div class="reply-accordion__panel" data-open="false">
      <div class="reply-accordion__content"><p>Only the people you invite, unless you share a public link.</p></div>
    </div>
  </div>
</div>
```

```js
import { createAccordion } from '/small-replies/interactions/accordion/accordion.js';

createAccordion(document.querySelector('#faq'), { single: true });
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="accordion"` element. It cannot pass `onChange`, so keep the script when you need that.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Accordion } from 'small-replies/react';

<Accordion single defaultOpen="plans" items={[
  { id: 'plans', title: 'Can I change plans later?', content: 'Yes.' },
  { id: 'privacy', title: 'Who can see my projects?', content: 'Only the people you invite, unless you share a public link.' },
]} />
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createAccordion } from 'small-replies';

const root = ref(null);
let accordion;
onMounted(() => {
  accordion = createAccordion(root.value, { single: true });
});
onBeforeUnmount(() => accordion.destroy());
</script>

<template>
  <div ref="root" class="reply-accordion">
    <div class="reply-accordion__item">
      <h4 class="reply-accordion__heading">
        <button type="button" class="reply-accordion__trigger" aria-expanded="true">Can I change plans later?</button>
      </h4>
      <div class="reply-accordion__panel" data-open="true">
        <div class="reply-accordion__content"><p>Yes. Changes apply from your next billing date.</p></div>
      </div>
    </div>
    <div class="reply-accordion__item">
      <h4 class="reply-accordion__heading">
        <button type="button" class="reply-accordion__trigger" aria-expanded="false">Who can see my projects?</button>
      </h4>
      <div class="reply-accordion__panel" data-open="false">
        <div class="reply-accordion__content"><p>Only the people you invite, unless you share a public link.</p></div>
      </div>
    </div>
  </div>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createAccordion } from 'small-replies';
</script>

<div {@attach (el) => createAccordion(el, { single: true }).destroy} class="reply-accordion">
  <div class="reply-accordion__item">
    <h4 class="reply-accordion__heading">
      <button type="button" class="reply-accordion__trigger" aria-expanded="true">Can I change plans later?</button>
    </h4>
    <div class="reply-accordion__panel" data-open="true">
      <div class="reply-accordion__content"><p>Yes. Changes apply from your next billing date.</p></div>
    </div>
  </div>
  <div class="reply-accordion__item">
    <h4 class="reply-accordion__heading">
      <button type="button" class="reply-accordion__trigger" aria-expanded="false">Who can see my projects?</button>
    </h4>
    <div class="reply-accordion__panel" data-open="false">
      <div class="reply-accordion__content"><p>Only the people you invite, unless you share a public link.</p></div>
    </div>
  </div>
</div>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createAccordion(element, options)`. In React, they are props of `<Accordion>`.

| Option | Type | Default | What it does | HTML attribute |
| --- | --- | --- | --- | --- |
| `single` | `boolean` | `false` | Opening one section closes the others. | `data-reply-single` |
| `onChange` | `(value, open, index) => void` | – | Runs when a section opens or closes. `value` is the `data-value` of its button, or its text. In React, it is the `id`. Sections closed by `single` do not call it. | – |

### HTML, Vue and Svelte

Methods that `createAccordion(element, options)` returns:

| Method | What it does |
| --- | --- |
| `toggle(section, open)` | Opens or closes a section, by its value or its position from 0. Leave out `open` to switch it. |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `items` | `{ id, title, content }[]` | required | The sections, in order. |
| `defaultOpen` | `string or string[]` | – | The `id` of the section that starts open, or a list of them. With `single`, only the first opens. |
| `headingLevel` | `number` | `3` | Heading level for the titles, to fit your page outline. |

## Accessibility

- Each trigger is a real button inside a heading, with `aria-expanded` and `aria-controls`. Choose the heading level that fits your page.
- Closed panels are `inert`, so hidden links cannot be tabbed to.
- Reduced motion: opens at once with a fade.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/accordion/accordion.css](accordion.css)
- **JavaScript:** [interactions/accordion/accordion.js](accordion.js), [shared/a11y.js](../../shared/a11y.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/accordion/Accordion.jsx](Accordion.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
