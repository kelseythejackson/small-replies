[Small Replies](../../README.md) / Framework guides

# Express

For Express, and any other server that sends HTML. Use classes on native elements for what people must be able to do, as those work without JavaScript. Add web components for the rest.

```bash
npm install express small-replies
```

The server sends the files in `dist/` itself, so there is no build step and no CDN.

<!-- file: examples/express/server.js -->
```js
import { fileURLToPath } from 'node:url';
import express from 'express';

const app = express();
app.use('/small-replies', express.static(fileURLToPath(new URL('dist/', import.meta.resolve('small-replies/package.json')))));
app.use(express.json(), express.urlencoded());

// One post and one reader, in memory, to keep the example short.
const post = { likes: 5, liked: false, comment: 'Nice!' };
const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

app.get('/', (request, response) => {
  response.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width">
  <title>Small Replies with Express</title>
  <link rel="stylesheet" href="/small-replies/small-replies.min.css">
  <style>reply-like-button:not(:defined) { display: inline-block; min-height: 44px; }</style>
  <script type="module" src="/small-replies/small-replies-elements.min.js"></script>
</head>
<body>
  <p id="comment">${escape(post.comment)}</p>

  <!-- A web component: a nice extra, which needs JavaScript -->
  <reply-like-button count="${post.likes}" ${post.liked ? 'liked' : ''}></reply-like-button>

  <!-- Classes on native elements: works without JavaScript too -->
  <form method="post" action="/comment">
    <label class="reply-label" for="text">Comment</label>
    <input class="reply-input" id="text" name="text" required>
    <button class="reply-button">Send</button>
  </form>

  <script type="module">
    async function saveLike(liked) {
      const response = await fetch('/like', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ liked }),
      });
      if (!response.ok) throw new Error('Not saved'); // the like goes back, with a message
    }
    document.querySelector('reply-like-button').addEventListener('reply-change', (event) => {
      event.detail.waitUntil(saveLike(event.detail.liked));
    });
  </script>
</body>
</html>`);
});

app.post('/like', (request, response) => {
  const liked = request.body?.liked === true;
  if (liked !== post.liked) post.likes += liked ? 1 : -1;
  post.liked = liked;
  response.sendStatus(204);
});

app.post('/comment', (request, response) => {
  post.comment = request.body?.text ?? '';
  response.redirect(303, '/');
});

const server = app.listen(process.env.PORT ?? 3000, () => console.log(`http://localhost:${server.address().port}`));
```
<!-- /file -->

Start it with `node server.js`, and open http://localhost:3000. The like and the comment are still there after a reload. Turn JavaScript off, and the comment form still works.

## Load it only where you use it

Each page can ask for the web components only when it has one:

```html
<script type="module">
  if (document.querySelector('reply-like-button')) import('/small-replies/small-replies-elements.min.js');
</script>
```

## Render web components on the server

By default a web component is empty until its script runs. [`@lit-labs/ssr`](https://lit.dev/docs/ssr/overview/) sends its content along. It is experimental, so try the classes first.

```bash
npm install lit @lit-labs/ssr @lit-labs/ssr-client
```

```js
import { html } from 'lit';
import { render } from '@lit-labs/ssr';
import { collectResult } from '@lit-labs/ssr/lib/render-result.js';
import 'small-replies/elements/like-button.js';

const likeButton = await collectResult(render(html`<reply-like-button count=${post.likes} ?liked=${post.liked}></reply-like-button>`));
// Put it in the page as it is, without escaping it.
```

In the browser, load a file you bundle yourself in place of `small-replies-elements.min.js`:

```js
import '@lit-labs/ssr-client/lit-element-hydrate-support.js'; // before anything that imports Lit
import 'small-replies/elements/like-button.js';
```

Without that first line, everything in the element shows twice.

## Good to know

- **Escape what people typed** before you put it in the page, as `escape` does above. Express does not do it for you.
- **Leave out a boolean attribute to turn it off.** `liked="false"` means liked.
- **A web component cannot send a form without JavaScript.** Use `<button class="reply-button">` in forms that have to work.
- **Content Security Policy:** the files work with `script-src 'self'` and `style-src 'self'`. The scripts and the `<style>` in the page above would have to move to files.
- **New HTML in the page,** such as from htmx or Turbo: web components start by themselves. For `data-reply`, call `init()` again.

The [example](../../examples/express) is tested with every change, also without JavaScript.
