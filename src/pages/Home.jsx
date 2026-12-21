import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Dna,
  ArrowRight,
  LayoutDashboard,
  Bug,
  Pill,
  GitCompareArrows,
  BarChart3,
  FileText,
  Info,
  Menu,
  X,
  CheckCircle2,
  FlaskConical,
  Target,
  Server,
} from 'lucide-react';
import DemoDataBanner from '../components/DemoDataBanner';
import SusceptibilityBar from '../components/SusceptibilityBar';

const HEADER_NAV = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/microorganisms', label: 'Microorganisms' },
  { to: '/antibiotics', label: 'Antibiotics' },
  { to: '/ast-comparison', label: 'AST Comparison' },
  { to: '/amr-analytics', label: 'AMR Analytics' },
  { to: '/reports', label: 'Reports' },
  { to: '/about', label: 'About' },
];

const OBJECTIVES = [
  'Integrate standardized antimicrobial susceptibility testing (AST) datasets across multiple participating laboratories.',
  'Provide structured reference profiles for priority bacterial microorganisms and antimicrobial agents.',
  'Support side-by-side laboratory comparisons of S/I/R distributions with clear sample-size visibility.',
  'Enable reproducible visual exploration of historical AMR trends without overstating predictive claims.',
];

const PLATFORM_PILLARS = [
  {
    icon: Bug,
    title: 'Microorganism Analysis',
    desc: 'Search pathogens by scientific name, browse alphabetically, and inspect taxonomy, associated antibiotics, lab availability, and credible references.',
    to: '/microorganisms',
    cta: 'Explore Microorganisms',
  },
  {
    icon: GitCompareArrows,
    title: 'AST Comparison',
    desc: 'Select microorganisms, antibiotics, and laboratories to view structured S/I/R tables and susceptibility distribution charts ready for Member 3 analytics.',
    to: '/ast-comparison',
    cta: 'Open AST Comparison',
  },
  {
    icon: BarChart3,
    title: 'AMR Surveillance',
    desc: 'Review monthly, yearly, regional, laboratory-wise, organism-wise, and antibiotic-wise resistance visualizations clearly labelled as demonstration data.',
    to: '/amr-analytics',
    cta: 'View AMR Analytics',
  },
  {
    icon: Pill,
    title: 'Antibiotic Reference',
    desc: 'Browse antimicrobial classes, WHO AWaRe categories, documented resistance mechanisms, and CARD resistance gene links without prescribing advice.',
    to: '/antibiotics',
    cta: 'Browse Antibiotics',
  },
  {
    icon: FileText,
    title: 'Reports & Exports',
    desc: 'Export standardized demonstration summaries as real downloadable CSV and PDF reports including selected filters and dataset source metadata.',
    to: '/reports',
    cta: 'Generate Reports',
  },
  {
    icon: Server,
    title: 'API & Team Ready',
    desc: 'Built with Axios and a centralized service configuration so Member 1 (FastAPI) and Member 3 (Analytics) can plug in cleanly.',
    to: '/about',
    cta: 'Read About Architecture',
  },
];

const PREVIEW_ITEMS = [
  { label: 'Escherichia coli', drug: 'Meropenem', s: 94.7, i: 1.8, r: 3.5 },
  { label: 'Klebsiella pneumoniae', drug: 'Ceftriaxone', s: 47.4, i: 3.9, r: 48.7 },
  { label: 'Staphylococcus aureus', drug: 'Vancomycin', s: 98.4, i: 1.3, r: 0.3 },
  { label: 'Enterococcus faecalis', drug: 'Nitrofurantoin', s: 95.0, i: 2.9, r: 2.1 },
];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F4F7FA] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2942] text-teal-300">
              <Dna className="h-5 w-5" strokeWidth={1.85} />
            </div>
            <div className="leading-tight">
              <span className="block text-[13px] font-bold tracking-wider text-[#0F2942]">
                MICROBIAL
              </span>
              <span className="block text-[10px] font-semibold tracking-[0.2em] text-teal-700">
                INTELLIGENCE
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-0.5 lg:flex" aria-label="Main Navigation">
            {HEADER_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg px-2.5 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2942]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/dashboard"
              className="hidden items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#163A5C] sm:inline-flex"
            >
              <span>Dashboard</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-200 bg-white px-4 py-3 lg:hidden">
            <div className="flex flex-col space-y-1">
              {HEADER_NAV.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-[#0F2942]"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #0F2942 1px, transparent 1px), linear-gradient(to bottom, #0F2942 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200 bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-teal-800">
                <FlaskConical className="h-3.5 w-3.5 text-teal-600" />
                <span>Multi-Laboratory Microbial &amp; AMR Intelligence Platform</span>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-[#0F2942] sm:text-4xl lg:text-[44px] lg:leading-[1.14]">
                MICROBIAL INTELLIGENCE
              </h1>
              <p className="mt-2 text-lg font-medium text-teal-700 sm:text-xl">
                Structured AST comparison and antimicrobial resistance research across laboratories.
              </p>

              <p className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                A collaborative biomedical research interface integrating multi-laboratory
                antimicrobial susceptibility testing (AST) datasets, microorganism profiles,
                antibiotic resistance gene references, laboratory-wise comparisons, and AMR trend
                visualizations.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F2942] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#163A5C]"
                >
                  <LayoutDashboard className="h-4 w-4 text-teal-300" />
                  <span>Open Dashboard</span>
                </Link>
                <Link
                  to="/microorganisms"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0F2942] transition-colors hover:border-teal-500 hover:bg-teal-50/40"
                >
                  <Bug className="h-4 w-4 text-teal-700" />
                  <span>Search Microorganisms</span>
                </Link>
                <Link
                  to="/about"
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:text-[#0F2942]"
                >
                  <Info className="h-4 w-4" />
                  <span>About Platform</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_10px_30px_rgba(15,41,66,0.07)]">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-teal-700">
                      Interface Preview
                    </p>
                    <h2 className="mt-0.5 text-base font-bold text-[#0F2942]">
                      Sample Susceptibility Bars
                    </h2>
                  </div>
                  <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-teal-800 ring-1 ring-teal-200">
                    Demo Data
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {PREVIEW_ITEMS.map((item) => (
                    <div key={`${item.label}-${item.drug}`}>
                      <div className="mb-1.5 flex items-baseline justify-between gap-2 text-xs">
                        <span className="font-semibold italic text-[#0F2942]">{item.label}</span>
                        <span className="text-slate-500">{item.drug}</span>
                      </div>
                      <SusceptibilityBar s={item.s} i={item.i} r={item.r} showLabels />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <DemoDataBanner />
          </div>
        </div>
      </section>

      {/* Purpose & Objectives */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
              Purpose &amp; Objectives
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F2942] sm:text-3xl">
              Clear separation of data engineering, frontend, and analytics
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              MICROBIAL INTELLIGENCE separates backend APIs (Member 1), this responsive research
              interface (Member 2), and statistical AST/AMR analysis (Member 3) so each module can
              evolve independently and integrate reliably.
            </p>
          </div>
          <div className="grid gap-3.5 sm:grid-cols-2 lg:col-span-7">
            {OBJECTIVES.map((obj, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-teal-700">
                  <Target className="h-4 w-4" />
                </div>
                <p className="text-sm leading-relaxed text-slate-700">{obj}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Key Platform Modules */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-teal-700">
              Key Platform Features
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F2942] sm:text-3xl">
              Explore every module of the platform
            </h2>
          </div>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PLATFORM_PILLARS.map(({ icon: Icon, title, desc, to, cta }) => (
              <div
                key={title}
                className="flex flex-col rounded-xl border border-slate-200 bg-[#FAFBFD] p-6 transition-all hover:border-teal-300 hover:bg-white hover:shadow-[0_6px_18px_rgba(15,41,66,0.06)]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F2942] text-teal-300">
                  <Icon className="h-5 w-5" strokeWidth={1.75} />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#0F2942]">{title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                <Link
                  to={to}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-[#0F2942]"
                >
                  <span>{cta}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F2F6FA] px-5 py-4 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2942]">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                Axios + FastAPI integration ready
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2942]">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                CSV &amp; PDF exports included
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2942]">
                <CheckCircle2 className="h-4 w-4 text-teal-600" />
                No clinical prescribing advice
              </span>
            </div>
            <Link to="/reports" className="font-semibold text-teal-700 hover:underline">
              Inspect reports &amp; exports →
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <Dna className="h-4 w-4 text-teal-700" />
              <span className="text-xs font-bold tracking-wider text-[#0F2942]">
                MICROBIAL INTELLIGENCE
              </span>
              <span className="hidden text-slate-300 sm:inline">|</span>
              <span className="text-xs text-slate-500">
                Multi-Laboratory Microbial &amp; AMR Intelligence Platform
              </span>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-500">
              <Link to="/dashboard" className="hover:text-[#0F2942]">
                Dashboard
              </Link>
              <Link to="/microorganisms" className="hover:text-[#0F2942]">
                Microorganisms
              </Link>
              <Link to="/antibiotics" className="hover:text-[#0F2942]">
                Antibiotics
              </Link>
              <Link to="/about" className="hover:text-[#0F2942]">
                About
              </Link>
            </div>
          </div>
          <p className="mt-4 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
            Frontend demonstration build (Member 2). All statistics shown are synthetic placeholder
            records and must not be used for clinical decisions or antibiotic prescribing.
          </p>
        </div>
      </footer>
    </div>
  );
}
