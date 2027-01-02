import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import ScrollProgressBar from '../components/reactbits/ScrollProgressBar';
import { APP_NAME, APP_VERSION } from '../config/version';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen bg-[#C8C8C8]">
      <ScrollProgressBar />
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuOpen={() => setSidebarOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div key={pathname} className="pitch-page-enter mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-black/15 bg-[#C8C8C8] px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-2 text-xs text-[#404040] sm:flex-row sm:items-center">
            <p className="flex flex-wrap items-center gap-2">
              <span className="font-bold uppercase tracking-wider text-[#000000]">{APP_NAME}</span>
              <span className="rounded-full bg-[#000000] px-2 py-0.5 font-mono-data text-[10px] font-semibold text-white">
                v{APP_VERSION}
              </span>
              <span className="hidden sm:inline">— Global Microorganism &amp; AMR Research Platform</span>
            </p>
            <p className="font-mono-data text-[11px]">Research &amp; surveillance data · Provenance tracked · Not for clinical prescribing</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
