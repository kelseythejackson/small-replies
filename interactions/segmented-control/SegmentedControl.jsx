'use client';

import { forwardRef, useId } from 'react';
import { createSegmentedControl } from './segmented-control.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** options: [{ value, label, disabled }]. onChange receives the value. */
export const SegmentedControl = /* @__PURE__ */ forwardRef(function SegmentedControl({ legend, name, options, defaultValue = options[0]?.value, onChange, className = '', ...props }, forwardedRef) {
  const id = useId(); // radios need a shared name to work as one group
  const [node] = useEnhancer(createSegmentedControl, { onChange }, [options.map((option) => option.value).join()]);
  const ref = useMergedRefs(node, forwardedRef);
  return (
    <fieldset ref={ref} className={`reply-segmented-control ${className}`} {...props}>
      <legend className="reply-label">{legend}</legend>
      <div className="reply-segmented-control__list">
        {options.map(({ value, label, disabled }) => (
          <label key={value} className="reply-segmented-control__option">
            <input type="radio" name={name ?? id} value={value} disabled={disabled} defaultChecked={value === defaultValue} />
            <span>{label}</span>
          </label>
        ))}
        <span className="reply-segmented-control__indicator" aria-hidden="true" />
      </div>
    </fieldset>
  );
});
