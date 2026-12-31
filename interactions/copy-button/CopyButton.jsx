'use client';

import { forwardRef } from 'react';
import { createCopyButton } from './copy-button.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

export const CopyButton = forwardRef(function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied', resetAfter, copiedMessage, errorMessage, className = '', ...props }, forwardedRef) {
  const [node] = useEnhancer(createCopyButton, { text, resetAfter, copiedMessage, errorMessage });
  const ref = useMergedRefs(node, forwardedRef);
  return (
    <button ref={ref} type="button" className={`reply-button reply-button--quiet reply-copy-button ${className}`} {...props}>
      <span className="reply-copy-button__icon" aria-hidden="true" />
      <span className="reply-copy-button__labels">
        <span className="reply-copy-button__idle">{label}</span>
        <span className="reply-copy-button__done">{copiedLabel}</span>
      </span>
    </button>
  );
});
