<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
# Character counter

Shows how much room is left before people run out.

**When to use:** Bios, messages, and anything with a real limit.

**Trigger:** Typing

| Motion | Duration | Easing |
| --- | --- | --- |
| Ring | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Color | 150ms (`fast`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Announce after pause | 1000ms | – |

## HTML and JavaScript

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/character-counter/character-counter.css">

<div class="reply-character-counter" id="bio-counter" data-reply="character-counter" data-reply-max="60">
  <label class="reply-label" for="bio">Short bio</label>
  <textarea class="reply-input" id="bio" rows="2">Designer and part-time beekeeper.</textarea>
  <div class="reply-character-counter__status">
    <span class="reply-character-counter__text"></span>
    <svg class="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="8" pathLength="100"/>
    </svg>
  </div>
</div>
```

```js
import { createCharacterCounter } from '/small-replies/interactions/character-counter/character-counter.js';

createCharacterCounter(document.querySelector('#bio-counter'));
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="character-counter"` element.

## React

```jsx
import { CharacterCounter } from 'small-replies/react';

<CharacterCounter label="Short bio" name="bio" max={60} />
```

## Vue

```vue
<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createCharacterCounter } from 'small-replies';

const bio = ref('Designer and part-time beekeeper.');
const root = ref(null);
let counter;
onMounted(() => {
  counter = createCharacterCounter(root.value, { max: 60 });
});
onBeforeUnmount(() => counter.destroy());
</script>

<template>
  <div ref="root" class="reply-character-counter">
    <label class="reply-label" for="bio">Short bio</label>
    <textarea v-model="bio" class="reply-input" id="bio" rows="2"></textarea>
    <div class="reply-character-counter__status">
      <span class="reply-character-counter__text"></span>
      <svg class="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="8" pathLength="100"/>
      </svg>
    </div>
  </div>
</template>
```

## Svelte

```svelte
<script>
  import { createCharacterCounter } from 'small-replies';

  let bio = $state('Designer and part-time beekeeper.');
</script>

<div {@attach (el) => createCharacterCounter(el, { max: 60 }).destroy} class="reply-character-counter">
  <label class="reply-label" for="bio">Short bio</label>
  <textarea bind:value={bio} class="reply-input" id="bio" rows="2"></textarea>
  <div class="reply-character-counter__status">
    <span class="reply-character-counter__text"></span>
    <svg class="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true">
      <circle cx="10" cy="10" r="8"/><circle cx="10" cy="10" r="8" pathLength="100"/>
    </svg>
  </div>
</div>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

Pass these to `createCharacterCounter(element, options)`. The React version takes the same names as props.

| Option | Type | Default | What it does | HTML attribute |
| --- | --- | --- | --- | --- |
| `max` | `number` | `140` | The limit. An emoji usually counts as one. | `data-reply-max` |
| `warnAt` | `number` | `20` | How many characters are left when the warning color and announcements start. | – |
| `messages` | `{ limit, left, over, spokenLeft, spokenOver }` | `"Up to 60 characters", "12 left", "3 over", "12 characters left", "3 characters over"` | Functions that take the number and return the text. `limit` describes the field, `left` and `over` are shown, and the spoken ones are announced. | – |

`createCharacterCounter(element, options)` returns:

| Method | What it does |
| --- | --- |
| `update()` | Recounts after you change the text from code. |
| `destroy()` | Removes the listeners and anything it added. |

React only:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `label` | `string` | required | The field label. |
| `rows` | `number` | `3` | Height of the text area. |

## Accessibility

- The limit is in the field's description, so it is read on focus.
- The count is announced only near the limit and after a pause, not on every key.
- Typing past the limit is allowed and marked `aria-invalid`, so pasted text is never cut off unnoticed.
- Reduced motion: the ring steps instead of gliding.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/character-counter/character-counter.css](character-counter.css)
- **JavaScript:** [interactions/character-counter/character-counter.js](character-counter.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/character-counter/CharacterCounter.jsx](CharacterCounter.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
