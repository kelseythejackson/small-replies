'use client';

import { forwardRef, useEffect, useState } from 'react';
import { createSkeleton } from './skeleton.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** Pass `loading`, or `state` with `empty` and `error` for what to show then. */
export const Skeleton = /* @__PURE__ */ forwardRef(function Skeleton({ loading = false, state = loading ? 'loading' : 'ready', empty, error, lines = 3, messages, delay, minDuration, children, ...props }, forwardedRef) {
  // The first value only: later changes go through the enhancer, so they animate.
  const [initial] = useState(state);
  const [node, api] = useEnhancer(createSkeleton, { state: initial, messages, delay, minDuration });
  const ref = useMergedRefs(node, forwardedRef);
  useEffect(() => { api.current?.set(state); }, [api, state]);
  return (
    <div ref={ref} {...props}>
      <div className="reply-skeleton__placeholder" aria-hidden="true" hidden={initial !== 'loading'}>
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className={`reply-skeleton__line ${i === lines - 1 ? 'reply-skeleton__line--short' : ''}`} />
        ))}
      </div>
      <div className="reply-skeleton__content" hidden={initial !== 'ready'}>{children}</div>
      <div className="reply-skeleton__empty" hidden={initial !== 'empty'}>{empty}</div>
      <div className="reply-skeleton__error" hidden={initial !== 'error'}>{error}</div>
    </div>
  );
});
