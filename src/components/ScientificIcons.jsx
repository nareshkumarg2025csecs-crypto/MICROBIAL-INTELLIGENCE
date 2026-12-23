import React from 'react';

/**
 * Consistent vector scientific icon system matching Lucide's clean 1.75px stroke aesthetic.
 * Zero external CDN dependencies, zero licensing ambiguity, crisp at any resolution.
 */

export function BacteriaIcon({ className = 'h-6 w-6', ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <rect x="6" y="7" width="12" height="10" rx="5" />
      <path d="M6 12H3M18 12h3M9 7V4M15 7V4M9 17v3M15 17v3" />
      <circle cx="10" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="14" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function VirusIcon({ className = 'h-6 w-6', ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <circle cx="12" cy="12" r="5" />
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8" />
      <circle cx="12" cy="3" r="1" fill="currentColor" stroke="none" />
      <circle cx="12" cy="21" r="1" fill="currentColor" stroke="none" />
      <circle cx="3" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="21" cy="12" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function FungusIcon({ className = 'h-6 w-6', ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <circle cx="12" cy="8" r="3" />
      <circle cx="7" cy="15" r="2.2" />
      <circle cx="17" cy="15" r="2.2" />
      <path d="M10.5 10.5L8.2 13.2M13.5 10.5l2.3 2.7M12 11v9M9 20h6" />
    </svg>
  );
}

export function ArchaeaIcon({ className = 'h-6 w-6', ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
      <polygon points="12,8 16,10.2 16,13.8 12,16 8,13.8 8,10.2" />
    </svg>
  );
}

export function ParasiteIcon({ className = 'h-6 w-6', ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <path d="M4 13c0-4 3.6-7 8-7 2.5 0 4.5 1.2 4.5 3.3 0 2.5-2.5 4.2-5 4.2-1.8 0-3 1-3 2.5 0 1.9 1.6 3.5 3.5 3.5 4 0 7-3 8-6.5" />
      <circle cx="11.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PetriDishIcon({ className = 'h-6 w-6', ...props }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className} {...props}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="6.5" strokeOpacity="0.45" />
      <circle cx="9.5" cy="10" r="1.2" fill="currentColor" stroke="none" />
      <circle cx="14.5" cy="9.5" r="1" fill="currentColor" stroke="none" />
      <circle cx="11.5" cy="14.5" r="1.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function getOrganismIcon(group = '') {
  const g = String(group).toLowerCase();
  if (g.includes('virus')) return VirusIcon;
  if (g.includes('fung') || g.includes('yeast')) return FungusIcon;
  if (g.includes('archaea')) return ArchaeaIcon;
  if (g.includes('parasite') || g.includes('protozoa')) return ParasiteIcon;
  return BacteriaIcon;
}
