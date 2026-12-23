import React, { useRef } from 'react';
import { gsap, useGSAP, prefersReducedMotion } from '../../motion/gsapConfig';

/**
 * React Bits-style scroll-triggered content entrance using GSAP ScrollTrigger.
 * Uses gsap.matchMedia() for lighter motion on smaller screens.
 */
export default function AnimatedContent({
  children,
  className = '',
  delay = 0,
  distance = 20,
  immediate = false,
}) {
  const ref = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !ref.current) return;
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: '(min-width: 768px)',
          isMobile: '(max-width: 767px)',
        },
        (context) => {
          const { isMobile } = context.conditions;
          const yOffset = isMobile ? Math.min(distance, 12) : distance;
          const vars = {
            y: 0,
            opacity: 1,
            duration: isMobile ? 0.4 : 0.58,
            delay,
            ease: 'power3.out',
            clearProps: 'transform',
          };
          if (!immediate) {
            vars.scrollTrigger = {
              trigger: ref.current,
              start: 'top 88%',
              once: true,
            };
          }
          gsap.fromTo(ref.current, { y: yOffset, opacity: 0 }, vars);
        }
      );

      return () => mm.revert();
    },
    { scope: ref }
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
