import { LikeButton } from 'small-replies/react';
import { saveLike } from './save';

export function Likes() {
  return <LikeButton count={5} onChange={(liked) => saveLike(liked)} />;
}
