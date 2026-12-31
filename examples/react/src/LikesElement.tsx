import 'small-replies/elements/like-button.js';
import type {} from 'small-replies/elements/react-jsx'; // the types, once per app
import { saveLike } from './save';

export function LikesElement() {
  return (
    <reply-like-button
      count={5}
      onreply-change={(event) => event.detail.waitUntil(saveLike(event.detail.liked))}
    />
  );
}
