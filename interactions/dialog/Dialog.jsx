'use client';

import { forwardRef, useEffect, useId, useLayoutEffect } from 'react';
import { createDialog } from './dialog.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

// React warns about layout effects on the server, where there is no dialog to close.
const useBrowserLayoutEffect = typeof document === 'undefined' ? useEffect : useLayoutEffect;

/** Your app owns `open`, so set it to false in onClose. Without a title, pass aria-label. */
export const Dialog = /* @__PURE__ */ forwardRef(function Dialog({ open = false, title, onClose, closeOnBackdrop, children, className = '', ...props }, forwardedRef) {
  const [node, api] = useEnhancer(createDialog, { onClose, closeOnBackdrop });
  const ref = useMergedRefs(node, forwardedRef);
  const titleId = useId();
  useEffect(() => {
    if (open) api.current.open();
    else api.current.close();
  }, [open, api]);
  // Removed while open: close it while it is still in the page, or focus is lost.
  useBrowserLayoutEffect(() => {
    const dialog = node.current;
    return () => {
      if (!dialog.open) return;
      api.current?.destroy();
      dialog.close();
    };
  }, [node, api]);
  return (
    <dialog ref={ref} className={`reply-dialog ${className}`} aria-labelledby={title ? titleId : undefined} {...props}>
      {title && <h2 id={titleId} className="reply-dialog__title">{title}</h2>}
      {children}
    </dialog>
  );
});
