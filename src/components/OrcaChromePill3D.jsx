import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '../motion/gsapConfig';

/**
 * Glossy 3D chrome/glass capsule + orbiting satellite orb with subtle
 * Red / Cyan RGB chromatic aberration edge refraction (Pay-with-Orca hero centerpiece).
 */
export default function OrcaChromePill3D({ className = '' }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let width = 0;
    let height = 0;
    const reduced = prefersReducedMotion();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(240, rect.width);
      height = Math.max(240, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 2;
      pointerRef.current.tx = Math.max(-1, Math.min(1, nx));
      pointerRef.current.ty = Math.max(-1, Math.min(1, ny));
    };

    const onPointerLeave = () => {
      pointerRef.current.tx = 0;
      pointerRef.current.ty = 0;
    };

    const drawCapsulePath = (cx, cy, len, rad) => {
      const half = len / 2;
      ctx.beginPath();
      ctx.roundRect(cx - half - rad, cy - rad, len + rad * 2, rad * 2, rad);
    };

    const renderFrame = (timeMs) => {
      const t = reduced ? 0 : timeMs * 0.001;
      const scrollNorm = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.5);
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.08;
      p.y += (p.ty - p.y) * 0.08;

      ctx.clearRect(0, 0, width, height);

      const minDim = Math.min(width, height);
      const cx = width * 0.52 + p.x * 10;
      const cy = height * 0.48 + (reduced ? 0 : Math.sin(t * 1.15) * 6) + p.y * 8;
      const angle = -0.64 + scrollNorm * 0.16 + p.x * 0.06;
      const rad = minDim * 0.21;
      const len = minDim * 0.29;

      // Ground contact shadow on matte gray canvas
      const shadowY = Math.min(height * 0.88, cy + minDim * 0.34);
      const shGrad = ctx.createRadialGradient(cx, shadowY, 4, cx, shadowY, minDim * 0.33);
      shGrad.addColorStop(0, 'rgba(0, 0, 0, 0.24)');
      shGrad.addColorStop(0.55, 'rgba(0, 0, 0, 0.09)');
      shGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(cx, shadowY);
      ctx.scale(1.5, 0.26);
      ctx.translate(-cx, -shadowY);
      ctx.fillStyle = shGrad;
      ctx.beginPath();
      ctx.arc(cx, shadowY, minDim * 0.33, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Main Tilted Chromatic Chrome/Glass Capsule
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);

      // Left / Top Red-Magenta Chromatic Aberration Edge Halo
      drawCapsulePath(-4.5, -3.5, len, rad + 5);
      ctx.fillStyle = 'rgba(244, 63, 128, 0.65)';
      ctx.fill();

      // Right / Bottom Cyan-Blue Chromatic Aberration Edge Halo
      drawCapsulePath(5.5, 3.5, len, rad + 5);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.72)';
      ctx.fill();

      // Main Chrome Body Clip
      ctx.save();
      drawCapsulePath(0, 0, len, rad);
      ctx.clip();

      const bodyGrad = ctx.createLinearGradient(-len, -rad, len, rad * 1.15);
      bodyGrad.addColorStop(0, '#f4f7fb');
      bodyGrad.addColorStop(0.24, '#ffffff');
      bodyGrad.addColorStop(0.46, '#90b6c8');
      bodyGrad.addColorStop(0.65, '#3b4a56');
      bodyGrad.addColorStop(0.84, '#d3c2d8');
      bodyGrad.addColorStop(1, '#1a202c');
      ctx.fillStyle = bodyGrad;
      ctx.fillRect(-len - rad - 10, -rad - 10, len + rad * 2 + 20, rad * 2 + 20);

      // Glossy Liquid Specular Reflection Band
      const specShift = Math.sin(t * 0.9 + p.x) * 14;
      const specGrad = ctx.createLinearGradient(0, -rad, 0, rad * 0.45);
      specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      specGrad.addColorStop(0.38, 'rgba(224, 248, 255, 0.65)');
      specGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = specGrad;
      ctx.beginPath();
      ctx.ellipse(specShift, -rad * 0.38, (len + rad * 1.6) * 0.48, rad * 0.46, 0, 0, Math.PI * 2);
      ctx.fill();

      // Crisp Center Capsule Split Seam
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -rad);
      ctx.lineTo(0, rad);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(1.6, -rad);
      ctx.lineTo(1.6, rad);
      ctx.stroke();

      ctx.restore();

      // Crisp Outer Specular Rim
      drawCapsulePath(0, 0, len, rad);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // Orbiting Obsidian-Chrome Satellite Orb (Top-Right)
      const orbR = rad * 0.64;
      const ox = cx + minDim * 0.16 + Math.cos(t * 0.95) * (reduced ? 0 : 7) + p.x * 14;
      const oy = cy - minDim * 0.23 + Math.sin(t * 0.95) * (reduced ? 0 : 6) + p.y * 10;

      // Chromatic aberration edge halos around orb
      ctx.beginPath();
      ctx.arc(ox - 3.5, oy - 2.5, orbR + 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(244, 63, 128, 0.72)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(ox + 3.5, oy + 2.5, orbR + 3, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(34, 211, 238, 0.78)';
      ctx.fill();

      // Metallic Dark Chrome Sphere Gradient
      const orbGrad = ctx.createRadialGradient(
        ox - orbR * 0.32,
        oy - orbR * 0.35,
        orbR * 0.06,
        ox,
        oy,
        orbR
      );
      orbGrad.addColorStop(0, '#ffffff');
      orbGrad.addColorStop(0.24, '#e2e8f0');
      orbGrad.addColorStop(0.54, '#27272a');
      orbGrad.addColorStop(0.84, '#09090b');
      orbGrad.addColorStop(1, '#52525b');

      ctx.beginPath();
      ctx.arc(ox, oy, orbR, 0, Math.PI * 2);
      ctx.fillStyle = orbGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      if (!reduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    resize();
    window.addEventListener('resize', resize);
    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-label="Interactive 3D chromatic microbial capsule"
      className={`block touch-pan-y select-none ${className}`}
    />
  );
}
