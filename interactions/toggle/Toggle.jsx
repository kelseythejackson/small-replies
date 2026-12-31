'use client';

import { createToggle } from './toggle.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/** Uncontrolled, so it can roll back by itself. onChange may return a promise. */
export function Toggle({ children, defaultChecked = false, onChange, onError, errorMessage, ...props }) {
  const [ref] = useEnhancer(createToggle, { onChange, onError, errorMessage });
  return (
    <label className="reply-toggle-row">
      {children}
      <input ref={ref} type="checkbox" role="switch" className="reply-toggle" defaultChecked={defaultChecked} {...props} />
    </label>
  );
}
