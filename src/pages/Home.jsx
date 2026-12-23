import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import {
  Dna,
  ArrowRight,
  LayoutDashboard,
  Bug,
  Pill,
  GitCompareArrows,
  BarChart3,
  FileText,
  Menu,
  X,
  CheckCircle2,
  Database,
  Globe,
  ServerCog,
  ShieldCheck,
  Layers,
  Microscope,
} from 'lucide-react';
import { fetchDataCenterStats, fetchDataCenterSources } from '../services/dataCenterApi';
import { APP_NAME, APP_VERSION } from '../config/version';
import SplitText from '../components/reactbits/SplitText';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import CountUpMetric from '../components/reactbits/CountUpMetric';
import AuroraBackdrop from '../components/reactbits/AuroraBackdrop';
import ParticlesBackground from '../components/reactbits/ParticlesBackground';

const HEADER_NAV = [
  { to: '/explorer', label: 'Global Explorer' },
  { to: '/data-center', label: 'Data Center' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/microorganisms', label: 'AST Profiles' },
  { to: '/amr-analytics', label: 'AMR Analytics' },
  { to: '/datasets', label: 'Real Data & ML' },
];

const CAPABILITIES = [
  {
    icon: Globe,
    title: 'Global Microorganism Explorer',
    desc: 'Search verified & source-reported Bacteria, Viruses, Fungi, Yeasts, Archaea, Parasites, and Protozoa with interactive taxonomy trees and 8-tab organism detail pages.',
    to: '/explorer',
    cta: 'Open Global Explorer',
  },
  {
    icon: ServerCog,
    title: 'Direct Import Data Center',
    desc: 'Connect to NCBI, EMBL-EBI, BV-BRC, CARD, GBIF, UniProt, AMR Package, ICTV, and licensed providers with preview, staging, deduplication, and background jobs.',
    to: '/data-center',
    cta: 'Manage Data Sources',
  },
  {
    icon: GitCompareArrows,
    title: 'AST Comparison Matrix',
    desc: 'Compare laboratory-confirmed Susceptible / Intermediate / Resistant (S/I/R) distributions across antibiotics, standards (CLSI/EUCAST), and testing methods.',
    to: '/ast-comparison',
    cta: 'Open AST Comparison',
  },
  {
    icon: BarChart3,
    title: 'AMR Analytics & Trends',
    desc: 'Inspect real BV-BRC isolate phenotypes alongside strictly separated CARD v4.0.2 gene families and WHO GLASS aggregate country surveillance.',
    to: '/amr-analytics',
    cta: 'Explore Analytics',
  },
  {
    icon: Pill,
    title: 'Antibiotics & Resistance Genes',
    desc: 'Browse antimicrobial classes paired with reference resistance mechanisms and ARO accessions from CARD v4.0.2 without clinical prescribing claims.',
    to: '/antibiotics',
    cta: 'Browse Antibiotics',
  },
  {
    icon: FileText,
    title: 'Provenance-Backed Reports',
    desc: 'Export permitted CSV, Excel, JSON, and PDF datasets with strict license checks excluding redistribution-restricted providers automatically.',
    to: '/reports',
    cta: 'Generate Reports',
  },
];

const BAR_COLORS = ['#0F2942', '#0D9488', '#0284C7', '#0F766E', '#1D4B7A', '#0369A1', '#64748B'];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [sources, setSources] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchDataCenterStats().catch(() => null),
      fetchDataCenterSources().catch(() => ({ sources: [] })),
    ]).then(([st, src]) => {
      if (!active) return;
      setStats(st);
      setSources(src?.sources || []);
    });
    return () => {
      active = false;
    };
  }, []);

  const groupChartData = stats?.by_organism_group
    ? Object.entries(stats.by_organism_group).map(([name, count]) => ({ name, count }))
    : [];

  const connectedCount = sources.filter((s) => s.connection_status === 'connected').length;
  const authCount = sources.filter((s) => s.connection_status === 'auth_required' || s.connection_status === 'restricted').length;

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-slate-900">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2942] text-teal-300 shadow-sm">
              <Dna className="h-5 w-5" strokeWidth={1.85} />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-bold tracking-wider text-[#0F2942]">
                  MICROBIAL
                </span>
                <span className="rounded bg-teal-50 px-1.5 py-0.2 font-mono-data text-[9px] font-bold text-teal-700 ring-1 ring-teal-200">
                  v{APP_VERSION}
                </span>
              </div>
              <span className="block text-[10px] font-semibold tracking-[0.2em] text-teal-700">
                INTELLIGENCE
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main Navigation">
            {HEADER_NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2942]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="hidden rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0F2942] transition-colors hover:bg-slate-50 sm:inline-flex"
            >
              Sign In
            </Link>
            <Link
              to="/explorer"
              className="hidden items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-[#163A5C] hover:shadow-md sm:inline-flex"
            >
              <span>Launch Explorer</span>
              <ArrowRight className="h-3.5 w-3.5 text-teal-300" />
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
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg bg-[#0F2942] px-3 py-2 text-center text-sm font-semibold text-white"
              >
                Sign In / Register
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* Hero Section with subtle Aurora + Canvas molecular particles */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <AuroraBackdrop />
        <ParticlesBackground density={26} color="13, 148, 136" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'linear-gradient(to right, #0F2942 1px, transparent 1px), linear-gradient(to bottom, #0F2942 1px, transparent 1px)',
            backgroundSize: '40px 40px',
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/80 px-3.5 py-1.5 text-xs font-semibold backdrop-blur-sm">
                <Microscope className="h-3.5 w-3.5 text-teal-600" />
                <ShinyText>Global Microorganism &amp; AMR Research Platform · v{APP_VERSION}</ShinyText>
              </div>

              <SplitText
                text="Centralized Scientific Intelligence for Global Microorganisms & AMR"
                as="h1"
                className="text-3xl font-bold tracking-tight text-[#0F2942] sm:text-4xl lg:text-[46px] lg:leading-[1.12]"
              />

              <BlurText
                text="Aggregate, standardize, validate, and explore real taxonomy, strain, genome metadata, and antimicrobial resistance data from NCBI, EMBL-EBI, BV-BRC, CARD, GBIF, UniProt, and WHO GLASS — with full provenance and zero fabricated biology."
                className="mt-5 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base"
              />

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/explorer"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#0F2942] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#163A5C] hover:shadow-md"
                >
                  <Globe className="h-4 w-4 text-teal-300" />
                  <span>Explore Microorganisms</span>
                </Link>
                <Link
                  to="/data-center"
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white/90 px-5 py-3 text-sm font-semibold text-[#0F2942] transition-all hover:-translate-y-0.5 hover:border-teal-500 hover:bg-teal-50/40"
                >
                  <ServerCog className="h-4 w-4 text-teal-700" />
                  <span>Data Import Center</span>
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-1.5 rounded-lg px-4 py-3 text-sm font-semibold text-slate-600 transition-colors hover:text-[#0F2942]"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Analytics Dashboard</span>
                </Link>
              </div>
            </div>

            {/* Live Database Overview Card */}
            <div className="lg:col-span-5">
              <AnimatedContent immediate delay={0.18} distance={18}>
                <SpotlightCard className="p-6 shadow-[0_12px_36px_rgba(8,24,41,0.08)]">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">
                        Live Database Telemetry
                      </p>
                      <h2 className="mt-0.5 text-base font-bold text-[#0F2942]">
                        Canonical Repository Breakdown
                      </h2>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-teal-800 ring-1 ring-teal-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                      {stats ? 'Live DB' : 'Connecting…'}
                    </span>
                  </div>

                  {groupChartData.length > 0 ? (
                    <div className="mt-4 h-52 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={groupChartData} layout="vertical" margin={{ top: 0, right: 18, left: 6, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                          <XAxis type="number" tick={{ fill: '#64748B', fontSize: 10 }} />
                          <YAxis type="category" dataKey="name" width={64} tick={{ fill: '#0F2942', fontSize: 11, fontWeight: 600 }} />
                          <Tooltip
                            contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #E2E8F0' }}
                            formatter={(val) => [`${val} canonical taxa`, 'Imported']}
                          />
                          <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                            {groupChartData.map((entry, index) => (
                              <Cell key={entry.name} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="v3-skeleton h-8 rounded-lg" />
                      ))}
                    </div>
                  )}

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] text-slate-500">
                    <span>{connectedCount} open connectors live</span>
                    <span>{authCount} auth/licensed documented</span>
                  </div>
                </SpotlightCard>
              </AnimatedContent>
            </div>
          </div>

          {/* Live Animated Statistics Strip (100% Real DB Numbers) */}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Canonical Microorganisms', val: stats?.unique_microorganisms, icon: Bug, tone: 'text-[#0F2942]' },
              { label: 'Distinct Strains', val: stats?.strains, icon: Layers, tone: 'text-teal-700' },
              { label: 'Genome Metadata', val: stats?.genomes, icon: Dna, tone: 'text-sky-700' },
              { label: 'Unified AMR Records', val: stats?.amr_records, icon: ShieldCheck, tone: 'text-[#0F2942]' },
              { label: 'Raw Staged Records', val: stats?.imported_records, icon: Database, tone: 'text-teal-700' },
            ].map((item, idx) => (
              <AnimatedContent key={item.label} immediate delay={0.08 * idx} distance={14}>
                <SpotlightCard className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">
                      {item.label}
                    </p>
                    <item.icon className={`h-4 w-4 ${item.tone}`} strokeWidth={1.75} />
                  </div>
                  <p className="mt-2 font-mono-data text-2xl font-bold text-[#0F2942]">
                    {typeof item.val === 'number' ? <CountUpMetric value={item.val} /> : '—'}
                  </p>
                </SpotlightCard>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      {/* Scientific Data Providers Strip */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <AnimatedContent>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">
                Authentic Scientific Sources
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F2942]">
                Connected Provider Ecosystem
              </h2>
            </div>
            <Link to="/data-center" className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline">
              Inspect live connector status <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {(sources.length > 0 ? sources.slice(0, 15) : []).map((s) => (
              <div
                key={s.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-3 transition-colors hover:border-teal-300"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate font-mono-data text-[11px] font-bold uppercase text-[#0F2942]">
                    {s.id.replace('_', '-')}
                  </span>
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      s.connection_status === 'connected'
                        ? 'bg-teal-500'
                        : s.connection_status === 'auth_required'
                          ? 'bg-amber-400'
                          : s.connection_status === 'restricted'
                            ? 'bg-rose-400'
                            : 'bg-slate-300'
                    }`}
                    title={s.connection_status}
                  />
                </div>
                <p className="mt-1 truncate text-[11px] text-slate-600">{s.provider_name}</p>
                <p className="mt-1.5 font-mono-data text-[10px] text-slate-400">
                  {s.imported_records_count > 0
                    ? `${s.imported_records_count.toLocaleString()} staged`
                    : s.connection_status.replace('_', ' ')}
                </p>
              </div>
            ))}
          </div>
        </AnimatedContent>
      </section>

      {/* Capabilities Grid */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <AnimatedContent>
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">
                Research Capabilities
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F2942] sm:text-3xl">
                Built for microbiologists, bioinformaticians &amp; AMR researchers
              </h2>
            </div>
          </AnimatedContent>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map(({ icon: Icon, title, desc, to, cta }, idx) => (
              <AnimatedContent key={title} delay={idx * 0.05} distance={18}>
                <SpotlightCard className="flex h-full flex-col p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0F2942] text-teal-300">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#0F2942]">{title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                  <Link
                    to={to}
                    className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 transition-colors hover:text-[#0F2942]"
                  >
                    <span>{cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </SpotlightCard>
              </AnimatedContent>
            ))}
          </div>

          <AnimatedContent delay={0.1}>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-[#F2F6FA] px-5 py-4 text-xs text-slate-700">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2942]">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Immutable raw staging &amp; full provenance
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2942]">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Strain-aware deduplication &amp; conflict detection
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2942]">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  License-compliant CSV / Excel / JSON exports
                </span>
              </div>
              <Link to="/datasets" className="font-semibold text-teal-700 hover:underline">
                View ML &amp; Dataset Registry →
              </Link>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <Dna className="h-4 w-4 text-teal-700" />
              <span className="text-xs font-bold tracking-wider text-[#0F2942]">
                {APP_NAME}
              </span>
              <span className="rounded bg-[#0F2942]/10 px-1.5 py-0.5 font-mono-data text-[10px] font-semibold text-[#0F2942]">
                v{APP_VERSION}
              </span>
              <span className="text-xs text-slate-500">
                Global Microorganism &amp; AMR Intelligence Platform
              </span>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-500">
              <Link to="/explorer" className="hover:text-[#0F2942]">Explorer</Link>
              <Link to="/data-center" className="hover:text-[#0F2942]">Data Center</Link>
              <Link to="/dashboard" className="hover:text-[#0F2942]">Dashboard</Link>
              <Link to="/about" className="hover:text-[#0F2942]">About</Link>
            </div>
          </div>
          <p className="mt-4 border-t border-slate-100 pt-4 text-[11px] text-slate-400">
            All statistics on this landing page are queried live from the platform SQLite database. Data is for scientific research and surveillance exploration only — not for clinical treatment decisions.
          </p>
        </div>
      </footer>
    </div>
  );
}
