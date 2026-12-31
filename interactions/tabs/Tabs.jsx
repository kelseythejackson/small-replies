'use client';

import { createTabs } from './tabs.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/** items: [{ id, label, content }] */
export function Tabs({ items, label, onChange, className = '', ...props }) {
  const ids = items.map((item) => item.id).join();
  const [ref] = useEnhancer(createTabs, { onChange }, [ids]);
  return (
    <div ref={ref} className={`reply-tabs ${className}`} {...props}>
      <div className="reply-tabs__list" aria-label={label}>
        {items.map((item) => <button key={item.id} type="button" className="reply-tabs__tab">{item.label}</button>)}
        <span className="reply-tabs__indicator" aria-hidden="true" />
      </div>
      {items.map((item) => <div key={item.id} className="reply-tabs__panel">{item.content}</div>)}
    </div>
  );
}
