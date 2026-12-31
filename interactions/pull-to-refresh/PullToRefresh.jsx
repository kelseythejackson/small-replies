'use client';

import { forwardRef, useImperativeHandle } from 'react';
import { createPullToRefresh } from './pull-to-refresh.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/**
 * Pass `controls` a ref and call controls.current.refresh() from a visible
 * refresh button: the gesture alone is not accessible.
 */
export const PullToRefresh = /* @__PURE__ */ forwardRef(function PullToRefresh({ onRefresh, onError, threshold, mouse, messages, controls, label, children, className = '', ...props }, forwardedRef) {
  const [node, api] = useEnhancer(createPullToRefresh, { onRefresh, onError, threshold, mouse, messages });
  const ref = useMergedRefs(node, forwardedRef);
  useImperativeHandle(controls, () => ({ refresh: () => api.current?.refresh() }), [api]);
  return (
    <div ref={ref} className={`reply-pull-to-refresh ${className}`} role="region" aria-label={label} tabIndex={0} {...props}>
      <div className="reply-pull-to-refresh__indicator" aria-hidden="true" />
      <div className="reply-pull-to-refresh__content">{children}</div>
    </div>
  );
});
