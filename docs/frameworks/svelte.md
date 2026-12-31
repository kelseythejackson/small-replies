[Small Replies](../../README.md) / Framework guides

# Svelte

There are two ways, and you can mix them. Web components are the shortest. For the other interactions, write the markup and set it up with `{@attach}`. Both are for Svelte 5.

## Web components

```bash
npm install small-replies lit
```

Import the styles once, such as in `main.ts`, or in `+layout.svelte` in SvelteKit:

```ts
import 'small-replies/styles.css';
```

<!-- file: examples/svelte/src/Likes.svelte -->
```svelte
<script lang="ts">
  import 'small-replies/elements/like-button.js';

  // Stands in for your server. If it rejects, the like goes back, with a message.
  const saveLike = (liked: boolean) => new Promise<void>((resolve) => setTimeout(resolve, 400));
</script>

<reply-like-button
  count={5}
  onreply-change={(event) => event.detail.waitUntil(saveLike(event.detail.liked))}
></reply-like-button>
```
<!-- /file -->

`waitUntil` takes the promise of your save. If it rejects, the like goes back and a message says so.

- **Properties:** Svelte sets them as they are, so numbers, functions and objects work.
- **Events:** `on` and the exact name, such as `onreply-change`. `event.currentTarget` is the element.

For TypeScript, add the types to `src/app.d.ts`:

<!-- file: examples/svelte/src/app.d.ts -->
```ts
import 'small-replies/elements/svelte'; // the types of the web components
```
<!-- /file -->

## Your own markup

This needs no `lit`, and Svelte 5.29 or newer:

```svelte
<script>
  import { createToggle } from 'small-replies';

  const toggle = (el) => createToggle(el, { onChange: (checked) => saveSetting(checked) }).destroy;
</script>

<label class="reply-toggle-row">
  Email notifications
  <input {@attach toggle} type="checkbox" role="switch" class="reply-toggle">
</label>
```

Each [interaction](../../README.md#interactions) has a page with a complete Svelte example.

## Good to know

- **On the server, `liked={false}` becomes `liked="false"`,** which means liked. In SvelteKit, write `liked={value || undefined}`. This goes for every boolean that native elements do not have.
- **`bind:` does not work** on a web component. Pass the property, and listen to its event.
- **SvelteKit:** you can import the web components in any component, as they load safely on the server. They are empty until the script runs in the browser.
- **Only `<script lang="ts">` is checked** for wrong attributes and misspelled events.

The [example](../../examples/svelte) is in TypeScript with Vite, and is tested with every change.
