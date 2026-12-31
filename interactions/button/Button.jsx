'use client';

import { forwardRef } from 'react';

export const Button = forwardRef(function Button({ quiet = false, className = '', type = 'button', ...props }, ref) {
  return (
    <button
      ref={ref}
      type={type}
      className={`reply-button ${quiet ? 'reply-button--quiet' : ''} ${className}`}
      {...props}
    />
  );
});
