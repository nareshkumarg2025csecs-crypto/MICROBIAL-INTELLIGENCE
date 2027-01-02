import React from 'react';
import CountUp from 'react-countup';
import { prefersReducedMotion } from '../../motion/gsapConfig';

/**
 * Animated numeric metric backed by react-countup.
 * Only animates real numeric values; preserves strings like "2010–2025" untouched.
 */
export default function CountUpMetric({ value, suffix = '', prefix = '', duration = 1.1 }) {
  const reduced = prefersReducedMotion();
  const isNumeric = typeof value === 'number' && Number.isFinite(value);

  if (!isNumeric || reduced) {
    return (
      <span>
        {prefix}
        {isNumeric ? value.toLocaleString() : value}
        {suffix}
      </span>
    );
  }

  return (
    <CountUp
      end={value}
      duration={duration}
      separator=","
      prefix={prefix}
      suffix={suffix}
      enableScrollSpy
      scrollSpyOnce
    />
  );
}
