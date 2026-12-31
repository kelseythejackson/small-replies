'use client';

import { forwardRef, useEffect, useState } from 'react';
import { createProgressBar } from './progress-bar.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** value: 0 to 100, or null when unknown. */
export const ProgressBar = /* @__PURE__ */ forwardRef(function ProgressBar({ value, label, messages, className = '', ...props }, forwardedRef) {
  const [initial] = useState(value);
  const [node, api] = useEnhancer(createProgressBar, { value: initial, messages });
  const ref = useMergedRefs(node, forwardedRef);
  useEffect(() => { api.current?.set(value); }, [api, value]);
  return (
    <div ref={ref} role="progressbar" aria-label={label} className={`reply-progress-bar ${className}`} {...props}>
      <span className="reply-progress-bar__fill" />
    </div>
  );
});
