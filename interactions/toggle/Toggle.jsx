'use client';

import { forwardRef } from 'react';
import { createToggle } from './toggle.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** Uncontrolled, so it can roll back by itself. onChange may return a promise. */
export const Toggle = forwardRef(function Toggle({ children, defaultChecked = false, onChange, onError, errorMessage, ...props }, forwardedRef) {
  const [node] = useEnhancer(createToggle, { onChange, onError, errorMessage });
  const ref = useMergedRefs(node, forwardedRef);
  return (
    <label className="reply-toggle-row">
      {children}
      <input ref={ref} type="checkbox" role="switch" className="reply-toggle" defaultChecked={defaultChecked} {...props} />
    </label>
  );
});
