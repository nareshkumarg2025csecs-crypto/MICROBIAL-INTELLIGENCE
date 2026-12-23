import React, { useRef, useState } from 'react';
import { Dna } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../../motion/gsapConfig';

/**
 * Scroll-linked scientific image container with subtle parallax motion,
 * mask reveal, lazy loading, and graceful fallback if an asset is missing.
 */
export default function ParallaxMedia({
  src,
  alt,
  caption,
  aspectClass = 'aspect-[16/10]',
  className = '',
  eager = false,
  children,
}) {
  const wrapRef = useRef(null);
  const imgRef = useRef(null);
  const [failed, setFailed] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !wrapRef.current || !imgRef.current) return;
      gsap.fromTo(
        imgRef.current,
        { scale: 1.07, yPercent: -3 },
        {
          scale: 1.02,
          yPercent: 3,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    },
    { scope: wrapRef }
  );

  return (
    <figure
      ref={wrapRef}
      className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-[#0F2942] ${aspectClass} ${className}`}
    >
      {!failed && src ? (
        <img
          ref={imgRef}
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          onError={() => setFailed(true)}
          className="h-full w-full object-cover transition-transform duration-700 ease-out will-change-transform group-hover:scale-[1.04]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#091a2b] via-[#0f2942] to-[#0f766e]/80 text-teal-200/80">
          <Dna className="h-12 w-12" strokeWidth={1.3} />
        </div>
      )}
      {children}
      {caption && (
        <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#081829]/85 via-[#081829]/45 to-transparent px-4 pb-3 pt-8 text-[11px] font-medium text-slate-100">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
