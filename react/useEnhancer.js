import { useEffect, useRef } from 'react';

/**
 * Attaches a vanilla create*() function to a React element. React owns the
 * markup and the enhancer owns behavior, so there is one implementation of each.
 *
 * Callbacks may change between renders. Changing another option, or `deps`,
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
    const stable = Object.fromEntries(
      Object.entries(latest.current)
        .filter(([, value]) => value !== undefined)
        .map(([key, value]) => [
          key,
          typeof value === 'function' ? (...args) => latest.current[key]?.(...args) : value,
        ]),
    );
    api.current = create(ref.current, stable);
    return () => {
      api.current?.destroy();
      api.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [create, settings, ...deps]);

  return [ref, api];
}
