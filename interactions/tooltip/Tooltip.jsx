'use client';

import { cloneElement } from 'react';
import { createTooltip } from './tooltip.js';
import { useEnhancer } from '../../react/useEnhancer.js';

/** Wraps one focusable element that accepts a ref. */
export function Tooltip({ text, placement, delay, children }) {
  const [ref] = useEnhancer(createTooltip, { text, placement, delay });
  return cloneElement(children, { ref });
}
