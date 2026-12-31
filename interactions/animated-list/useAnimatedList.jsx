'use client';

import { useCallback } from 'react';
import { flushSync } from 'react-dom';
import { createAnimatedList } from './animated-list.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/**
 * const { ref, update, remove } = useAnimatedList();
 * update(() => setItems(next));
 * remove(event.currentTarget.closest('li'), () => setItems(without(id)));
 * Items need stable keys.
 */
export function useAnimatedList() {
  const [ref, api] = useEnhancer(createAnimatedList);
  // flushSync: React has to change the DOM between the two measurements.
  const update = useCallback((setState) => api.current?.update(() => flushSync(setState)), [api]);
  const remove = useCallback(
    (element, setState, options) => api.current?.remove(element, { ...options, mutate: () => flushSync(setState) }),
    [api],
  );
  return { ref, update, remove };
}
