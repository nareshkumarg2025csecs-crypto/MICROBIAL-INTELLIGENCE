import React, { useRef, useState } from 'react';
import { prefersReducedMotion } from '../../motion/gsapConfig';

/**
 * React Bits-style TiltedCard with subtle, scientifically restrained 3D perspective tilt.
 * Disabled automatically on touch devices & prefers-reduced-motion.
 */
export default function TiltedCard({
  children,
  className = '',
  maxTilt = 4.5,
}) {
  const ref = useRef(null);
  const [style, setStyle] = useState({});

  const handleMove = (e) => {
    if (prefersReducedMotion() || !ref.current) return;
    if (window.matchMedia && !window.matchMedia('(pointer: fine)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotY = (px - 0.5) * maxTilt * 2;
    const rotX = (0.5 - py) * maxTilt * 2;
    setStyle({
      transform: `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.01,1.01,1.01)`,
      transition: 'transform 140ms ease-out',
    });
  };

  const handleLeave = () => {
    setStyle({
      transform: 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)',
      transition: 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
    });
  };

  return (
    <div
      ref={ref}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={style}
      className={`will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
