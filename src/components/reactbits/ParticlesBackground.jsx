import React, { useEffect, useRef } from 'react';
import { isLowPowerDevice, prefersReducedMotion } from '../../motion/gsapConfig';

/**
 * Lightweight HTML5 Canvas molecular-network particle backdrop.
 * - No WebGL overhead.
 * - Pauses automatically when tab is hidden or scrolled off-screen.
 * - Renders nothing for reduced-motion / low-power devices.
 */
export default function ParticlesBackground({ className = '', density = 28, color = '13, 148, 136' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (prefersReducedMotion() || isLowPowerDevice()) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = null;
    let width = 0;
    let height = 0;
    let visible = true;
    const count = window.innerWidth < 768 ? Math.min(density, 14) : density;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * (width || 800),
      y: Math.random() * (height || 400),
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.8 + 1.1,
    }));

    const draw = () => {
      if (!visible || document.hidden) {
        rafId = requestAnimationFrame(draw);
        return;
      }
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${color}, 0.28)`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(${color}, ${(1 - dist / 130) * 0.13})`;
            ctx.lineWidth = 0.75;
            ctx.stroke();
          }
        }
      }
      rafId = requestAnimationFrame(draw);
    };

    const obs = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0.05 }
    );
    obs.observe(canvas);
    window.addEventListener('resize', resize, { passive: true });
    rafId = requestAnimationFrame(draw);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      obs.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [density, color]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
