'use client';

import { createCopyButton } from './copy-button.js';
import { useEnhancer } from '../../react/useEnhancer.js';

export function CopyButton({ text, label = 'Copy', copiedLabel = 'Copied', resetAfter, copiedMessage, errorMessage, className = '', ...props }) {
  const [ref] = useEnhancer(createCopyButton, { text, resetAfter, copiedMessage, errorMessage });
  return (
    <button ref={ref} type="button" className={`reply-button reply-button--quiet reply-copy-button ${className}`} {...props}>
      <span className="reply-copy-button__icon" aria-hidden="true" />
      <span className="reply-copy-button__labels">
        <span className="reply-copy-button__idle">{label}</span>
        <span className="reply-copy-button__done">{copiedLabel}</span>
      </span>
    </button>
  );
}
