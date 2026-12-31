'use client';

import { forwardRef, useId } from 'react';
import { createCharacterCounter } from './character-counter.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/** `ring` also shows the length as a ring that fills. `ref` and other props go to the textarea. */
export const CharacterCounter = /* @__PURE__ */ forwardRef(function CharacterCounter({ label, max = 140, warnAt, messages, ring = false, rows = 3, ...props }, forwardedRef) {
  const id = useId();
  const [ref] = useEnhancer(createCharacterCounter, { max, warnAt, messages });
  return (
    <div ref={ref} className="reply-character-counter">
      <label className="reply-label" htmlFor={id}>{label}</label>
      <textarea ref={forwardedRef} id={id} className="reply-input" rows={rows} {...props} />
      <div className="reply-character-counter__status">
        <span className="reply-character-counter__text" />
        {ring && (
          <svg className="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="10" cy="10" r="8" /><circle cx="10" cy="10" r="8" pathLength="100" />
          </svg>
        )}
      </div>
    </div>
  );
});
