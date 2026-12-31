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
