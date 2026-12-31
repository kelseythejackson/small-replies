'use client';

import { forwardRef, useState } from 'react';
import { createAccordion } from './accordion.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** items: [{ id, title, content }]. Set headingLevel to fit the page outline. onChange receives the id, and defaultOpen takes one or a list. */
export const Accordion = /* @__PURE__ */ forwardRef(function Accordion({ items, single = false, defaultOpen, headingLevel = 3, onChange, className = '', ...props }, forwardedRef) {
  const [initial] = useState(() => [defaultOpen].flat().slice(0, single ? 1 : undefined));
  const ids = items.map((item) => item.id).join();
  const [node] = useEnhancer(createAccordion, { single, onChange }, [ids]);
  const ref = useMergedRefs(node, forwardedRef);
  const Heading = `h${headingLevel}`;
  return (
    <div ref={ref} className={`reply-accordion ${className}`} {...props}>
      {items.map((item) => (
        <div key={item.id} className="reply-accordion__item">
          <Heading className="reply-accordion__heading">
            <button type="button" className="reply-accordion__trigger" data-value={item.id} aria-expanded={initial.includes(item.id)}>{item.title}</button>
          </Heading>
          <div className="reply-accordion__panel" data-open={initial.includes(item.id)}>
            <div className="reply-accordion__content"><div>{item.content}</div></div>
          </div>
        </div>
      ))}
    </div>
  );
});
