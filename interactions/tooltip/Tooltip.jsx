'use client';

import { cloneElement, version } from 'react';
import { createTooltip } from './tooltip.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

// React 19 moved an element's ref into its props. Reading the wrong one warns.
const refOf = (element) => (parseInt(version, 10) >= 19 ? element.props.ref : element.ref);

/** Wraps one focusable element that accepts a ref. The element keeps its own ref too. */
export function Tooltip({ text, placement, delay, children }) {
  const [node] = useEnhancer(createTooltip, { text, placement, delay });
  const ref = useMergedRefs(node, refOf(children));
  return cloneElement(children, { ref });
}
