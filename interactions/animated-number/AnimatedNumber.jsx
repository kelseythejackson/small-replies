'use client';

import { useEffect, useState } from 'react';
import { createAnimatedNumber } from './animated-number.js';
import { useEnhancer } from '../../react/useEnhancer.js';

export function AnimatedNumber({ value, format, className = '', ...props }) {
  const [initial] = useState(value);
  const [ref, api] = useEnhancer(createAnimatedNumber, { value: initial, format });
  useEffect(() => { api.current?.set(value); }, [api, value]);
  return <span ref={ref} className={`reply-animated-number ${className}`} {...props} />;
}
