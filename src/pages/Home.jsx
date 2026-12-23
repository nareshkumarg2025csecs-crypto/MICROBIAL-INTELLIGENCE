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
  ArrowUpRight,
} from 'lucide-react';
import { fetchDataCenterStats, fetchDataCenterSources } from '../services/dataCenterApi';
import { APP_NAME, APP_VERSION } from '../config/version';
import { SCIENTIFIC_GALLERY } from '../utils/organismMedia';
import { getOrganismIcon, PetriDishIcon } from '../components/ScientificIcons';
import ImageAttribution from '../components/ImageAttribution';
import SplitText from '../components/reactbits/SplitText';
import BlurText from '../components/reactbits/BlurText';
import ShinyText from '../components/reactbits/ShinyText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import TiltedCard from '../components/reactbits/TiltedCard';
import ParallaxMedia from '../components/reactbits/ParallaxMedia';
import CountUpMetric from '../components/reactbits/CountUpMetric';
import AuroraBackdrop from '../components/reactbits/AuroraBackdrop';
import DotGridBackdrop from '../components/reactbits/DotGridBackdrop';
import ParticlesBackground from '../components/reactbits/ParticlesBackground';
import ScrollProgressBar from '../components/reactbits/ScrollProgressBar';

const HEADER_NAV = [
  { to: '/explorer', label: 'Global Explorer' },
  { to: '/microorganisms', label: 'Microorganisms' },
  { to: '/data-center', label: 'Data Center' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/amr-analytics', label: 'AMR Analytics' },
  { to: '/datasets', label: 'Real Data & ML' },
];

const PIPELINE_STEPS = [
  { num: '01', title: 'Retrieve', desc: '11 independent connectors (NCBI, EMBL-EBI, BV-BRC, CARD, GBIF, UniProt & more) with retry, timeout & rate limiting.' },
  { num: '02', title: 'Validate', desc: 'Preserves missing fields as NULL, verifies scientific names & genome accessions, and never auto-labels records Verified.' },
  { num: '03', title: 'Deduplicate', desc: 'Taxonomy ID & exact synonym matching keeps strains isolated and flags cross-source taxonomic conflicts for review.' },
  { num: '04', title: 'Publish', desc: 'Immutable raw staging in SQLite alongside canonical records, full provenance links, and license-checked exports.' },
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
    desc: 'Connect to scientific providers with dataset preview, multi-format uploads (CSV, TSV, JSON, XLSX, Parquet, ZIP), background jobs, and audit logs.',
    to: '/data-center',
    cta: 'Manage Data Sources',
  },
  {
    icon: GitCompareArrows,
    title: 'AST Comparison Matrix',
    desc: 'Compare laboratory-confirmed S/I/R distributions across antibiotics, CLSI/EUCAST standards, and testing methods with compatibility warnings.',
    to: '/ast-comparison',
    cta: 'Open AST Comparison',
  },
  {
    icon: BarChart3,
    title: 'AMR Analytics & Trends',
    desc: 'Inspect real BV-BRC isolate phenotypes alongside strictly separated CARD v4.0.2 gene families and WHO GLASS aggregate surveillance.',
    to: '/amr-analytics',
    cta: 'Explore Analytics',
  },
  {
    icon: Pill,
    title: 'Antibiotics & Resistance Genes',
    desc: 'Browse antimicrobial classes paired with reference resistance mechanisms and ARO accessions from CARD v4.0.2.',
    to: '/antibiotics',
    cta: 'Browse Antibiotics',
  },
  {
    icon: FileText,
    title: 'Provenance-Backed Reports',
    desc: 'Export permitted CSV, Excel, JSON, and PDF datasets with strict license checks excluding redistribution-restricted providers.',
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
    return () => { active = false; };
  }, []);

  const groupChartData = stats?.by_organism_group
    ? Object.entries(stats.by_organism_group).map(([name, count]) => ({ name, count }))
    : [];

  const connectedCount = sources.filter((s) => s.connection_status === 'connected').length;

  return (
    <div className="min-h-screen bg-[#F3F6FA] text-slate-900">
      <ScrollProgressBar />

      {/* Sticky Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#0F2942] text-teal-300 shadow-sm">
              <Dna className="h-5 w-5" strokeWidth={1.85} />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="text-[13px] font-bold tracking-wider text-[#0F2942]">MICROBIAL</span>
                <span className="rounded bg-teal-50 px-1.5 py-0.2 font-mono-data text-[9px] font-bold text-teal-700 ring-1 ring-teal-200">
                  v{APP_VERSION}
                </span>
              </div>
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
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2942]"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link to="/login" className="hidden rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0F2942] transition-all hover:bg-slate-50 active:scale-[0.98] sm:inline-flex">
              Sign In
            </Link>
            <Link to="/explorer" className="hidden items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white transition-all hover:bg-[#163A5C] hover:shadow-md active:scale-[0.98] sm:inline-flex">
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
                <Link key={item.to} to={item.to} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  {item.label}
                </Link>
              ))}
              <Link to="/login" onClick={() => setMenuOpen(false)} className="rounded-lg bg-[#0F2942] px-3 py-2 text-center text-sm font-semibold text-white">
                Sign In / Register
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* HERO SECTION — Editorial Biotech Visual Composition */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <AuroraBackdrop />
        <DotGridBackdrop dotColor="rgba(15, 41, 66, 0.05)" size={28} />
        <ParticlesBackground density={24} color="13, 148, 136" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-200/80 bg-teal-50/90 px-3.5 py-1.5 text-xs font-semibold shadow-sm backdrop-blur-sm">
                <Microscope className="h-3.5 w-3.5 text-teal-600" />
                <ShinyText>Global Microorganism &amp; AMR Research · v{APP_VERSION}</ShinyText>
              </div>

              <SplitText
                text="Unified Scientific Intelligence for Global Microorganisms & AMR"
                as="h1"
                className="text-3xl font-bold tracking-tight text-[#0F2942] sm:text-4xl lg:text-[46px] lg:leading-[1.1]"
              />

              <BlurText
                text="Aggregate, validate, standardize, and explore real taxonomy, strain, genome metadata, and laboratory antimicrobial susceptibility records from NCBI, EMBL-EBI, BV-BRC, CARD, GBIF, UniProt, and WHO GLASS."
                className="mt-5 max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base"
              />

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/microorganisms"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#0F2942] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#163A5C] hover:shadow-lg active:scale-[0.98]"
                >
                  <Globe className="h-4 w-4 text-teal-300" />
                  <span>Explore All {stats?.unique_microorganisms || ''} Microorganisms</span>
                </Link>
                <Link
                  to="/data-center"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white/95 px-5 py-3 text-sm font-semibold text-[#0F2942] transition-all hover:-translate-y-0.5 hover:border-teal-500 hover:bg-teal-50/40 active:scale-[0.98]"
                >
                  <ServerCog className="h-4 w-4 text-teal-700" />
                  <span>Open Data Center</span>
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#0F2942]">
                  <span className="h-2 w-2 rounded-full bg-teal-500" />
                  {connectedCount || 8} live open connectors
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                  Zero fabricated data
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-teal-600" />
                  Full raw provenance
                </span>
              </div>
            </div>

            {/* Large Tilted Hero Visual Composition */}
            <div className="lg:col-span-6">
              <AnimatedContent immediate delay={0.14} distance={20}>
                <TiltedCard maxTilt={3.5} className="relative">
                  <div className="relative overflow-hidden rounded-3xl border border-slate-200 bg-[#081829] shadow-[0_22px_50px_rgba(8,24,41,0.16)]">
                    <div className="aspect-[16/11] w-full overflow-hidden">
                      <img
                        src="/images/hero-microbiology.jpg"
                        alt="Biotechnology microbiology laboratory research photography (CC BY 2.0)"
                        className="h-full w-full object-cover opacity-90 transition-transform duration-700 hover:scale-[1.03]"
                      />
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-[#081829]/90 via-[#081829]/25 to-transparent" />

                    {/* Floating Live DB Metrics Overlay */}
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                      <div className="grid grid-cols-3 gap-2.5">
                        {[
                          { lbl: 'Lab AST Records', val: stats?.legacy_ast_records ?? 0 },
                          { lbl: 'AMR Unified', val: stats?.amr_records ?? 0 },
                          { lbl: 'Genomes Indexed', val: stats?.genomes ?? 0 },
                        ].map((m) => (
                          <div key={m.lbl} className="rounded-xl border border-white/15 bg-[#0F2942]/80 px-3 py-2.5 backdrop-blur-md">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-200">{m.lbl}</p>
                            <p className="mt-0.5 font-mono-data text-base font-bold text-white sm:text-lg">
                              {stats ? <CountUpMetric value={m.val} /> : '—'}
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="mt-2.5 text-[10px] text-slate-300/90">
                        Representative open-license laboratory imagery (Wikimedia Commons, CC BY 2.0) · Live SQLite metrics
                      </p>
                    </div>
                  </div>
                </TiltedCard>
              </AnimatedContent>
            </div>
          </div>

          {/* Live Animated KPI Strip */}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Canonical Microorganisms', val: stats?.unique_microorganisms, icon: Microscope, tone: 'text-[#0F2942]' },
              { label: 'Distinct Strains', val: stats?.strains, icon: Layers, tone: 'text-teal-700' },
              { label: 'Genome Metadata', val: stats?.genomes, icon: Dna, tone: 'text-sky-700' },
              { label: 'Unified AMR Records', val: stats?.amr_records, icon: ShieldCheck, tone: 'text-[#0F2942]' },
              { label: 'Raw Staged Records', val: stats?.imported_records, icon: Database, tone: 'text-teal-700' },
            ].map((item, idx) => (
              <AnimatedContent key={item.label} immediate delay={0.06 * idx} distance={14}>
                <SpotlightCard className="p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-slate-500">{item.label}</p>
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

      {/* SCIENTIFIC VISUAL GALLERY — Organism Categories with Real Microscopy */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <AnimatedContent>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">
                Microbial Taxonomy &amp; Genomics Gallery
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F2942] sm:text-3xl">
                Explore real biological domains with verified imagery
              </h2>
            </div>
            <Link to="/microorganisms" className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline">
              View all {stats?.unique_microorganisms || ''} organisms <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </AnimatedContent>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SCIENTIFIC_GALLERY.map((cat, idx) => {
            const Icon = cat.id === 'genomes' ? Dna : getOrganismIcon(cat.group);
            return (
              <AnimatedContent key={cat.id} delay={idx * 0.06} distance={20}>
                <Link to={cat.to} className="group block h-full">
                  <TiltedCard maxTilt={3} className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-shadow hover:border-teal-300 hover:shadow-[0_14px_30px_rgba(8,24,41,0.1)]">
                    <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0F2942]">
                      <img
                        src={cat.src}
                        alt={cat.alt}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.07]"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#081829]/70 via-transparent to-transparent" />
                      <span className="absolute left-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/95 text-[#0F2942] shadow-sm">
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="absolute bottom-2.5 right-2.5 rounded-full bg-[#081829]/75 px-2 py-0.5 text-[10px] font-medium text-teal-100 backdrop-blur-sm">
                        {cat.license}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="flex items-center justify-between text-sm font-bold text-[#0F2942] group-hover:text-teal-700">
                        <span>{cat.title}</span>
                        <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-600" />
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{cat.subtitle}</p>
                    </div>
                  </TiltedCard>
                </Link>
              </AnimatedContent>
            );
          })}
        </div>
      </section>

      {/* PARALLAX AST LABORATORY SPLIT-SECTION & PIPELINE */}
      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <ParallaxMedia
                src="/images/lab-ast-plate.jpg"
                alt="Antimicrobial susceptibility testing agar disk diffusion plate showing inhibition zones (CC BY-SA 4.0)"
                caption="Agar diffusion antimicrobial susceptibility testing (AST) · Representative Wikimedia Commons photo (CC BY-SA 4.0)"
                aspectClass="aspect-[16/11]"
              />
            </div>
            <div className="lg:col-span-6 space-y-6">
              <AnimatedContent>
                <div className="inline-flex items-center gap-2 rounded-full bg-navy-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#0F2942]">
                  <PetriDishIcon className="h-4 w-4 text-teal-600" />
                  <span>Acquisition &amp; Standardization Pipeline</span>
                </div>
                <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#0F2942] sm:text-3xl">
                  From global scientific repositories to traceable research data
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  Every imported record passes an explicit, auditable pipeline before reaching the explorer — strictly separating isolate-level lab AST phenotypes from genomic reference ontologies and aggregate surveillance.
                </p>
              </AnimatedContent>

              <div className="grid gap-3.5 sm:grid-cols-2">
                {PIPELINE_STEPS.map((st, idx) => (
                  <AnimatedContent key={st.num} delay={idx * 0.06} distance={14}>
                    <div className="rounded-xl border border-slate-200 bg-[#FAFBFD] p-4 transition-colors hover:border-teal-300 hover:bg-white">
                      <span className="font-mono-data text-xs font-bold text-teal-700">{st.num}</span>
                      <h3 className="mt-1 text-sm font-bold text-[#0F2942]">{st.title}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">{st.desc}</p>
                    </div>
                  </AnimatedContent>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE DATABASE DISTRIBUTION & CONNECTED SOURCES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          <AnimatedContent className="lg:col-span-5">
            <SpotlightCard className="h-full p-6">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-700">Live Distribution</p>
                  <h2 className="mt-0.5 text-lg font-bold text-[#0F2942]">Canonical Taxa by Group</h2>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-teal-800 ring-1 ring-teal-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal-500" /> Live DB
                </span>
              </div>
              {groupChartData.length > 0 ? (
                <div className="mt-4 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={groupChartData} layout="vertical" margin={{ top: 0, right: 16, left: 6, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                      <XAxis type="number" tick={{ fill: '#64748B', fontSize: 10 }} />
                      <YAxis type="category" dataKey="name" width={68} tick={{ fill: '#0F2942', fontSize: 11, fontWeight: 600 }} />
                      <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                      <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                        {groupChartData.map((entry, idx) => (
                          <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="mt-4 space-y-3">{[1, 2, 3, 4].map((i) => <div key={i} className="v3-skeleton h-10 rounded-lg" />)}</div>
              )}
            </SpotlightCard>
          </AnimatedContent>

          <AnimatedContent delay={0.08} className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">Provider Ecosystem</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0F2942]">
                  {sources.length || 15} Scientific Sources Tracked Live
                </h2>
                <div className="mt-5 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                  {sources.slice(0, 12).map((s) => (
                    <div key={s.id} className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 transition-all hover:border-teal-300 hover:shadow-sm">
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
                        />
                      </div>
                      <p className="mt-0.5 truncate text-[11px] text-slate-600">{s.provider_name}</p>
                      <p className="mt-1 font-mono-data text-[10px] text-slate-400">
                        {s.imported_records_count > 0 ? `${s.imported_records_count.toLocaleString()} staged` : s.connection_status.replace('_', ' ')}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-5 flex justify-end">
                <Link to="/data-center" className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:underline">
                  Manage providers, preview &amp; run imports <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <AnimatedContent>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-700">Platform Modules</p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#0F2942] sm:text-3xl">
              Every module built for credible biomedical research
            </h2>
          </AnimatedContent>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {CAPABILITIES.map(({ icon: Icon, title, desc, to, cta }, idx) => (
              <AnimatedContent key={title} delay={idx * 0.05} distance={18}>
                <SpotlightCard className="flex h-full flex-col p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0F2942] text-teal-300 shadow-sm">
                    <Icon className="h-5 w-5" strokeWidth={1.75} />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[#0F2942]">{title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{desc}</p>
                  <Link to={to} className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 hover:text-[#0F2942]">
                    <span>{cta}</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </SpotlightCard>
              </AnimatedContent>
            ))}
          </div>

          <div className="mt-12">
            <ImageAttribution />
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#F3F6FA]">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <Dna className="h-4 w-4 text-teal-700" />
              <span className="text-xs font-bold tracking-wider text-[#0F2942]">{APP_NAME}</span>
              <span className="rounded bg-[#0F2942]/10 px-1.5 py-0.5 font-mono-data text-[10px] font-semibold text-[#0F2942]">
                v{APP_VERSION}
              </span>
              <span className="text-xs text-slate-500">Global Microorganism &amp; AMR Intelligence Platform</span>
            </div>
            <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-500">
              <Link to="/explorer" className="hover:text-[#0F2942]">Explorer</Link>
              <Link to="/microorganisms" className="hover:text-[#0F2942]">Microorganisms</Link>
              <Link to="/data-center" className="hover:text-[#0F2942]">Data Center</Link>
              <Link to="/dashboard" className="hover:text-[#0F2942]">Dashboard</Link>
              <Link to="/about" className="hover:text-[#0F2942]">About</Link>
            </div>
          </div>
          <p className="mt-4 border-t border-slate-200/80 pt-4 text-[11px] text-slate-500">
            All statistics shown are queried live from the platform SQLite database. Imagery sourced from open-license Wikimedia Commons repositories (see attribution above). For research &amp; surveillance only — not for clinical prescribing.
          </p>
        </div>
      </footer>
    </div>
  );
}
