import React, { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../motion/gsapConfig';

/**
 * React Bits-style SplitText word reveal powered by GSAP.
 * Accessible: preserves full readable text for screen readers, respects reduced motion.
 */
export default function SplitText({
  text,
  as: Tag = 'h1',
  className = '',
  delay = 0.05,
  stagger = 0.045,
}) {
  const ref = useRef(null);
  const words = String(text || '').split(' ');

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      const targets = ref.current.querySelectorAll('[data-split-word]');
      gsap.fromTo(
        targets,
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger,
          delay,
          ease: 'power3.out',
          clearProps: 'transform',
        }
      );
    },
    { scope: ref, dependencies: [text] }
  );

  return (
    <Tag ref={ref} className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block overflow-hidden align-bottom"
          aria-hidden="true"
        >
          <span data-split-word className="inline-block will-change-transform">
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        </span>
      ))}
    </Tag>
  );
}
