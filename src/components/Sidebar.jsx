import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { X, Database } from 'lucide-react';
import { API_BASE_URL } from '../services/api';
import { APP_VERSION } from '../config/version';
import {
  BrandLogoFlat,
  FlatIconDashboard,
  FlatIconExplorer,
  FlatIconDataCenter,
  FlatIconMicrobes,
  FlatIconAntibiotics,
  FlatIconASTCompare,
  FlatIconAnalytics,
  FlatIconReports,
  FlatIconML,
  FlatIconAbout,
  FlatIconHome,
} from './FlatIcons';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', FlatIcon: FlatIconDashboard },
  { to: '/explorer', label: 'Global Explorer', FlatIcon: FlatIconExplorer },
  { to: '/data-center', label: 'Data Center', FlatIcon: FlatIconDataCenter },
  { to: '/microorganisms', label: 'Microorganisms', FlatIcon: FlatIconMicrobes },
  { to: '/antibiotics', label: 'Antibiotics', FlatIcon: FlatIconAntibiotics },
  { to: '/ast-comparison', label: 'AST Comparison', FlatIcon: FlatIconASTCompare },
  { to: '/amr-analytics', label: 'AMR Analytics', FlatIcon: FlatIconAnalytics },
  { to: '/reports', label: 'Reports', FlatIcon: FlatIconReports },
  { to: '/datasets', label: 'Real Data & ML', FlatIcon: FlatIconML },
  { to: '/about', label: 'About', FlatIcon: FlatIconAbout },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-[2px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-gradient-to-b from-[#0C2237] via-[#0F2942] to-[#081A2C] text-slate-100 shadow-2xl transition-transform duration-300 ease-out lg:static lg:translate-x-0 lg:shadow-[4px_0_24px_rgba(8,24,41,0.08)] ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Sidebar Navigation"
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link
            to="/"
            onClick={onClose}
            className="group flex items-center gap-3 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <BrandLogoFlat className="h-9 w-9 shrink-0 shadow-lg shadow-teal-950/40 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3" />
            <div className="leading-tight">
              <span className="block font-display text-[13px] font-extrabold tracking-wider text-white">
                MICROBIAL
              </span>
              <span className="block text-[10px] font-semibold tracking-[0.22em] text-teal-300">
                INTELLIGENCE
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-300 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav Links */}
        <nav data-lenis-prevent className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-3 py-5">
          <div>
            <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400/90">
              Navigation
            </p>
            <ul className="space-y-1">
              {NAV_ITEMS.map(({ to, label, FlatIcon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group relative flex items-center gap-3 overflow-hidden rounded-xl px-2.5 py-2 text-[13.5px] font-medium transition-all duration-200 ${
                        isActive
                          ? 'bg-gradient-to-r from-teal-500/25 via-teal-500/15 to-sky-500/10 text-white shadow-sm shadow-teal-950/30 ring-1 ring-teal-400/35'
                          : 'text-slate-200/90 hover:translate-x-1 hover:bg-white/[0.07] hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        {isActive && (
                          <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-teal-300 shadow-[0_0_8px_rgba(94,234,212,0.8)]" />
                        )}
                        <span className={`shrink-0 transition-transform duration-200 ${isActive ? 'scale-105' : 'group-hover:scale-110'}`}>
                          <FlatIcon size={28} />
                        </span>
                        <span className="truncate">{label}</span>
                        {isActive && (
                          <span className="pitch-live-dot ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-teal-300" />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/10 pt-4">
            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400/90">
              Landing
            </p>
            <Link
              to="/"
              onClick={onClose}
              className="group flex items-center gap-3 rounded-xl px-2.5 py-2 text-[13.5px] font-medium text-slate-200/90 transition-all duration-200 hover:translate-x-1 hover:bg-white/[0.07] hover:text-white"
            >
              <span className="shrink-0 transition-transform duration-200 group-hover:scale-110">
                <FlatIconHome size={28} />
              </span>
              <span>Project Home</span>
            </Link>
          </div>
        </nav>

        {/* Backend Status */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl bg-gradient-to-br from-white/[0.09] to-teal-500/[0.08] p-3 ring-1 ring-white/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="pitch-live-dot h-2 w-2 rounded-full bg-emerald-400" />
                <span className="text-xs font-semibold text-white">
                  Live Data Layer
                </span>
              </div>
              <span className="rounded-md bg-teal-400/20 px-1.5 py-0.5 font-mono-data text-[9px] font-bold text-teal-200 ring-1 ring-teal-300/25">
                v{APP_VERSION}
              </span>
            </div>
            <p className="mt-1.5 flex items-center gap-1.5 truncate text-[11px] leading-relaxed text-slate-300" title={API_BASE_URL || 'Same-origin /api proxy'}>
              <Database className="h-3 w-3 shrink-0 text-teal-300" />
              <span className="truncate">{API_BASE_URL || 'Same-origin /api proxy'}</span>
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
