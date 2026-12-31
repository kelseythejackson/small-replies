'use client';

import { forwardRef } from 'react';
import { createLoadingButton } from './loading-button.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** `action` returns a promise. In a ValidatedForm, use type="submit" and no action. */
export const LoadingButton = /* @__PURE__ */ forwardRef(function LoadingButton({ action, onError, messages, delay, minDuration, resetAfter, children, className = '', ...props }, forwardedRef) {
  const [node] = useEnhancer(createLoadingButton, { action, onError, messages, delay, minDuration, resetAfter });
  const ref = useMergedRefs(node, forwardedRef);
  return (
    <button ref={ref} type="button" className={`reply-button reply-loading-button ${className}`} {...props}>
      <span className="reply-loading-button__label">{children}</span>
      <span className="reply-loading-button__status" aria-hidden="true" />
    </button>
  );
});
