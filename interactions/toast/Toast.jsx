'use client';

import { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { createToaster } from './toast.js';

const ToastContext = /* @__PURE__ */ createContext(null);

/** Wrap the app once, then call useToast() anywhere inside it. */
export function ToastProvider({ max, messages, children }) {
  const toaster = useRef(null);
  const texts = JSON.stringify(messages); // a new object with the same texts changes nothing
  useEffect(() => {
    toaster.current = createToaster({ max, messages: texts && JSON.parse(texts) });
    return () => toaster.current.destroy();
  }, [max, texts]);

  const api = useMemo(() => ({
    show: (toast) => toaster.current?.show(toast),
    success: (message, options) => toaster.current?.success(message, options),
    error: (message, options) => toaster.current?.error(message, options),
    promise: (work, options) => toaster.current?.promise(work, options),
  }), []);
  return <ToastContext.Provider value={api}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error('useToast() needs a <ToastProvider> above it.');
  return toast;
}
