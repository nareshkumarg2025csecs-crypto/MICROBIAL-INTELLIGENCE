import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Menu,
  Bell,
  User,
  FlaskConical,
  Dna,
  CheckCheck,
  FileText,
  Info,
  Home,
} from 'lucide-react';
import { getNotifications, USE_MOCK_DATA } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { DEMO_ORGANISMS, DEMO_ANTIBIOTICS } from '../data/demoData';
import SearchBar from './SearchBar';

const PAGE_LABELS = {
  '/dashboard': 'Dashboard',
  '/explorer': 'Global Microorganism Explorer',
  '/data-center': 'Microorganism Data Center',
  '/login': 'Account',
  '/microorganisms': 'Microorganisms',
  '/antibiotics': 'Antibiotics',
  '/ast-comparison': 'AST Comparison',
  '/amr-analytics': 'AMR Analytics',
  '/reports': 'Reports',
  '/about': 'About Platform',
};

export default function Navbar({ onMenuOpen }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const [query, setQuery] = useState('');
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    getNotifications()
      .then(setNotifications)
      .catch(() => setNotifications([]));
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const pageTitle = location.pathname.startsWith('/microorganisms/')
    ? 'Microorganism Profile'
    : location.pathname.startsWith('/explorer/')
      ? 'Organism Detail'
      : PAGE_LABELS[location.pathname] || 'Workspace';

  const globalSuggestions = (() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const orgMatches = DEMO_ORGANISMS.filter(
      (o) =>
        o.scientificName.toLowerCase().includes(q) || o.code.toLowerCase().includes(q)
    ).map((o) => ({
      id: `org-${o.id}`,
      label: o.scientificName,
      meta: 'Microorganism',
      to: `/microorganisms/${o.id}`,
    }));

    const drugMatches = DEMO_ANTIBIOTICS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.code.toLowerCase().includes(q)
    ).map((d) => ({
      id: `drug-${d.code}`,
      label: `${d.name} (${d.code})`,
      meta: 'Antibiotic',
      to: `/antibiotics?code=${d.code}`,
    }));

    return [...orgMatches, ...drugMatches].slice(0, 6);
  })();

  const handleGlobalSubmit = (val) => {
    const trimmed = val.trim();
    if (trimmed) {
      navigate(`/microorganisms?q=${encodeURIComponent(trimmed)}`);
      setQuery('');
    }
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-black/15 bg-[#C8C8C8]/92 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Left: Menu + Logo/Title */}
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuOpen}
          className="rounded-lg border border-black/20 bg-white p-2 text-[#1A1A1A] transition-colors hover:border-black hover:bg-black hover:text-white lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <Link to="/" className="flex items-center gap-2 lg:hidden" aria-label="Go to home">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#000000] text-white">
            <Dna className="h-4 w-4" />
          </div>
        </Link>

        <div className="min-w-0">
          <p className="font-mono-data hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-[#404040] sm:block">
            Microbial Intelligence
          </p>
          <h1 className="truncate text-base font-extrabold uppercase tracking-tight text-[#000000] sm:text-lg">{pageTitle}</h1>
        </div>
      </div>

      {/* Right: Search, Live Data Badge, Notifications, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <div className="hidden w-60 md:block lg:w-72">
          <SearchBar
            compact
            value={query}
            onChange={setQuery}
            onSubmit={handleGlobalSubmit}
            suggestions={globalSuggestions}
            onSelectSuggestion={(item) => {
              navigate(item.to);
              setQuery('');
            }}
            placeholder="Search pathogens or antibiotics…"
            ariaLabel="Global search"
          />
        </div>

        <Link
          to="/data-center"
          className="font-mono-data hidden items-center gap-1.5 rounded-full bg-[#000000] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white transition-transform hover:scale-105 xl:inline-flex"
          title="Real public laboratory AST & scientific records across countries and platforms (ML model predictions labeled separately)"
        >
          <span className="pitch-live-dot h-2 w-2 rounded-full bg-emerald-400" />
          Live Lab Data
        </Link>

        {/* Notifications */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-[#0F2942]"
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="h-[18px] w-[18px]" strokeWidth={1.75} />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-teal-500 ring-2 ring-white" />
            )}
          </button>

          {notifOpen && (
            <div className="animate-fade-in absolute right-0 mt-2 w-80 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0F2942]">
                  Notifications ({unreadCount} unread)
                </span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-700 hover:text-[#0F2942]"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
              </div>
              <ul data-lenis-prevent className="max-h-72 divide-y divide-slate-100 overflow-y-auto">
                {notifications.length === 0 ? (
                  <li className="px-4 py-6 text-center text-xs text-slate-500">
                    No notifications available.
                  </li>
                ) : (
                  notifications.map((item) => (
                    <li
                      key={item.id}
                      className={`px-4 py-3 ${item.read ? 'bg-white' : 'bg-teal-50/40'}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-semibold text-[#0F2942]">{item.title}</p>
                        <span className="shrink-0 text-[10px] text-slate-400">{item.time}</span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.detail}</p>
                    </li>
                  ))
                )}
              </ul>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-slate-50"
            aria-label="User profile menu"
            aria-expanded={profileOpen}
          >
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0F2942] text-teal-300">
              <User className="h-3.5 w-3.5" />
            </div>
            <span className="hidden text-xs font-semibold text-[#0F2942] sm:inline">
              {user ? user.username : 'Sign In'}
            </span>
            {user && (
              <span className={`hidden rounded px-1.5 py-0.5 text-[9px] font-bold uppercase sm:inline ${isAdmin ? 'bg-[#0F2942] text-teal-300' : 'bg-teal-50 text-teal-700'}`}>
                {user.role}
              </span>
            )}
          </button>

          {profileOpen && (
            <div className="animate-fade-in absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
                <p className="text-sm font-bold text-[#0F2942]">
                  {user ? user.full_name || user.username : 'Guest Researcher'}
                </p>
                <p className="text-xs text-slate-500">
                  {user ? `${user.email} (${user.role})` : 'Sign in for Data Center access'}
                </p>
              </div>
              <div className="p-1.5">
                <Link
                  to="/login"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-semibold text-teal-700 hover:bg-teal-50"
                >
                  <User className="h-4 w-4 text-teal-600" />
                  {user ? 'Account & Role' : 'Sign In / Register'}
                </Link>
                <Link
                  to="/data-center"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0F2942]"
                >
                  <Info className="h-4 w-4 text-slate-400" />
                  Data Center
                </Link>
                <Link
                  to="/"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0F2942]"
                >
                  <Home className="h-4 w-4 text-slate-400" />
                  Project Home
                </Link>
                <Link
                  to="/reports"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0F2942]"
                >
                  <FileText className="h-4 w-4 text-slate-400" />
                  Reports &amp; Exports
                </Link>
                {user && (
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setProfileOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    Sign Out
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
