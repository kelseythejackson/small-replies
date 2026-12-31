'use client';

import { forwardRef, useId } from 'react';
import { createValidatedForm } from './validated-form.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

/** `error` is the message shown when a browser rule fails. */
export const Field = /* @__PURE__ */ forwardRef(function Field({ label, error, ...props }, ref) {
  const id = useId();
  return (
    <div className="reply-field">
      <label className="reply-label" htmlFor={id}>{label}</label>
      <div className="reply-field__control">
        <input ref={ref} id={id} className="reply-input" data-reply-error={error} {...props} />
      </div>
      <div className="reply-field__error"><span /></div>
    </div>
  );
});

/**
 * If `onSubmit` returns a promise, a LoadingButton with type="submit" shows the progress.
 * Pass `fieldsKey` when fields are added or removed, so they get picked up.
 */
export const ValidatedForm = /* @__PURE__ */ forwardRef(function ValidatedForm({ validators = {}, onSubmit, onError, messages, fieldsKey, children, ...props }, forwardedRef) {
  const [node] = useEnhancer(createValidatedForm, { validators, onSubmit, onError, messages }, [fieldsKey]);
  const ref = useMergedRefs(node, forwardedRef);
  return <form ref={ref} {...props}>{children}</form>;
});
