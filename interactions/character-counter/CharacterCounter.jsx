'use client';

import { useId } from 'react';
import { createCharacterCounter } from './character-counter.js';
import { useEnhancer } from '../../react/useEnhancer.js';

export function CharacterCounter({ label, max = 140, warnAt, rows = 3, ...props }) {
  const id = useId();
  const [ref] = useEnhancer(createCharacterCounter, { max, warnAt });
  return (
    <div ref={ref} className="reply-character-counter">
      <label className="reply-label" htmlFor={id}>{label}</label>
      <textarea id={id} className="reply-input" rows={rows} {...props} />
      <div className="reply-character-counter__status">
        <span className="reply-character-counter__text" />
        <svg className="reply-character-counter__ring" viewBox="0 0 20 20" aria-hidden="true">
          <circle cx="10" cy="10" r="8" /><circle cx="10" cy="10" r="8" pathLength="100" />
        </svg>
      </div>
    </div>
  );
}
