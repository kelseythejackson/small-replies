'use client';

import { forwardRef } from 'react';

export const Button = /* @__PURE__ */ forwardRef(function Button({ quiet = false, danger = false, className = '', type = 'button', ...props }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={`reply-button ${quiet ? 'reply-button--quiet' : ''} ${danger ? 'reply-button--danger' : ''} ${className}`}
      {...props}
    />
  );
});
