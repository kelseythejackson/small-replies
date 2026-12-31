<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Status](../../README.md#status)

# Connection status

Explains why saving fails for as long as it does, then says when it works again. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#connection-status-specimen).

**When to use:** Apps where people save, send or load while they work. One per page, first in the `body`.

**Trigger:** Connection lost or back

| Motion | Duration | Easing |
| --- | --- | --- |
| Open and close | 280ms (`slow`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |
| Wait before showing | 1000ms | – |
| Back online stays | 2500ms | – |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/connection-status/connection-status.css">

<div class="reply-connection-status" id="connection" data-reply="connection-status">
  <p class="reply-connection-status__text"></p>
</div>
<button type="button" class="reply-button reply-button--quiet" id="connection-switch">Go offline</button>
```

```js
import { createConnectionStatus } from '/small-replies/interactions/connection-status/connection-status.js';

const connection = createConnectionStatus(document.querySelector('#connection'));

// Only for this demo: it follows the browser by itself.
let online = true;
document.querySelector('#connection-switch').addEventListener('click', (event) => {
  online = !online;
  connection.set(online);
  event.currentTarget.textContent = online ? 'Go offline' : 'Go online';
});
```

Or skip that script: `init()` from `index.js` sets up every `data-reply="connection-status"` element. It cannot pass `onChange`, so keep the script when you need that.

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { ConnectionStatus } from 'small-replies/react';

// Once, first in the app:
<ConnectionStatus />
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { createConnectionStatus } from 'small-replies';

const root = ref(null);
let connection;
onMounted(() => { connection = createConnectionStatus(root.value); });
onBeforeUnmount(() => connection.destroy());
</script>

<template>
  <div ref="root" class="reply-connection-status">
    <p class="reply-connection-status__text"></p>
  </div>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { createConnectionStatus } from 'small-replies';

  const connectionStatus = (el) => createConnectionStatus(el).destroy;
</script>

<div {@attach connectionStatus} class="reply-connection-status">
  <p class="reply-connection-status__text"></p>
</div>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createConnectionStatus(element, options)`. In React, they are props of `<ConnectionStatus>`.

| Option | Type | Default | What it does |
| --- | --- | --- | --- |
| `online` | `boolean` | what the browser says | Whether it starts online. In React, change it to say what your own requests found. |
| `delay` | `number` | `1000` | How long it is offline before it says so, in ms. A shorter drop goes unnoticed. |
| `backFor` | `number` | `2500` | How long the message stays once it is back, in ms. |
| `onChange` | `(online) => void` | – | Runs at once on every change, also when nothing shows. Use it to pause and resume your requests. |
| `messages` | `{ offline, online }` | `"You’re offline", "You’re back online"` | Say what happens to unsaved work, if you know it: "You’re offline. Changes are kept on this device." |

Browsers only know whether there is a network, not whether your server answers.

### HTML, Vue and Svelte

Methods that `createConnectionStatus(element, options)` returns:

| Method | What it does |
| --- | --- |
| `set(online)` | For when your requests know more than the browser. |
| `destroy()` | Removes the listeners and anything it added. |

When requests keep failing on a working network, call `set(false)`, and `set(true)` once one works.

## Accessibility

- Both messages are announced politely. Focus never moves.
- It opens above the page content and pushes it down, so it covers nothing, and stays in view while people scroll.
- Icon and text accompany the color.
- Reduced motion: it appears at once.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/connection-status/connection-status.css](connection-status.css)
- **JavaScript:** [interactions/connection-status/connection-status.js](connection-status.js), [shared/a11y.js](../../shared/a11y.js), [shared/messages.js](../../shared/messages.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/connection-status/ConnectionStatus.jsx](ConnectionStatus.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
