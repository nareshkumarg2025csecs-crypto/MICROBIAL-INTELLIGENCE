import React, { useRef, useState } from 'react';
import { prefersReducedMotion } from '../../motion/gsapConfig';

/**
 * React Bits-style SpotlightCard with restrained medical-blue/teal radial hover light.
 * Zero heavy JS animation loops — pure CSS compositor-friendly position update.
 */
export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(13, 148, 136, 0.09)',
}) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ x: 0, y: 0, opacity: 0 });

  const handleMove = (e) => {
    if (prefersReducedMotion() || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      opacity: 1,
    });
  };

  const handleLeave = () => {
    setPos((prev) => ({ ...prev, opacity: 0 }));
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className={`relative overflow-hidden rounded-xl border border-slate-200 bg-white transition-all duration-200 hover:border-teal-300/80 hover:shadow-[0_8px_24px_rgba(15,41,66,0.07)] ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity: pos.opacity,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 68%)`,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
