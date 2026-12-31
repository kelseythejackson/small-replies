'use client';

import { forwardRef, useEffect, useId } from 'react';
import { createPasswordField } from './password-field.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/** Works alone or in a ValidatedForm. `ref` and other props go to the input. */
export const PasswordField = /* @__PURE__ */ forwardRef(function PasswordField({ label, rules = [], error, reveal = true, messages, ...props }, forwardedRef) {
  const id = useId();
  const [ref, api] = useEnhancer(createPasswordField, { messages }, [JSON.stringify(rules.map(({ pattern }) => pattern)), reveal]);
  useEffect(() => { api.current?.update(); }, [api, props.value]);
  return (
    <div ref={ref} className="reply-password-field reply-field">
      <label className="reply-label" htmlFor={id}>{label}</label>
      <div className="reply-password-field__control reply-field__control">
        <input ref={forwardedRef} id={id} className="reply-input" autoComplete="new-password" data-reply-error={error} {...props} type="password" />
        {reveal && <button type="button" className="reply-password-field__reveal" />}
      </div>
      {rules.length > 0 && (
        <ul className="reply-password-field__rules">
          {rules.map(({ label: text, pattern }) => <li key={pattern} data-reply-rule={pattern}><span>{text}</span></li>)}
        </ul>
      )}
      <div className="reply-field__error"><span /></div>
    </div>
  );
});
