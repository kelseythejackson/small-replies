<!-- Generated from catalog.js by `npm run docs`. Edit the catalog, not this file. -->
[Small Replies](../../README.md) / [Content changes](../../README.md#content-changes)

# Animated number

Counts to the new value, so people notice it changed and in which direction. [Try it in the demo](https://kelseythejackson.github.io/small-replies/demo/#animated-number-specimen).

**When to use:** Totals and stats that respond to an action. Values that arrive less than 500ms apart show at once, without counting.

**Trigger:** Value update

| Motion | Duration | Easing |
| --- | --- | --- |
| Count | 280ms (`slow`) | `out` cubic-bezier(0.22, 1, 0.36, 1) |

## HTML

```html
<link rel="stylesheet" href="/small-replies/tokens/tokens.css">
<link rel="stylesheet" href="/small-replies/shared/base.css">
<link rel="stylesheet" href="/small-replies/interactions/button/button.css">
<link rel="stylesheet" href="/small-replies/interactions/animated-number/animated-number.css">

<p style="margin: 0; font-size: 40px"><span class="reply-animated-number" id="total"></span></p>
<button type="button" class="reply-button reply-button--quiet" id="add-seat">Add seat</button>
```

```js
import { createAnimatedNumber } from '/small-replies/interactions/animated-number/animated-number.js';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
let amount = 240;
const total = createAnimatedNumber(document.querySelector('#total'), { value: amount, format: (n) => usd.format(n) });

document.querySelector('#add-seat').addEventListener('click', () => {
  amount += 48;
  total.set(amount);
});
```

## React

```jsx
import 'small-replies/styles.css'; // once per app
import { AnimatedNumber } from 'small-replies/react';

<AnimatedNumber value={total} format={(n) => usd.format(n)} />
```

## Vue

```vue
<script setup>
import 'small-replies/styles.css'; // once per app
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { createAnimatedNumber } from 'small-replies';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const amount = ref(240);

const root = ref(null);
let total;
onMounted(() => {
  total = createAnimatedNumber(root.value, { value: amount.value, format: (n) => usd.format(n) });
});
onBeforeUnmount(() => total.destroy());
watch(amount, (value) => total.set(value));
</script>

<template>
  <p style="margin: 0; font-size: 40px"><span ref="root" class="reply-animated-number"></span></p>
  <button type="button" class="reply-button reply-button--quiet" @click="amount += 48">Add seat</button>
</template>
```

## Svelte

```svelte
<script>
  import 'small-replies/styles.css'; // once per app
  import { untrack } from 'svelte';
  import { createAnimatedNumber } from 'small-replies';

  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  let amount = $state(240);

  function animatedNumber(el) {
    // untrack: a new amount should count up, not start again.
    const total = createAnimatedNumber(el, { value: untrack(() => amount), format: (n) => usd.format(n) });
    $effect(() => total.set(amount));
    return total.destroy;
  }
</script>

<p style="margin: 0; font-size: 40px"><span {@attach animatedNumber} class="reply-animated-number"></span></p>
<button type="button" class="reply-button reply-button--quiet" onclick={() => { amount += 48; }}>Add seat</button>
```

Needs Svelte 5.29 or newer, for `{@attach}`.

## Options

### All frameworks

Options of `createAnimatedNumber(element, options)`. In React, they are props of `<AnimatedNumber>`.

| Option | Type | Default | What it does | HTML attribute |
| --- | --- | --- | --- | --- |
| `value` | `number` | `0` | The starting value. | `data-reply-value` |
| `format` | `(number) => string` | the number in the page language | Turns the value into text. By default, it shows as many decimals as the value it counts to has, up to 3. | – |

### HTML, Vue and Svelte

Methods that `createAnimatedNumber(element, options)` returns:

| Method | What it does |
| --- | --- |
| `set(value)` | Counts to a new value. |
| `destroy()` | Removes the listeners and anything it added. |

## Accessibility

- Screen readers get the final value only.
- Fixed-width digits stop the text from jittering.
- It is not announced by itself. If the change matters right away, call `announce()` too.
- Reduced motion: the new value appears at once.

## Files

To take only this interaction, copy these files and keep the folder layout, because they import each other by relative path.

- **CSS:** [tokens/tokens.css](../../tokens/tokens.css), [shared/base.css](../../shared/base.css), [interactions/animated-number/animated-number.css](animated-number.css)
- **JavaScript:** [interactions/animated-number/animated-number.js](animated-number.js), [shared/motion.js](../../shared/motion.js), [shared/setup.js](../../shared/setup.js)
- **React, as well:** [interactions/animated-number/AnimatedNumber.jsx](AnimatedNumber.jsx), [react/useEnhancer.js](../../react/useEnhancer.js)

The HTML example also borrows styles from [button](../../interactions/button/button.css). You only need them if you keep that markup.
