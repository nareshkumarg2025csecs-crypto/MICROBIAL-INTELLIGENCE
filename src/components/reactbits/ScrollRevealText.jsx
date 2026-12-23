import React, { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../motion/gsapConfig';

/**
 * Vitalis-inspired scroll-linked word-by-word opacity reveal.
 * Keeps copy readable at all times (starts at subtle muted ink, illuminates smoothly to full opacity).
 * Under prefers-reduced-motion, displays immediately at full opacity.
 */
export default function ScrollRevealText({
  text,
  as: Tag = 'p',
  className = '',
}) {
  const ref = useRef(null);
  const words = String(text || '').split(' ');

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      const targets = ref.current.querySelectorAll('[data-rv-word]');
      gsap.fromTo(
        targets,
        { opacity: 0.22 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.08,
          scrollTrigger: {
            trigger: ref.current,
            start: 'top 84%',
            end: 'bottom 48%',
            scrub: 0.4,
          },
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
          data-rv-word
          className="inline-block"
          aria-hidden="true"
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </Tag>
  );
}
