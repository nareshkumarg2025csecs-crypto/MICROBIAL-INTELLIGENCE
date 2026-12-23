import React, { useEffect, useState } from 'react';

/**
 * Crisp 2px scroll-progress bar along the very top of the viewport.
 */
export default function ScrollProgressBar() {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let ticking = false;
    const update = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setPct(docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0);
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent">
      <div
        className="h-full bg-gradient-to-r from-[#0F2942] via-[#0D9488] to-[#0284C7] transition-[width] duration-75"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
