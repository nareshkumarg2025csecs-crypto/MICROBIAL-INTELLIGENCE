import React from 'react';

/**
 * React Bits-style DotGrid subtle scientific backdrop pattern.
 */
export default function DotGridBackdrop({ className = '', dotColor = 'rgba(15, 41, 66, 0.08)', size = 22 }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage: `radial-gradient(${dotColor} 1px, transparent 1px)`,
        backgroundSize: `${size}px ${size}px`,
      }}
    />
  );
}
