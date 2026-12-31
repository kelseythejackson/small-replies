'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { createAutosaveStatus } from './autosave-status.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/**
 * Saves `value` whenever it changes. Keep an object the same between renders
 * (useState or useMemo), because a new object counts as a change.
 */
export const AutosaveStatus = /* @__PURE__ */ forwardRef(function AutosaveStatus({ value, save, onError, delay, warnOnLeave, messages, controls, className = '', ...props }, forwardedRef) {
  const [node, api] = useEnhancer(createAutosaveStatus, { save, onError, delay, warnOnLeave, messages });
  const ref = useMergedRefs(node, forwardedRef);
  const last = useRef(value);
  useEffect(() => {
    if (Object.is(last.current, value)) return;
    last.current = value;
    api.current?.change(value);
  }, [api, value]);
  useImperativeHandle(controls, () => ({ flush: () => api.current?.flush() }), [api]);
  return (
    <div ref={ref} className={`reply-autosave-status ${className}`} {...props}>
      <span className="reply-autosave-status__icon" aria-hidden="true" />
      <span className="reply-autosave-status__text" />
      <button type="button" className="reply-autosave-status__retry" hidden />
    </div>
  );
});
