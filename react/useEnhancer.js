import { useCallback, useEffect, useRef } from 'react';

/** Hands an element to one ref of either kind. Returns a function that takes it back. */
function attach(ref, el) {
  if (!ref) return () => {};
  if (typeof ref === 'function') {
    const cleanup = ref(el); // React 19 refs may return their own cleanup
    return typeof cleanup === 'function' ? cleanup : () => ref(null);
  }
  ref.current = el;
  return () => { ref.current = null; };
}

/** One ref that fills several, so the caller's ref never replaces ours. */
export function useMergedRefs(...refs) {
  const detach = useRef([]);
  return useCallback((el) => {
    detach.current.forEach((fn) => fn());
    detach.current = el ? refs.map((ref) => attach(ref, el)) : [];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, refs);
}

const isPlainObject = (value) => value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype;

/** Copies options, with each function replaced by one that calls its latest version. */
function stabilize(options, latest) {
  return Object.fromEntries(
    Object.entries(options)
      .filter(([, value]) => value !== undefined)
      .map(([key, value]) => {
        if (typeof value === 'function') return [key, (...args) => latest()?.[key]?.(...args)];
        if (isPlainObject(value)) return [key, stabilize(value, () => latest()?.[key])]; // such as validators
        return [key, value];
      }),
  );
}

/**
 * Attaches a vanilla create*() function to a React element. React owns the
 * markup and the enhancer owns behavior, so there is one implementation of each.
 *
 * Callbacks may change between renders, also inside objects. Changing another option, or `deps`,
 * recreates the enhancer.
 * Returns [ref, api], where api.current is what create*() returned.
 */
export function useEnhancer(create, options = {}, deps = []) {
  const ref = useRef(null);
  const api = useRef(null);
  const latest = useRef(options);
  useEffect(() => { latest.current = options; });

  const settings = JSON.stringify(options, (_, v) => (typeof v === 'function' ? 'fn' : v));
  useEffect(() => {
    api.current = create(ref.current, stabilize(latest.current, () => latest.current));
    return () => {
      api.current?.destroy();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [create, settings, ...deps]);

  return [ref, api];
}
