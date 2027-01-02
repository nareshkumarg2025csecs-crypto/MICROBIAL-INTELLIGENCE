import React from 'react';

/**
 * React Bits-style ShinyText for restrained scientific accent labels.
 */
export default function ShinyText({ children, className = '' }) {
  return <span className={`v3-shiny-text ${className}`}>{children}</span>;
}
