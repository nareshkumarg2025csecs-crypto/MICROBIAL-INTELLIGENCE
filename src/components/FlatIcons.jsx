import React from 'react';

/**
 * Custom multi-tone FLAT scientific & workspace SVG icons
 * Crafted specifically for MEDICUS v4.0.0 — zero external dependencies,
 * crisp at any DPI, harmonious deep-navy / teal / sapphire / amber / coral palette.
 */

export function BrandLogoFlat({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="brandBg" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" />
          <stop offset="100%" stopColor="#0284C7" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="11" fill="url(#brandBg)" />
      <rect x="0.75" y="0.75" width="38.5" height="38.5" rx="10.25" stroke="white" strokeOpacity="0.28" strokeWidth="1.5" />
      <path d="M13 10C13 17 27 23 27 30" stroke="white" strokeWidth="2.8" strokeLinecap="round" />
      <path d="M27 10C27 17 13 23 13 30" stroke="#CCFBF1" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="15.5" y1="13.5" x2="24.5" y2="13.5" stroke="white" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
      <line x1="14" y1="20" x2="26" y2="20" stroke="#FEF08A" strokeWidth="2" strokeLinecap="round" />
      <line x1="15.5" y1="26.5" x2="24.5" y2="26.5" stroke="white" strokeOpacity="0.85" strokeWidth="2" strokeLinecap="round" />
      <circle cx="13" cy="10" r="2.2" fill="#FFFFFF" />
      <circle cx="27" cy="30" r="2.2" fill="#FEF08A" />
    </svg>
  );
}

export function FlatIconDashboard({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0EA5E9" fillOpacity="0.18" />
      <rect x="6" y="6" width="9" height="11" rx="2.5" fill="#38BDF8" />
      <rect x="17" y="6" width="9" height="6" rx="2.5" fill="#2DD4BF" />
      <rect x="17" y="14" width="9" height="12" rx="2.5" fill="#818CF8" />
      <rect x="6" y="19" width="9" height="7" rx="2.5" fill="#FBBF24" />
      <circle cx="10.5" cy="10" r="1.5" fill="white" fillOpacity="0.8" />
    </svg>
  );
}

export function FlatIconExplorer({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#14B8A6" fillOpacity="0.18" />
      <circle cx="16" cy="16" r="9.5" fill="#0D9488" />
      <path d="M10.5 11.5C12 10 14.5 11.5 15 13.5C15.5 15.5 12.5 16 12 18.5C11.5 20 13.5 22 15.5 21.5" stroke="#5EEAD4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M19 10C18.5 12.5 21 13.5 22 15C23 16.5 21 19 19.5 19.5" stroke="#99F6E4" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <ellipse cx="16" cy="16" rx="11.5" ry="4.2" transform="rotate(-24 16 16)" stroke="#FDE68A" strokeWidth="1.5" strokeOpacity="0.9" />
      <circle cx="26" cy="11.5" r="2" fill="#FDE68A" />
    </svg>
  );
}

export function FlatIconDataCenter({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#6366F1" fillOpacity="0.18" />
      <rect x="6" y="6.5" width="20" height="6" rx="2" fill="#6366F1" />
      <rect x="6" y="13.5" width="20" height="6" rx="2" fill="#3B82F6" />
      <rect x="6" y="20.5" width="20" height="5.5" rx="2" fill="#0EA5E9" />
      <circle cx="10" cy="9.5" r="1.4" fill="#A5F3FC" />
      <circle cx="10" cy="16.5" r="1.4" fill="#6EE7B7" />
      <circle cx="10" cy="23.2" r="1.4" fill="#FDE68A" />
      <rect x="14" y="8.6" width="8.5" height="1.8" rx="0.9" fill="white" fillOpacity="0.7" />
      <rect x="14" y="15.6" width="8.5" height="1.8" rx="0.9" fill="white" fillOpacity="0.7" />
      <rect x="14" y="22.3" width="6" height="1.8" rx="0.9" fill="white" fillOpacity="0.7" />
    </svg>
  );
}

export function FlatIconMicrobes({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#10B981" fillOpacity="0.18" />
      <path d="M9.5 11.5C6.5 11.5 6 8.5 4.8 8" stroke="#34D399" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M23 20.5C25.5 21.5 25.5 24 27.2 24.5" stroke="#34D399" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M21 9.5C22.8 7.5 24.8 8.2 26 6.5" stroke="#6EE7B7" strokeWidth="1.7" strokeLinecap="round" />
      <rect x="7.5" y="13.2" width="17" height="8" rx="4" transform="rotate(-24 16 16)" fill="#10B981" />
      <circle cx="12.5" cy="17.2" r="1.6" fill="#A7F3D0" />
      <circle cx="17.2" cy="14.9" r="2" fill="#FEF08A" />
      <circle cx="20.6" cy="13.8" r="1.2" fill="#CCFBF1" />
      <path d="M10.5 15.6C12 14.3 15 13 18 12.2" stroke="white" strokeOpacity="0.5" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

export function FlatIconAntibiotics({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#F43F5E" fillOpacity="0.18" />
      <g transform="rotate(-42 16 16)">
        <rect x="6" y="10.5" width="20" height="11" rx="5.5" fill="#F1F5F9" />
        <path d="M6 16C6 12.9624 8.46243 10.5 11.5 10.5H16V21.5H11.5C8.46243 21.5 6 19.0376 6 16Z" fill="#FB7185" />
        <path d="M16 10.5H20.5C23.5376 10.5 26 12.9624 26 16C26 19.0376 23.5376 21.5 20.5 21.5H16V10.5Z" fill="#38BDF8" />
        <rect x="9.5" y="12.5" width="11" height="2" rx="1" fill="white" fillOpacity="0.55" />
      </g>
    </svg>
  );
}

export function FlatIconASTCompare({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#F59E0B" fillOpacity="0.18" />
      <circle cx="16" cy="16" r="9.8" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.6" />
      <circle cx="12.2" cy="13.2" r="2.6" fill="#0D9488" />
      <circle cx="12.2" cy="13.2" r="1.1" fill="#CCFBF1" />
      <circle cx="20.2" cy="14" r="2.2" fill="#EF4444" />
      <circle cx="16.2" cy="20.5" r="2.4" fill="#3B82F6" />
      <circle cx="16.2" cy="20.5" r="1.0" fill="#DBEAFE" />
    </svg>
  );
}

export function FlatIconAnalytics({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0D9488" fillOpacity="0.2" />
      <rect x="6.5" y="17.5" width="4.4" height="8" rx="1.6" fill="#38BDF8" />
      <rect x="13.8" y="13" width="4.4" height="12.5" rx="1.6" fill="#14B8A6" />
      <rect x="21.1" y="9" width="4.4" height="16.5" rx="1.6" fill="#F43F5E" />
      <path d="M7.5 14L14.5 9.8L23 6.2" stroke="#FDE68A" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="23" cy="6.2" r="2.1" fill="#FDE68A" />
    </svg>
  );
}

export function FlatIconReports({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#8B5CF6" fillOpacity="0.18" />
      <rect x="8" y="5.5" width="16" height="21" rx="3" fill="#FFFFFF" />
      <rect x="11" y="9.5" width="10" height="2.2" rx="1.1" fill="#8B5CF6" />
      <rect x="11" y="13.5" width="10" height="1.8" rx="0.9" fill="#CBD5E1" />
      <rect x="11" y="17" width="6.5" height="1.8" rx="0.9" fill="#CBD5E1" />
      <circle cx="21.5" cy="21.5" r="4.5" fill="#10B981" />
      <path d="M19.4 21.5L20.9 23L23.8 20.1" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FlatIconML({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0284C7" fillOpacity="0.2" />
      <line x1="9.5" y1="10.5" x2="16" y2="16" stroke="#7DD3FC" strokeWidth="1.8" />
      <line x1="9.5" y1="21.5" x2="16" y2="16" stroke="#7DD3FC" strokeWidth="1.8" />
      <line x1="22.5" y1="10.5" x2="16" y2="16" stroke="#5EEAD4" strokeWidth="1.8" />
      <line x1="22.5" y1="21.5" x2="16" y2="16" stroke="#FDE68A" strokeWidth="1.8" />
      <circle cx="9.5" cy="10.5" r="3" fill="#38BDF8" />
      <circle cx="9.5" cy="21.5" r="3" fill="#818CF8" />
      <circle cx="22.5" cy="10.5" r="3" fill="#2DD4BF" />
      <circle cx="22.5" cy="21.5" r="3" fill="#FBBF24" />
      <circle cx="16" cy="16" r="4.2" fill="#FFFFFF" />
      <circle cx="16" cy="16" r="2.2" fill="#0284C7" />
    </svg>
  );
}

export function FlatIconAbout({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#64748B" fillOpacity="0.2" />
      <path d="M16 5.5L25 9.2V16C25 21.3 21.2 25.1 16 26.8C10.8 25.1 7 21.3 7 16V9.2L16 5.5Z" fill="#0EA5E9" />
      <path d="M16 5.5L25 9.2V16C25 21.3 21.2 25.1 16 26.8V5.5Z" fill="#0284C7" />
      <circle cx="16" cy="11.8" r="1.6" fill="white" />
      <rect x="14.7" y="15" width="2.6" height="6.2" rx="1.3" fill="white" />
    </svg>
  );
}

export function FlatIconHome({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#2DD4BF" fillOpacity="0.18" />
      <path d="M6.5 15.8L16 7.5L25.5 15.8V24.5C25.5 25.6 24.6 26.5 23.5 26.5H8.5C7.4 26.5 6.5 25.6 6.5 24.5V15.8Z" fill="#14B8A6" />
      <path d="M4.8 16.4L16 6.4L27.2 16.4" stroke="#FDE68A" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="13.2" y="18.2" width="5.6" height="8.3" rx="1.6" fill="#FFFFFF" />
      <circle cx="16" cy="13.5" r="2" fill="#CCFBF1" />
    </svg>
  );
}

export function FlatIconGenome({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#10B981" fillOpacity="0.18" />
      <path d="M10 7.5C10 13 22 19 22 24.5" stroke="#0D9488" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M22 7.5C22 13 10 19 10 24.5" stroke="#38BDF8" strokeWidth="2.6" strokeLinecap="round" />
      <line x1="12" y1="10.5" x2="20" y2="10.5" stroke="#6EE7B7" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="11.5" y1="16" x2="20.5" y2="16" stroke="#FBBF24" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="12" y1="21.5" x2="20" y2="21.5" stroke="#7DD3FC" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="10" cy="7.5" r="2" fill="#0F766E" />
      <circle cx="22" cy="24.5" r="2" fill="#0284C7" />
    </svg>
  );
}

export function FlatIconStaging({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#F59E0B" fillOpacity="0.18" />
      <rect x="6" y="18.5" width="20" height="7" rx="2.5" fill="#F59E0B" />
      <rect x="8" y="12.5" width="16" height="5" rx="2" fill="#FB923C" />
      <path d="M16 6V14.5M16 14.5L12.5 11M16 14.5L19.5 11" stroke="#0F2942" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="10" cy="22" r="1.4" fill="#FEF3C7" />
      <rect x="13.5" y="21" width="8.5" height="2" rx="1" fill="#FFFFFF" fillOpacity="0.85" />
    </svg>
  );
}

export function FlatIconShield({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#3B82F6" fillOpacity="0.18" />
      <path d="M16 5.5L25 9.2V16C25 21.4 21.1 25.1 16 26.8C10.9 25.1 7 21.4 7 16V9.2L16 5.5Z" fill="#2563EB" />
      <path d="M16 5.5L25 9.2V16C25 21.4 21.1 25.1 16 26.8V5.5Z" fill="#1D4ED8" />
      <path d="M12.2 16.2L14.8 18.8L20.2 13.4" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FlatIconTarget({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#0D9488" fillOpacity="0.18" />
      <circle cx="16" cy="16" r="9.5" fill="#14B8A6" />
      <circle cx="16" cy="16" r="6" fill="#FFFFFF" />
      <circle cx="16" cy="16" r="2.8" fill="#F43F5E" />
    </svg>
  );
}

export function FlatIconPublication({ size = 28 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#6366F1" fillOpacity="0.18" />
      <path d="M7 8.5C7 7.4 7.9 6.5 9 6.5H15.5V25.5H9C7.9 25.5 7 24.6 7 23.5V8.5Z" fill="#6366F1" />
      <path d="M16.5 6.5H23C24.1 6.5 25 7.4 25 8.5V23.5C25 24.6 24.1 25.5 23 25.5H16.5V6.5Z" fill="#38BDF8" />
      <line x1="9.5" y1="11" x2="13.5" y2="11" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="9.5" y1="14.5" x2="13.5" y2="14.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="18.5" y1="11" x2="22.5" y2="11" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="18.5" y1="14.5" x2="22.5" y2="14.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function getFlatIconForStat(label = '', tone = 'navy') {
  const s = String(label).toLowerCase();
  if (s.includes('genome')) return FlatIconGenome;
  if (s.includes('amr') || s.includes('card') || s.includes('resistance')) return FlatIconShield;
  if (s.includes('staged') || s.includes('raw') || s.includes('import') || s.includes('queue')) return FlatIconStaging;
  if (s.includes('microorganism') || s.includes('organism') || s.includes('taxa')) return FlatIconMicrobes;
  if (s.includes('ast') || s.includes('lab') || s.includes('country')) return FlatIconASTCompare;
  if (s.includes('antibiotic') || s.includes('drug')) return FlatIconAntibiotics;
  if (s.includes('who') || s.includes('glass') || s.includes('surveillance')) return FlatIconExplorer;
  if (s.includes('model') || s.includes('ml') || s.includes('auc')) return FlatIconML;
  if (s.includes('cdc') || s.includes('mic')) return FlatIconAnalytics;
  if (tone === 'teal') return FlatIconGenome;
  if (tone === 'amber') return FlatIconStaging;
  if (tone === 'blue') return FlatIconShield;
  return FlatIconDataCenter;
}

export function getFlatIconForPath(pathname = '') {
  if (pathname.startsWith('/dashboard')) return FlatIconDashboard;
  if (pathname.startsWith('/explorer')) return FlatIconExplorer;
  if (pathname.startsWith('/data-center')) return FlatIconDataCenter;
  if (pathname.startsWith('/microorganisms')) return FlatIconMicrobes;
  if (pathname.startsWith('/antibiotics')) return FlatIconAntibiotics;
  if (pathname.startsWith('/ast-comparison')) return FlatIconASTCompare;
  if (pathname.startsWith('/amr-analytics')) return FlatIconAnalytics;
  if (pathname.startsWith('/reports')) return FlatIconReports;
  if (pathname.startsWith('/datasets')) return FlatIconML;
  if (pathname.startsWith('/about')) return FlatIconAbout;
  if (pathname.startsWith('/login')) return FlatIconAbout;
  return FlatIconHome;
}
