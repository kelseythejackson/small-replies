'use client';

import { forwardRef, useEffect, useState } from 'react';
import { createLikeButton } from './like-button.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** Uncontrolled, so it can roll back by itself. `count` includes the user's own like, and the button follows it. */
export const LikeButton = /* @__PURE__ */ forwardRef(function LikeButton({ count = 0, defaultLiked = false, onChange, onError, messages, label = 'Like', className = '', ...props }, forwardedRef) {
  const [initial] = useState({ count, liked: defaultLiked });
  const [node, api] = useEnhancer(createLikeButton, { onChange, onError, messages });
  useEffect(() => { api.current.set({ count }); }, [count, api]);
  const ref = useMergedRefs(node, forwardedRef);
  return (
    <button ref={ref} type="button" className={`reply-like-button ${className}`} aria-pressed={initial.liked} data-reply-count={initial.count} {...props}>
      <span className="reply-like-button__heart" aria-hidden="true">
        <svg viewBox="0 0 20 20"><path d="M10 17.2S2.2 12.7 2.2 7.2A4.1 4.1 0 0 1 10 5.4a4.1 4.1 0 0 1 7.8 1.8c0 5.5-7.8 10-7.8 10Z" /></svg>
      </span>
      {label} <span className="reply-like-button__count">{initial.count}</span>
    </button>
  );
});
