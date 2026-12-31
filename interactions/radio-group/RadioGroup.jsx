'use client';

import { forwardRef, useId } from 'react';

/** options: [{ value, label, disabled }]. onChange receives the value. */
export const RadioGroup = /* @__PURE__ */ forwardRef(function RadioGroup({ legend, name, options, defaultValue, onChange, className = '', ...props }, ref) {
  const id = useId(); // radios need a shared name to work as one group
  return (
    <fieldset ref={ref} className={`reply-radio-group ${className}`} {...props}>
      <legend className="reply-label">{legend}</legend>
      {options.map(({ value, label, disabled }) => (
        <label key={value} className="reply-radio-row">
          <input type="radio" className="reply-radio" name={name ?? id} value={value} disabled={disabled} defaultChecked={value === defaultValue} onChange={() => onChange?.(value)} />
          {label}
        </label>
      ))}
    </fieldset>
  );
});
