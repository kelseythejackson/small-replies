'use client';

import { useId } from 'react';
import { createValidatedForm } from './validated-form.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/** `error` is the message shown when a browser rule fails. */
export function Field({ label, error, ...props }) {
  const id = useId();
  return (
    <div className="reply-field">
      <label className="reply-label" htmlFor={id}>{label}</label>
      <div className="reply-field__control">
        <input id={id} className="reply-input" data-reply-error={error} {...props} />
      </div>
      <div className="reply-field__error"><span /></div>
    </div>
  );
}

/** Pass `fieldsKey` when fields are added or removed, so they get picked up. */
export function ValidatedForm({ validators = {}, onSubmit, fieldsKey, children, ...props }) {
  const [ref] = useEnhancer(createValidatedForm, { validators, onSubmit }, [fieldsKey]);
  return <form ref={ref} {...props}>{children}</form>;
}
