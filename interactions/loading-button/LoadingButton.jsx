'use client';

import { createLoadingButton } from './loading-button.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/** `action` returns a promise. */
export function LoadingButton({ action, onError, messages, minDuration, resetAfter, children, className = '', ...props }) {
  const [ref] = useEnhancer(createLoadingButton, { action, onError, messages, minDuration, resetAfter });
  return (
    <button ref={ref} type="button" className={`reply-button reply-loading-button ${className}`} {...props}>
      <span className="reply-loading-button__label">{children}</span>
      <span className="reply-loading-button__status" aria-hidden="true" />
    </button>
  );
}
