'use client';

import { createContext, useContext, useEffect, useMemo, useRef } from 'react';
import { createToaster } from './toast.js';

const ToastContext = createContext(null);

/** Wrap the app once, then call useToast() anywhere inside it. */
export function ToastProvider({ label, max, children }) {
  const toaster = useRef(null);
  useEffect(() => {
    toaster.current = createToaster({ label, max });
    return () => toaster.current.destroy();
  }, [label, max]);

  const api = useMemo(() => ({
    show: (toast) => toaster.current?.show(toast),
    success: (message, options) => toaster.current?.success(message, options),
    error: (message, options) => toaster.current?.error(message, options),
  }), []);
  return <ToastContext.Provider value={api}>{children}</ToastContext.Provider>;
}

export function useToast() {
  const toast = useContext(ToastContext);
  if (!toast) throw new Error('useToast() needs a <ToastProvider> above it.');
  return toast;
}
