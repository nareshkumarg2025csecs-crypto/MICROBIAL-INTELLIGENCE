import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-[#F4F7FA]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar onMenuOpen={() => setSidebarOpen(true)} />

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="animate-fade-in mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>

        <footer className="border-t border-slate-200 bg-white px-4 py-4 sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-2 text-xs text-slate-500 sm:flex-row sm:items-center">
            <p>
              <span className="font-bold tracking-wide text-[#0F2942]">MICROBIAL INTELLIGENCE</span>{' '}
              — Multi-Laboratory Microbial &amp; AMR Intelligence Platform
            </p>
            <p>Demonstration data only · Not for clinical treatment decisions</p>
          </div>
        </footer>
      </div>
    </div>
  );
}
