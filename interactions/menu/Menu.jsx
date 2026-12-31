'use client';

import { forwardRef } from 'react';
import { createMenu } from './menu.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** items: [{ value, label, disabled }] */
export const Menu = /* @__PURE__ */ forwardRef(function Menu({ label, items, onSelect, align, className = '', ...props }, forwardedRef) {
  const [node] = useEnhancer(createMenu, { onSelect, align }, [items.map((item) => item.value).join()]);
  const ref = useMergedRefs(node, forwardedRef);
  return (
    <div ref={ref} className={`reply-menu ${className}`} {...props}>
      <button type="button" className="reply-button reply-button--quiet reply-menu__trigger">{label}</button>
      <div className="reply-menu__list">
        {items.map((item) => (
          <button key={item.value} type="button" className="reply-menu__item" data-value={item.value} disabled={item.disabled}>
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
});
