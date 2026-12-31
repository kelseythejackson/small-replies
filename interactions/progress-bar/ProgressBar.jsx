'use client';

import { useEffect, useState } from 'react';
import { createProgressBar } from './progress-bar.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/** value: 0 to 100, or null when unknown. */
export function ProgressBar({ value, label, completeMessage, className = '', ...props }) {
  const [initial] = useState(value);
  const [ref, api] = useEnhancer(createProgressBar, { value: initial, completeMessage });
  useEffect(() => { api.current?.set(value); }, [api, value]);
  return (
    <div ref={ref} role="progressbar" aria-label={label} className={`reply-progress-bar ${className}`} {...props}>
      <span className="reply-progress-bar__fill" />
    </div>
  );
}
