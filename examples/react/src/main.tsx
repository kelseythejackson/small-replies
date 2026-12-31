import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import 'small-replies/styles.css'; // once per app
import { Likes } from './Likes';
import { LikesElement } from './LikesElement';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Likes />
    <LikesElement />
  </StrictMode>,
);
