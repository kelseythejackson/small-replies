'use client';

import { forwardRef, useState } from 'react';
import { createTabs } from './tabs.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** items: [{ id, label, content }]. onChange receives the id, and defaultTab takes one. */
export const Tabs = /* @__PURE__ */ forwardRef(function Tabs({ items, label, defaultTab, onChange, className = '', ...props }, forwardedRef) {
  const [initial] = useState(defaultTab);
  const ids = items.map((item) => item.id).join();
  const [node] = useEnhancer(createTabs, { onChange }, [ids]);
  const ref = useMergedRefs(node, forwardedRef);
  return (
    <div ref={ref} className={`reply-tabs ${className}`} {...props}>
      <div className="reply-tabs__list" aria-label={label}>
        {items.map((item) => <button key={item.id} type="button" className="reply-tabs__tab" data-value={item.id} aria-selected={initial === undefined ? undefined : item.id === initial}>{item.label}</button>)}
        <span className="reply-tabs__indicator" aria-hidden="true" />
      </div>
      {items.map((item) => <div key={item.id} className="reply-tabs__panel">{item.content}</div>)}
    </div>
  );
});
