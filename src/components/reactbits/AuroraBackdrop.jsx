import React from 'react';

/**
 * Controlled subtle medical-navy / teal aurora gradient background for hero sections.
 */
export default function AuroraBackdrop({ className = '' }) {
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div
        className="v3-aurora-layer absolute -left-24 -top-28 h-[420px] w-[520px] rounded-full opacity-35 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(13,148,136,0.22) 0%, rgba(13,148,136,0) 70%)',
        }}
      />
      <div
        className="v3-aurora-layer absolute -right-24 top-10 h-[380px] w-[460px] rounded-full opacity-30 blur-3xl"
        style={{
          animationDelay: '-7s',
          background: 'radial-gradient(circle, rgba(2,132,199,0.20) 0%, rgba(2,132,199,0) 70%)',
        }}
      />
    </div>
  );
}
