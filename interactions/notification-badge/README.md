<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Status](../../README.md#status)

# Notification badge

Pops once when something new arrives, then stays still. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#notification-badge-specimen).

**When to use:** New messages or tasks behind a button or link. If it can’t wait, use a toast.

**Trigger:** Count goes up

| Motion | Duration | Easing |
| --- | --- | --- |
| Pop | 220ms (`base`) | `spring` cubic-bezier(0.34, 1.56, 0.64, 1) |
| Leave at 0 | 150ms (`fast`) | `in` cubic-bezier(0.4, 0, 1, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/notification-badge/notification-badge.css">

<button type="button" class="reply-button reply-button--quiet" id="inbox">Inbox <span class="reply-notification-badge" data-reply="notification-badge" data-reply-count="2"></span></button>
<button type="button" class="reply-button reply-button--quiet" id="new-message">Send a message</button>
```

```js
import { createNotificationBadge } from '/small-replies/interactions/notification-badge/notification-badge.js';

const inbox = document.querySelector('#inbox');
const badge = createNotificationBadge(inbox.querySelector('.reply-notification-badge'));

let unread = 2;
document.querySelector('#new-message').addEventListener('click', () => badge.set(unread += 1));
inbox.addEventListener('click', () => badge.set(unread = 0));
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="notification-badge"` element.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { Button, NotificationBadge } from 'small-replies/react';

<Button quiet onClick={openInbox}>
  Inbox <NotificationBadge count={unread} />
</Button>
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createNotificationBadge } from 'small-replies';

const unread = ref(2);
const root = ref(null);
let badge;
onMounted(() => { badge = createNotificationBadge(root.value, { count: unread.value }); });
onBeforeUnmount(() => badge.destroy());
watch(unread, (count) => badge.set(count));
</script>

<template>
  <button type="button" class="reply-button reply-button--quiet" @click="unread = 0">
    Inbox <span ref="root" class="reply-notification-badge"></span>
  </button>
  <button type="button" class="reply-button reply-button--quiet" @click="unread += 1">Send a message</button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { untrack } from 'svelte';
  import { createNotificationBadge } from 'small-replies';

  let unread = $state(2);
  function badge(el) {
    const instance = createNotificationBadge(el, { count: untrack(() => unread) });
    $effect(() => { instance.set(unread); });
    return instance.destroy;
  }
</script>

<button type="button" class="reply-button reply-button--quiet" onclick={() => { unread = 0; }}>
  Inbox <span {@attach badge} class="reply-notification-badge"></span>
</button>
<button type="button" class="reply-button reply-button--quiet" onclick={() => { unread += 1; }}>Send a message</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createNotificationBadge(element, options)`. In React, they are props of `<NotificationBadge>`.

| Option | Type | Default | What it does | HTML attribute |
| --- | --- | --- | --- | --- |
| `count` | `number` | `0` | The number to start with. At 0 the badge hides. | `data-reply-count` |
| `max` | `number` | `99` | Shows `99+` above this. Screen readers still get the number. | – |
| `messages` | `{ label }` | `"3 new"` | `label(count)` returns the words for screen readers. | – |

### HTML, Vue and Svelte

Methods that `createNotificationBadge(element, options)` returns:

| Method | What it does |
| --- | --- |
| `set(count)` | Changes the number. It only pops when it goes up. |
| `destroy()` | Removes the listeners and anything it added. |

## Accessibility

- Put it inside the button or link, so its name becomes "Inbox 3 new".
- Changes are not announced, because new items should not interrupt. Announce the ones that should with `announce()` from `small-replies`.
- It never repeats: several new items at once are one pop.
- Reduced motion: no pop, only a fade when it appears or leaves.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/notification-badge/notification-badge.css](notification-badge.css)
- **JavaScript:** [interactions/notification-badge/notification-badge.js](notification-badge.js), [shared/messages.js](../../shared/messages.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/notification-badge/NotificationBadge.jsx](NotificationBadge.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)
- **Only for the React example:** [interactions/button/button.css](../../interactions/button/button.css), [interactions/button/Button.jsx](../../interactions/button/Button.jsx)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
