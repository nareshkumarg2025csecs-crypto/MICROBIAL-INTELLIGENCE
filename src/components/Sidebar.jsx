import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Bug,
  Pill,
  GitCompareArrows,
  BarChart3,
  FileText,
  Info,
  Home,
  X,
  Dna,
  Database,
  Globe,
  ServerCog,
} from 'lucide-react';
import { API_BASE_URL } from '../services/api';
import { APP_VERSION } from '../config/version';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/explorer', label: 'Global Explorer', icon: Globe },
  { to: '/data-center', label: 'Data Center', icon: ServerCog },
  { to: '/microorganisms', label: 'Microorganisms', icon: Bug },
  { to: '/antibiotics', label: 'Antibiotics', icon: Pill },
  { to: '/ast-comparison', label: 'AST Comparison', icon: GitCompareArrows },
  { to: '/amr-analytics', label: 'AMR Analytics', icon: BarChart3 },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/datasets', label: 'Real Data & ML', icon: Database },
  { to: '/about', label: 'About', icon: Info },
];

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-[#0F2942] text-slate-100 shadow-xl transition-transform duration-200 ease-out lg:static lg:translate-x-0 lg:shadow-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Sidebar Navigation"
      >
        {/* Brand */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <Link
            to="/"
            onClick={onClose}
            className="flex items-center gap-3 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-teal-500/20 text-teal-300 ring-1 ring-teal-400/30">
              <Dna className="h-5 w-5" strokeWidth={1.85} />
            </div>
            <div className="leading-tight">
              <span className="block text-[13px] font-bold tracking-wider text-white">
                MICROBIAL
              </span>
              <span className="block text-[10px] font-medium tracking-[0.2em] text-teal-300">
                INTELLIGENCE
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Nav Links */}
        <nav data-lenis-prevent className="custom-scrollbar flex-1 space-y-6 overflow-y-auto px-3 py-5">
          <div>
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Navigation
            </p>
            <ul className="space-y-1">
              {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <NavLink
                    to={to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-teal-500/20 text-white ring-1 ring-teal-400/30'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                            isActive ? 'text-teal-300' : 'text-slate-400 group-hover:text-teal-300'
                          }`}
                          strokeWidth={1.75}
                        />
                        <span>{label}</span>
                        {isActive && (
                          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-teal-400" />
                        )}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/10 pt-4">
            <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Landing
            </p>
            <Link
              to="/"
              onClick={onClose}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Home className="h-[18px] w-[18px] text-slate-400" strokeWidth={1.75} />
              <span>Project Home</span>
            </Link>
          </div>
        </nav>

        {/* Backend Status */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-lg bg-white/5 p-3 ring-1 ring-white/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Database className="h-4 w-4 text-teal-300" strokeWidth={1.75} />
                <span className="text-xs font-semibold text-white">
                  Live Data Layer
                </span>
              </div>
              <span className="rounded bg-teal-400/20 px-1.5 py-0.5 font-mono-data text-[9px] font-bold text-teal-200">
                v{APP_VERSION}
              </span>
            </div>
            <p className="mt-1 truncate text-[11px] leading-relaxed text-slate-300" title={API_BASE_URL}>
              {API_BASE_URL}
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
