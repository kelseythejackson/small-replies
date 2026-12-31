[Small Replies](../../README.md) / Framework guides

# React

Use the React components. They work in React 18 and 19, cover every interaction, and arrive from the server as complete HTML. The web components are for apps that share their markup with other frameworks, and need React 19.

## React components

```bash
npm install small-replies
```

Import the styles once, such as in `main.tsx`:

```tsx
import 'small-replies/styles.css';
```

<!-- file: examples/react/src/Likes.tsx -->
```tsx
import { LikeButton } from 'small-replies/react';
import { saveLike } from './save';

export function Likes() {
  return <LikeButton count={5} onChange={(liked) => saveLike(liked)} />;
}
```
<!-- /file -->

`saveLike` returns a promise. If it rejects, the like goes back and a message says so. Each [interaction](../../README.md#interactions) has a page with its props.

## Web components, in React 19

```bash
npm install small-replies lit
```

<!-- file: examples/react/src/LikesElement.tsx -->
```tsx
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
```
<!-- /file -->

- **Properties:** React sets them as they are, so numbers, functions and objects work: `messages={{ error: 'Try again' }}`.
- **Events:** `on` and the exact name, such as `onreply-change`. `event.currentTarget` is the element.
- **Refs:** you get the element, with its methods: `ref.current.show()`.

## Good to know

- **React 18 ignores `onreply-…`** and gives no error. Use the React components there.
- **TypeScript does not report a misspelled `onreply-…`,** because it skips names with a hyphen in JSX.
- **Update state from the state before,** as in `setCount((n) => n + 1)`. After an event of a web component React may render later than after a click, so two quick ones can see the same value.
- **`close-on-backdrop={false}` does nothing,** as React leaves out attributes that are `false`. Write `closeOnBackdrop={false}`.
- **Next.js:** the React components are client components already, so you can use them in a server component. Passing a function such as `onChange` needs `'use client'` in your own file, and so do the web components.
- **"Invalid hook call"** usually means two copies of React. See [Troubleshooting](../../README.md#troubleshooting).

The [example](../../examples/react) has both, in TypeScript with Vite, and is tested with every change.
