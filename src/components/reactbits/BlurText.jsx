import React, { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../motion/gsapConfig';

/**
 * React Bits-style BlurText subtle introductory reveal.
 */
export default function BlurText({
  text,
  as: Tag = 'p',
  className = '',
  delay = 0.15,
}) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      gsap.fromTo(
        ref.current,
        { opacity: 0, y: 10, filter: 'blur(6px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 0.65,
          delay,
          ease: 'power2.out',
          clearProps: 'filter,transform',
        }
      );
    },
    { scope: ref, dependencies: [text] }
  );

  return (
    <Tag ref={ref} className={className}>
      {text}
    </Tag>
  );
}
