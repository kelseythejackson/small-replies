'use client';

import { useState } from 'react';
import { createAccordion } from './accordion.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/** items: [{ id, title, content }]. Set headingLevel to fit the page outline. */
export function Accordion({ items, single = false, defaultOpen, headingLevel = 3, onToggle, className = '', ...props }) {
  const [initial] = useState(defaultOpen);
  const ids = items.map((item) => item.id).join();
  const [ref] = useEnhancer(createAccordion, { single, onToggle }, [ids]);
  const Heading = `h${headingLevel}`;
  return (
    <div ref={ref} className={`reply-accordion ${className}`} {...props}>
      {items.map((item) => (
        <div key={item.id} className="reply-accordion__item">
          <Heading className="reply-accordion__heading">
            <button type="button" className="reply-accordion__trigger" aria-expanded={item.id === initial}>{item.title}</button>
          </Heading>
          <div className="reply-accordion__panel" data-open={item.id === initial}>
            <div className="reply-accordion__content"><div>{item.content}</div></div>
          </div>
        </div>
      ))}
    </div>
  );
}
