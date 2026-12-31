'use client';

import { flushSync } from 'react-dom';
import { createReorderableList } from './reorderable-list.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/**
 * const { ref, move } = useReorderableList((from, to) => setItems(reordered(items, from, to)));
 * The function has to change the order in the state. Items need stable keys.
 */
export function useReorderableList(onMove, { messages } = {}) {
  // flushSync: React has to change the DOM between the two measurements.
  const [ref, api] = useEnhancer(createReorderableList, {
    mutate: (from, to) => { flushSync(() => { onMove(from, to); }); },
    messages,
  });
  return { ref, move: (from, to) => api.current?.move(from, to) };
}
