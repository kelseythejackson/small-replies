'use client';

import { forwardRef } from 'react';
import { createCheckboxGroup } from './checkbox-group.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

export const Checkbox = /* @__PURE__ */ forwardRef(function Checkbox({ children, ...props }, ref) {
  return (
    <label className="reply-checkbox-row">
      <input ref={ref} type="checkbox" className="reply-checkbox" {...props} />
      {children}
    </label>
  );
});

/** options: [{ value, label }]. onChange receives the checked values. */
export const CheckboxGroup = /* @__PURE__ */ forwardRef(function CheckboxGroup({ legend, allLabel = 'Select all', name, options, defaultValue = [], onChange }, forwardedRef) {
  const [node] = useEnhancer(createCheckboxGroup, { onChange }, [options.map((o) => o.value).join()]);
  const ref = useMergedRefs(node, forwardedRef);
  return (
    <fieldset ref={ref} className="reply-checkbox-group">
      <legend className="reply-label">{legend}</legend>
      <Checkbox data-reply-parent="">{allLabel}</Checkbox>
      {options.map((option) => (
        <Checkbox key={option.value} name={name} value={option.value} defaultChecked={defaultValue.includes(option.value)}>
          {option.label}
        </Checkbox>
      ))}
    </fieldset>
  );
});
