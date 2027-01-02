import React, { createContext, useContext, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap, ScrollTrigger, isLowPowerDevice, prefersReducedMotion } from './gsapConfig';

const LenisContext = createContext(null);

/**
 * Single global Lenis smooth-scroll instance integrated with GSAP ScrollTrigger
 * on ONE shared animation frame loop (gsap.ticker).
 *
 * - Automatically disabled when prefers-reduced-motion is active or on very low-power devices.
 * - Handles route changes cleanly (scrolls to top & refreshes ScrollTrigger).
 * - Leaves nested scrollable containers (`data-lenis-prevent`) and forms untouched.
 */
export function SmoothScrollProvider({ children }) {
  const lenisRef = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (prefersReducedMotion() || isLowPowerDevice()) {
      return undefined;
    }

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      syncTouch: false, // Preserve native touch feel on mobile/tablet
      touchMultiplier: 1.1,
      prevent: (node) => {
        if (!node) return false;
        return Boolean(
          node.closest?.('[data-lenis-prevent]') ||
            node.closest?.('.custom-scrollbar') ||
            node.tagName === 'TEXTAREA' ||
            node.tagName === 'SELECT'
        );
      },
    });

    lenisRef.current = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const raf = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Scroll to top & refresh ScrollTrigger on route navigation
  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
    const timer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 120);
    return () => clearTimeout(timer);
  }, [pathname]);

  return (
    <LenisContext.Provider value={lenisRef}>
      {children}
    </LenisContext.Provider>
  );
}

export function useLenis() {
  return useContext(LenisContext);
}
