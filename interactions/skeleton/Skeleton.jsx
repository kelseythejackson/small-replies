'use client';

import { forwardRef, useEffect, useState } from 'react';
import { createSkeleton } from './skeleton.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

export const Skeleton = forwardRef(function Skeleton({ loading, lines = 3, loadedMessage, delay, minDuration, children, ...props }, forwardedRef) {
  // The first value only: later changes go through the enhancer, so they animate.
  const [initial] = useState(loading);
  const [node, api] = useEnhancer(createSkeleton, { loading: initial, loadedMessage, delay, minDuration });
  const ref = useMergedRefs(node, forwardedRef);
  useEffect(() => { api.current?.setLoading(loading); }, [api, loading]);
  return (
    <div ref={ref} {...props}>
      <div className="reply-skeleton__placeholder" aria-hidden="true" hidden={!initial}>
        {Array.from({ length: lines }, (_, i) => (
          <div key={i} className={`reply-skeleton__line ${i === lines - 1 ? 'reply-skeleton__line--short' : ''}`} />
        ))}
      </div>
      <div className="reply-skeleton__content" hidden={initial}>{children}</div>
    </div>
  );
});
