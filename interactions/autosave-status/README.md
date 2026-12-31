<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Status](../../README.md#status)

# Autosave status

Saves while people work, and always says whether their work is safe. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#autosave-status-specimen).

**When to use:** Notes, drafts and long forms without a Save button. For a single setting, use a toggle.

**Trigger:** A pause in typing

| Motion | Duration | Easing |
| --- | --- | --- |
| Check draw | 220ms (`base`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Pause before saving | 1000ms | – |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/autosave-status/autosave-status.css">

<label class="reply-label" for="draft">Note</label>
<textarea class="reply-input" id="draft" rows="2">Buy a new smoker for the bees.</textarea>
<div class="reply-autosave-status" id="draft-status">
  <span class="reply-autosave-status__icon" aria-hidden="true"></span>
  <span class="reply-autosave-status__text"></span>
  <button type="button" class="reply-autosave-status__retry" hidden>Try again</button>
</div>
<label class="reply-checkbox-row"><input type="checkbox" class="reply-checkbox" id="draft-fail"> Make the next save fail</label>
```

```js
import { createAutosaveStatus } from '/small-replies/interactions/autosave-status/autosave-status.js';

const draft = document.querySelector('#draft');
const fail = document.querySelector('#draft-fail');

const autosave = createAutosaveStatus(document.querySelector('#draft-status'), {
  save: async (text) => {
    await new Promise((resolve) => setTimeout(resolve, 600)); // your request
    if (!fail.checked) return;
    fail.checked = false;
    throw new Error('Demo: could not save');
  },
  onError: () => {}, // your logging
});
draft.addEventListener('input', () => autosave.change(draft.value));
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { AutosaveStatus } from 'small-replies/react';

// saveDraft returns a promise. Reject it when saving fails.
<textarea value={draft} onChange={(event) => setDraft(event.target.value)} />
<AutosaveStatus value={draft} save={(text) => saveDraft(text)} />
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createAutosaveStatus } from 'small-replies';

const draft = ref('Buy a new smoker for the bees.');
const root = ref(null);
let autosave;
onMounted(() => {
  autosave = createAutosaveStatus(root.value, {
    save: (text) => new Promise((resolve) => setTimeout(resolve, 600)), // your request
  });
});
onBeforeUnmount(() => autosave.destroy()); // also saves the last change
watch(draft, (text) => autosave.change(text));
</script>

<template>
  <label class="reply-label" for="draft">Note</label>
  <textarea v-model="draft" class="reply-input" id="draft" rows="2"></textarea>
  <div ref="root" class="reply-autosave-status">
    <span class="reply-autosave-status__icon" aria-hidden="true"></span>
    <span class="reply-autosave-status__text"></span>
    <button type="button" class="reply-autosave-status__retry" hidden>Try again</button>
  </div>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createAutosaveStatus } from 'small-replies';

  let autosave;
  const status = (el) => {
    autosave = createAutosaveStatus(el, {
      save: (text) => new Promise((resolve) => setTimeout(resolve, 600)), // your request
    });
    return autosave.destroy; // also saves the last change
  };
</script>

<label class="reply-label" for="draft">Note</label>
<textarea class="reply-input" id="draft" rows="2" oninput={(event) => autosave.change(event.currentTarget.value)}>Buy a new smoker for the bees.</textarea>
<div {@attach status} class="reply-autosave-status">
  <span class="reply-autosave-status__icon" aria-hidden="true"></span>
  <span class="reply-autosave-status__text"></span>
  <button type="button" class="reply-autosave-status__retry" hidden>Try again</button>
</div>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createAutosaveStatus(element, options)`. In React, they are props of `<AutosaveStatus>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `save` | `(value) => Promise` | required | Saves the newest value. Return a promise that rejects when it fails. |
| `onError` | `(error) => void` | logs to the console | Runs when a save fails, for your own logging. |
| `delay` | `number` | `1000` | How long a pause has to be before it saves, in ms. Someone who never pauses is saved every 10 seconds. |
| `warnOnLeave` | `boolean` | `true` | Lets the browser ask before people leave the page with unsaved work. |
| `messages` | `{ saving, saved, error, retry }` | `"Saving…", "Saved", "Couldn’t save", "Try again"` | The three states, and the text of the button. |

It shows "Saving…" from the first change, so it never says "Saved" while something is not. Saves never overlap: a change during a save goes next, and only the newest one is sent.

After a failure, the message stays until a save works. It tries again after the next change, when the connection is back, and with the button. A waiting change is also saved when the page goes to the background, and by `destroy()`.

### HTML, Vue and Svelte

Methods that `createAutosaveStatus(element, options)` returns:

| Method | What it does |
| --- | --- |
| `change(value)` | Call it on every change, with everything `save` needs. |
| `flush()` | Saves now, such as on Ctrl+S or before you go to another page. Resolves to whether everything is saved. |
| `destroy()` | Removes the listeners and anything it added. |

### React

More props:

| Prop | Type | Default | What it does |
| --- | --- | --- | --- |
| `value` | `any` | required | Saved whenever it changes, but not on the first render. A new object counts as a change, so keep it in state. |
| `controls` | `ref` | – | Receives `{ flush }`, to save at once. |

## Accessibility

- Failures are announced at once. "Saved" is announced the first time and after a failure, not after every pause.
- The retry button keeps focus while it tries. When it worked, focus goes back to the field.
- Icon and text accompany the color.
- There is no spinner, so nothing moves next to the text while people type.
- Reduced motion: the check appears at once.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/autosave-status/autosave-status.css](autosave-status.css)
- **JavaScript:** [interactions/autosave-status/autosave-status.js](autosave-status.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/autosave-status/AutosaveStatus.jsx](AutosaveStatus.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
