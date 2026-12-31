'use client';

import { forwardRef, useEffect, useState } from 'react';
import { createAnimatedNumber } from './animated-number.js';
import { useEnhancer, useMergedRefs } from '../../react/useEnhancer.js';

export const AnimatedNumber = /* @__PURE__ */ forwardRef(function AnimatedNumber({ value, format, className = '', ...props }, forwardedRef) {
  const [initial] = useState(value);
  const [node, api] = useEnhancer(createAnimatedNumber, { value: initial, format });
  const ref = useMergedRefs(node, forwardedRef);
  useEffect(() => { api.current?.set(value); }, [api, value]);
  return <span ref={ref} className={`reply-animated-number ${className}`} {...props} />;
});
