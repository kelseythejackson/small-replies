'use client';

import { forwardRef, useEffect } from 'react';
import { createConnectionStatus } from './connection-status.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** Follows the browser by itself. Pass `online` when your own requests know better. */
export const ConnectionStatus = /* @__PURE__ */ forwardRef(function ConnectionStatus({ online, delay, backFor, onChange, messages, className = '', ...props }, forwardedRef) {
  const [node, api] = useEnhancer(createConnectionStatus, { delay, backFor, onChange, messages });
  const ref = useMergedRefs(node, forwardedRef);
  useEffect(() => { if (online !== undefined) api.current?.set(online); }, [api, online]);
  return (
    <div ref={ref} className={`reply-connection-status ${className}`} {...props}>
      <p className="reply-connection-status__text" />
    </div>
  );
});
