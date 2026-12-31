'use client';

import { forwardRef, useEffect, useState } from 'react';
import { createNotificationBadge } from './notification-badge.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** Put it inside a button or link, so its text becomes part of that name. */
export const NotificationBadge = /* @__PURE__ */ forwardRef(function NotificationBadge({ count, max, messages, className = '', ...props }, forwardedRef) {
  const [initial] = useState(count);
  const [node, api] = useEnhancer(createNotificationBadge, { count: initial, max, messages });
  const ref = useMergedRefs(node, forwardedRef);
  useEffect(() => { api.current?.set(count); }, [api, count]);
  return <span ref={ref} className={`reply-notification-badge ${className}`} hidden={!initial} {...props} />;
});
