[Small Replies](../../README.md) / Framework guides

# HTML

For a page without a framework or a build step. There are two ways, and you can mix them:

| | Web components | Classes |
| --- | --- | --- |
| You write | `<reply-like-button>` | Native elements with `reply-` classes |
| Without JavaScript | Plain text | Styled, and native controls still work |
| Interactions | 13 | All 29 |
| Styling | [Tokens](../../README.md#tokens) and `::part()` | Tokens and your own CSS |

## Web components

Save this as an HTML file and open it. One script is enough: it brings Lit and the styles.

<!-- file: examples/html/index.html -->
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Small Replies in HTML</title>
  <style>
    :root { color-scheme: light dark; }
    /* Keeps its place until the script has run */
    reply-like-button:not(:defined) { display: inline-block; min-height: 44px; }
  </style>
  <script type="module" src="https://cdn.jsdelivr.net/npm/small-replies@0.8.0/dist/small-replies-elements.min.js"></script>
</head>
<body>
  <reply-like-button count="5"></reply-like-button>

  <script type="module">
    // Stands in for your server. If it rejects, the like goes back, with a message.
    const saveLike = (liked) => new Promise((resolve) => setTimeout(resolve, 400));

    document.querySelector('reply-like-button').addEventListener('reply-change', (event) => {
      event.detail.waitUntil(saveLike(event.detail.liked));
    });
  </script>
</body>
</html>
```
<!-- /file -->

`waitUntil` takes the promise of your save. If it rejects, the like goes back and a message says so. The [README](../../README.md#web-components) lists every web component with its attributes and events.

## Classes

Every element with a `data-reply` name that [`init()` knows](../../README.md#setup-with-init) is set up at once. Interactions with a callback have a `create*()` function instead.

<!-- file: examples/html/classes.html -->
```html
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Small Replies in HTML, with classes</title>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/small-replies@0.8.0/dist/small-replies.min.css">
</head>
<body>
  <button type="button" class="reply-button" data-reply="tooltip" data-reply-text="Saves a draft">Save</button>

  <script type="module">
    import { init } from 'https://cdn.jsdelivr.net/npm/small-replies@0.8.0/dist/small-replies.min.js';
    init();
  </script>
</body>
</html>
```
<!-- /file -->

## With a bundler

```bash
npm install small-replies lit
```

```js
import 'small-replies/styles.css'; // once per app
import 'small-replies/elements/like-button.js'; // one file per web component, so only what you use
```

You need `lit` only for the web components.

## Good to know

- **A boolean attribute is on when it is there,** also as `liked="false"`. Leave it out, or set the property: `element.liked = false`.
- **Until the script has run,** a web component is unstyled text. Keep its place with `:not(:defined)`, as above.
- **Listen on the element or on a parent:** the events bubble. With one web component inside another, check `event.target`.
- **Your classes do not reach inside** a web component. Use tokens, or a part: `reply-like-button::part(button) { border-radius: 8px; }`.
- **Keep the exact version** in the links. For a live site, [host the files yourself](../../README.md#html).
- **Do not load files from `dist/elements/` directly.** They import `lit` by name, which needs a bundler. `small-replies-elements.min.js` does not.

The [example](../../examples/html) is tested with every change.
