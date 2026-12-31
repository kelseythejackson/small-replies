'use client';

import { createCheckboxGroup } from './checkbox-group.js';
import { useEnhancer } from '../../react/useEnhancer.js';

export function Checkbox({ children, ...props }) {
  return (
    <label className="reply-checkbox-row">
      <input type="checkbox" className="reply-checkbox" {...props} />
      {children}
    </label>
  );
}

/** options: [{ value, label }]. onChange receives the checked values. */
export function CheckboxGroup({ legend, allLabel = 'Select all', name, options, defaultValue = [], onChange }) {
  const [ref] = useEnhancer(createCheckboxGroup, { onChange }, [options.map((o) => o.value).join()]);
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
}
