import React, { useEffect, useRef, useState } from 'react';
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
  ArrowDown,
  ArrowUpRight,
  Menu,
  X,
  Globe,
  ServerCog,
  GitCompareArrows,
  BarChart3,
  FileText,
  Pill,
  Layers,
  ShieldCheck,
  Database,
  Microscope,
} from 'lucide-react';
import { fetchDataCenterStats, fetchDataCenterSources } from '../services/dataCenterApi';
import { APP_NAME, APP_VERSION } from '../config/version';
import { SCIENTIFIC_GALLERY } from '../utils/organismMedia';
import { getOrganismIcon } from '../components/ScientificIcons';
import ImageAttribution from '../components/ImageAttribution';
import {
  BrandLogoFlat,
  FlatIconGenome,
  FlatIconShield,
  FlatIconMicrobes,
} from '../components/FlatIcons';
import SplitText from '../components/reactbits/SplitText';
import ScrollRevealText from '../components/reactbits/ScrollRevealText';
import AnimatedContent from '../components/reactbits/AnimatedContent';
import SpotlightCard from '../components/reactbits/SpotlightCard';
import ParallaxMedia from '../components/reactbits/ParallaxMedia';
import CountUpMetric from '../components/reactbits/CountUpMetric';
import ScrollProgressBar from '../components/reactbits/ScrollProgressBar';
import { gsap, useGSAP, prefersReducedMotion } from '../motion/gsapConfig';

const NAV_LINKS = [
  { to: '/microorganisms', label: 'Directory' },
  { to: '/explorer', label: 'Explorer' },
  { to: '/ast-comparison', label: 'AST Matrix' },
  { to: '/amr-analytics', label: 'Analytics' },
  { to: '/data-center', label: 'Data Center' },
];

const TAX_RANKS = [
  { rank: 'Domain', note: 'Bacteria · Archaea · Eukaryota · Viruses' },
  { rank: 'Phylum & Class', note: 'Pseudomonadota, Bacillota, Ascomycota, Apicomplexa' },
  { rank: 'Order & Family', note: 'Enterobacterales, Staphylococcaceae, Coronaviridae' },
  { rank: 'Genus & Species', note: 'Canonical binomial matching with synonym tracking' },
  { rank: 'Strain & Serovar', note: 'Isolated strain identity — never merged across strains' },
];

const GALLERY_STRIP = [
  ...SCIENTIFIC_GALLERY,
  {
    id: 'ast-plate',
    group: 'AST Plate',
    title: 'Susceptibility Testing',
    subtitle: 'Agar disk diffusion & broth microdilution phenotypes',
    src: '/images/lab-ast-plate.jpg',
    alt: 'Kirby-Bauer agar diffusion susceptibility testing plate',
    license: 'CC BY-SA 4.0',
    to: '/ast-comparison',
  },
];

const BAR_COLORS = ['#0F2942', '#0D9488', '#0284C7', '#0F766E', '#1D4B7A', '#0369A1', '#475569', '#94A3B8'];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [stats, setStats] = useState(null);
  const [sources, setSources] = useState([]);
  const heroRef = useRef(null);
  const heroBgRef = useRef(null);

  useGSAP(
    () => {
      if (prefersReducedMotion() || !heroRef.current || !heroBgRef.current) return;
      gsap.fromTo(
        heroBgRef.current,
        { y: 0, scale: 1.04 },
        {
          y: 96,
          scale: 1.1,
          ease: 'none',
          scrollTrigger: {
            trigger: heroRef.current,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    },
    { scope: heroRef }
  );

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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
    <div className="min-h-screen bg-[#F8F8F6] text-[#1A1A1A]">
      <ScrollProgressBar />

      {/* Editorial Sticky Navbar */}
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'border-b border-[#E5E5E0] bg-[#F8F8F6]/90 backdrop-blur-md'
            : 'border-b border-white/10 bg-[#081829]/25 backdrop-blur-sm'
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-10">
          <Link to="/" className="group flex items-center gap-2.5">
            <BrandLogoFlat className="h-9 w-9 shrink-0 shadow-md transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3" />
            <div className="leading-tight">
              <span
                className={`font-display block text-[13px] font-bold tracking-[0.12em] ${
                  scrolled ? 'text-[#1A1A1A]' : 'text-white'
                }`}
              >
                MICROBIAL
              </span>
              <span
                className={`block text-[9px] font-semibold uppercase tracking-[0.22em] ${
                  scrolled ? 'text-teal-700' : 'text-teal-200'
                }`}
              >
                INTELLIGENCE · v{APP_VERSION}
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  scrolled
                    ? 'text-slate-600 hover:bg-[#1A1A1A]/5 hover:text-[#1A1A1A]'
                    : 'text-slate-100/90 hover:bg-white/15 hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className={`v32-pill hidden px-4 py-1.5 text-xs sm:inline-flex ${
                scrolled
                  ? 'border border-[#D8D8D2] bg-white text-[#1A1A1A] hover:border-[#1A1A1A]/40'
                  : 'border border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20'
              }`}
            >
              Sign In
            </Link>
            <Link
              to="/explorer"
              className={`v32-pill hidden px-4 py-1.5 text-xs sm:inline-flex ${
                scrolled
                  ? 'bg-[#0F2942] text-white hover:bg-[#163A5C]'
                  : 'bg-white text-[#0F2942] hover:bg-teal-50'
              }`}
            >
              <span>Launch</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className={`rounded-full p-2 lg:hidden ${
                scrolled ? 'border border-[#D8D8D2] text-[#1A1A1A]' : 'border border-white/30 text-white'
              }`}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-[#E5E5E0] bg-[#F8F8F6] px-5 py-4 lg:hidden">
            <div className="flex flex-col space-y-1">
              {NAV_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-[#1A1A1A] hover:bg-white"
                >
                  {item.label}
                </Link>
              ))}
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="mt-2 rounded-full bg-[#0F2942] px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Sign In / Register
              </Link>
            </div>
          </nav>
        )}
      </header>

      {/* 0. VITALIS-INSPIRED FULL-VIEWPORT HERO (100svh) fading into #F8F8F6 */}
      <section
        ref={heroRef}
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#F8F8F6] pt-20 text-[#1A1A1A]"
      >
        {/* Softly blurred, masked parallax backdrop */}
        <div
          ref={heroBgRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden will-change-transform"
        >
          <img
            src="/images/hero-microbiology.jpg"
            alt="Biotechnology research laboratory (CC BY 2.0)"
            className="h-full w-full object-cover object-center opacity-55 blur-[2px] saturate-[0.88]"
          />
          {/* Top-to-bottom veil fading smoothly into #F8F8F6 cream surface */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(8,24,41,0.52) 0%, rgba(15,41,66,0.34) 36%, rgba(248,248,246,0.72) 76%, #F8F8F6 100%)',
            }}
          />
        </div>

        {/* Massive Editorial Brand Title across the top half */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-10 lg:pt-10">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-[#081829]/40 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-100 backdrop-blur-md">
            <Microscope className="h-3.5 w-3.5 text-teal-300" />
            Open Scientific Research Platform · v{APP_VERSION}
          </p>

          <SplitText
            text="Microbial Intelligence"
            as="h1"
            stagger={0.06}
            className="font-display w-full text-[clamp(2.25rem,8.2vw,8rem)] font-bold leading-[0.94] tracking-[-0.04em] text-white drop-shadow-[0_2px_24px_rgba(8,24,41,0.28)]"
          />
        </div>

        {/* Bottom half resting cleanly over the #F8F8F6 surface fade */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-10 pt-14 sm:px-6 lg:px-10 lg:pb-14">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="max-w-2xl text-base leading-relaxed text-[#1A1A1A] sm:text-lg">
                An editorial-grade research database uniting verified global microorganism taxonomy,
                strain-aware genome metadata, and laboratory-confirmed antimicrobial resistance
                records — with complete provenance and zero fabricated data.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  to="/microorganisms"
                  className="v32-pill bg-[#1A1A1A] px-6 py-3.5 text-sm text-white shadow-sm hover:bg-[#0F2942]"
                >
                  <Globe className="h-4 w-4 text-teal-300" />
                  <span>
                    Explore {stats?.unique_microorganisms ? stats.unique_microorganisms.toLocaleString() : ''} Microorganisms
                  </span>
                </Link>
                <Link
                  to="/data-center"
                  className="v32-pill vitalis-glass px-6 py-3.5 text-sm text-[#1A1A1A] hover:bg-white"
                >
                  <ServerCog className="h-4 w-4 text-teal-700" />
                  <span>Data Import Center</span>
                </Link>
              </div>
            </div>

            {/* Glassmorphic Scientific Statistics Column */}
            <div className="lg:col-span-5">
              <AnimatedContent immediate delay={0.2} distance={18}>
                <div className="vitalis-glass divide-y divide-black/[0.08] rounded-2xl p-5 shadow-[0_8px_32px_rgba(8,24,41,0.06)]">
                  {[
                    { label: 'Canonical Microorganisms', val: stats?.unique_microorganisms },
                    { label: 'Unified AMR Records', val: stats?.amr_records },
                    { label: 'Genome Metadata Records', val: stats?.genomes },
                    { label: 'Live Connected Providers', val: connectedCount || null },
                  ].map((item) => (
                    <div key={item.label} className="flex items-baseline justify-between py-2.5 first:pt-0.5 last:pb-0.5">
                      <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[#666666]">
                        {item.label}
                      </span>
                      <span className="font-mono-data text-lg font-semibold text-[#1A1A1A]">
                        {typeof item.val === 'number' ? <CountUpMetric value={item.val} /> : '—'}
                      </span>
                    </div>
                  ))}
                  <p className="pt-2.5 text-[10px] text-[#666666]">
                    Queried live from platform SQLite · CC BY 2.0 lab imagery
                  </p>
                </div>
              </AnimatedContent>
            </div>
          </div>

          <a
            href="#manifesto"
            className="mt-8 hidden items-center gap-2 text-[11px] font-medium uppercase tracking-[0.2em] text-[#666666] transition-colors hover:text-[#1A1A1A] lg:inline-flex"
          >
            <ArrowDown className="h-3.5 w-3.5" />
            <span>Scroll to explore</span>
          </a>
        </div>
      </section>

      {/* MANIFESTO — 10+ style left micro-stat callout + Scroll-Linked Word Opacity Reveal */}
      <section id="manifesto" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-10 lg:py-32">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-3">
            <div className="border-t border-black/[0.08] pt-5">
              <p className="font-display text-[clamp(2.4rem,4vw,3.4rem)] font-semibold leading-none tracking-[-0.03em] text-[#1A1A1A]">
                {sources.length || 15}+
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#666666]">
                Global Scientific Providers
              </p>
              <p className="mt-4 text-xs leading-relaxed text-[#666666]">
                Verified public taxonomy, genomic ontology &amp; laboratory AST archives integrated in one auditable layer.
              </p>
            </div>
          </div>
          <div className="lg:col-span-9">
            <p className="mb-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-teal-700">
              Scientific Manifesto
            </p>
            <ScrollRevealText
              text="Antimicrobial resistance crosses species, laboratories, and borders. Reliable research requires connecting authoritative taxonomy, distinct strains, genomic resistance mechanisms, and real laboratory phenotypes inside one transparent platform — never mixing ontologies with clinical claims."
              as="h2"
              className="font-display text-[clamp(1.65rem,3.2vw,2.65rem)] font-semibold leading-[1.26] tracking-[-0.02em] text-[#1A1A1A]"
            />
          </div>
        </div>
      </section>

      {/* CHAPTER 01: Discover Microorganisms */}
      <section className="border-t border-black/[0.08] bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <AnimatedContent className="lg:col-span-5 space-y-6">
              <p className="font-mono-data text-xs font-semibold tracking-[0.18em] text-teal-700">
                01 / DISCOVER MICROORGANISMS
              </p>
              <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.8rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#1A1A1A]">
                Every biological domain, verified at the source.
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Browse Bacteria, Viruses, Fungi, Yeasts, Archaea, Parasites, and Protozoa
                synchronized from UniProt Taxonomy, GBIF Backbone, NCBI Datasets v2, EMBL-EBI ENA,
                and BV-BRC — complete with synonyms, cross-source IDs, and quality flags.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-2">
                {groupChartData.slice(0, 6).map((g) => {
                  const Icon = getOrganismIcon(g.name);
                  return (
                    <Link
                      key={g.name}
                      to={`/microorganisms?group=${encodeURIComponent(g.name)}`}
                      className="flex items-center justify-between rounded-xl border border-[#E5E5E0] bg-[#F8F8F6] px-3.5 py-2.5 text-xs transition-colors hover:border-teal-400 hover:bg-white"
                    >
                      <span className="flex items-center gap-2 font-semibold text-[#1A1A1A]">
                        <Icon className="h-4 w-4 text-teal-700" />
                        {g.name}
                      </span>
                      <span className="font-mono-data text-slate-500">{g.count.toLocaleString()}</span>
                    </Link>
                  );
                })}
              </div>
              <Link to="/microorganisms" className="v32-pill bg-[#0F2942] px-5 py-2.5 text-xs text-white hover:bg-[#163A5C]">
                Open Full Directory <ArrowRight className="h-3.5 w-3.5 text-teal-300" />
              </Link>
            </AnimatedContent>

            <div className="lg:col-span-7">
              <ParallaxMedia
                src="/images/cat-bacteria.jpg"
                alt="Escherichia coli EMB agar culture plate micrograph (CC BY 4.0)"
                caption="Escherichia coli EMB culture · Open-license Wikimedia Commons (CC BY 4.0)"
                aspectClass="aspect-[16/10]"
                className="rounded-3xl border-[#E5E5E0] shadow-[0_20px_50px_rgba(8,24,41,0.08)]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* CHAPTER 02: Explore Biological Classification (Sticky Storytelling) */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start space-y-5">
            <p className="font-mono-data text-xs font-semibold tracking-[0.18em] text-teal-700">
              02 / BIOLOGICAL CLASSIFICATION
            </p>
            <h2 className="font-display text-[clamp(1.85rem,3vw,2.65rem)] font-bold leading-[1.12] tracking-[-0.025em] text-[#1A1A1A]">
              Hierarchical taxonomy without silent merging.
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              Missing ranks remain NULL. Distinct strains are never collapsed into a single
              species record. Cross-source disagreements are preserved and flagged for curator
              review.
            </p>
            <Link to="/explorer" className="v32-pill border border-[#D8D8D2] bg-white px-5 py-2.5 text-xs text-[#1A1A1A] hover:border-[#0F2942]">
              Inspect Taxonomy Trees <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="space-y-3 lg:col-span-7">
            {TAX_RANKS.map((item, idx) => (
              <AnimatedContent key={item.rank} delay={idx * 0.05} distance={14}>
                <div className="flex flex-col justify-between gap-2 rounded-2xl border border-[#E5E5E0] bg-white px-6 py-5 transition-all hover:border-teal-300 hover:shadow-sm sm:flex-row sm:items-center">
                  <div className="flex items-center gap-4">
                    <span className="font-mono-data text-xs font-bold text-teal-700">0{idx + 1}</span>
                    <span className="font-display text-base font-bold text-[#1A1A1A]">{item.rank}</span>
                  </div>
                  <p className="text-xs text-slate-600 sm:text-right">{item.note}</p>
                </div>
              </AnimatedContent>
            ))}
          </div>
        </div>
      </section>

      {/* CHAPTER 03: Understand Antimicrobial Resistance (Full-Width Microscopy Split) */}
      <section className="relative overflow-hidden bg-[#0F2942] py-20 text-white lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <ParallaxMedia
                src="/images/lab-ast-plate.jpg"
                alt="Antimicrobial susceptibility testing agar disk diffusion plate (CC BY-SA 4.0)"
                caption="Kirby-Bauer disk diffusion AST plate · Representative photo (CC BY-SA 4.0)"
                aspectClass="aspect-[16/10]"
                className="rounded-3xl border-white/15 shadow-2xl"
              />
            </div>
            <AnimatedContent className="lg:col-span-5 space-y-6">
              <p className="font-mono-data text-xs font-semibold tracking-[0.18em] text-teal-300">
                03 / ANTIMICROBIAL RESISTANCE
              </p>
              <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.025em]">
                Phenotypic truth, separated from genomic ontology.
              </h2>
              <p className="text-sm leading-relaxed text-slate-200/90 sm:text-base">
                Laboratory-confirmed S/I/R phenotypes and MIC distributions are never blended with
                CARD resistance gene catalogs or aggregate country surveillance rates.
              </p>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-200">Phenotypic AST</p>
                  <p className="mt-1 font-mono-data text-2xl font-bold">
                    {stats?.amr_by_evidence_type?.phenotypic ? (
                      <CountUpMetric value={stats.amr_by_evidence_type.phenotypic} />
                    ) : '—'}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-200">AMR Ontology</p>
                  <p className="mt-1 font-mono-data text-2xl font-bold">
                    {stats?.amr_by_evidence_type?.reference_ontology ? (
                      <CountUpMetric value={stats.amr_by_evidence_type.reference_ontology} />
                    ) : '—'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link to="/ast-comparison" className="v32-pill bg-teal-500 px-5 py-2.5 text-xs text-white hover:bg-teal-400">
                  <GitCompareArrows className="h-3.5 w-3.5" /> AST Comparison
                </Link>
                <Link to="/amr-analytics" className="v32-pill border border-white/25 bg-white/10 px-5 py-2.5 text-xs text-white hover:bg-white/20">
                  <BarChart3 className="h-3.5 w-3.5" /> AMR Analytics
                </Link>
              </div>
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* CHAPTER 04 & 05: Global Datasets & Connected Research Databases */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="grid gap-10 lg:grid-cols-12">
          <AnimatedContent className="lg:col-span-5">
            <SpotlightCard className="h-full border-[#E5E5E0] p-6">
              <p className="font-mono-data text-[11px] font-semibold tracking-[0.18em] text-teal-700">
                04 / GLOBAL DATASETS
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#1A1A1A]">
                Live distribution across taxa
              </h2>
              <p className="mt-1.5 text-xs text-slate-600">
                Real canonical counts queried directly from SQLite.
              </p>
              {groupChartData.length > 0 ? (
                <div className="mt-5 h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={groupChartData} layout="vertical" margin={{ top: 0, right: 18, left: 6, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E0" horizontal={false} />
                      <XAxis type="number" tick={{ fill: '#64748B', fontSize: 10 }} />
                      <YAxis type="category" dataKey="name" width={68} tick={{ fill: '#1A1A1A', fontSize: 11, fontWeight: 600 }} />
                      <Tooltip contentStyle={{ borderRadius: '10px', fontSize: '12px', border: '1px solid #E5E5E0' }} />
                      <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                        {groupChartData.map((entry, idx) => (
                          <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="mt-5 space-y-3">{[1, 2, 3, 4].map((i) => <div key={i} className="v3-skeleton h-9 rounded-lg" />)}</div>
              )}
            </SpotlightCard>
          </AnimatedContent>

          <AnimatedContent delay={0.08} className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <p className="font-mono-data text-[11px] font-semibold tracking-[0.18em] text-teal-700">
                05 / CONNECTED RESEARCH DATABASES
              </p>
              <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-[#1A1A1A] sm:text-3xl">
                {sources.length || 15} authoritative providers, honestly monitored
              </h2>
              <div className="mt-6 grid gap-2.5 sm:grid-cols-2 md:grid-cols-3">
                {sources.map((s) => (
                  <div
                    key={s.id}
                    className="rounded-xl border border-[#E5E5E0] bg-white px-3.5 py-2.5 transition-all hover:border-teal-300 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono-data text-[11px] font-bold uppercase text-[#1A1A1A]">
                        {s.id.replace('_', '-')}
                      </span>
                      <span
                        className={`h-2 w-2 shrink-0 rounded-full ${
                          s.connection_status === 'connected'
                            ? 'bg-teal-500'
                            : s.connection_status === 'cached'
                              ? 'bg-sky-500'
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
                      {s.imported_records_count > 0
                        ? `${s.imported_records_count.toLocaleString()} staged`
                        : s.connection_status.replace('_', ' ')}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-6">
              <Link to="/data-center" className="v32-pill border border-[#D8D8D2] bg-white px-5 py-2.5 text-xs text-[#1A1A1A] hover:border-[#0F2942]">
                <Database className="h-3.5 w-3.5 text-teal-700" />
                Manage Connections &amp; Imports
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </AnimatedContent>
        </div>
      </section>

      {/* CHAPTER 06: Analyze Genomic Information */}
      <section className="border-t border-black/[0.08] bg-white py-20 lg:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-10">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <ParallaxMedia
                src="/images/cat-genome.jpg"
                alt="DNA double helix molecular model (Public domain)"
                caption="DNA double helix reference model · Public domain (Wikimedia Commons)"
                aspectClass="aspect-[16/11]"
                className="rounded-3xl border-[#E5E5E0]"
              />
            </div>
            <AnimatedContent className="lg:col-span-6 space-y-6">
              <p className="font-mono-data text-xs font-semibold tracking-[0.18em] text-teal-700">
                06 / GENOMIC INFORMATION
              </p>
              <h2 className="font-display text-[clamp(1.85rem,3.2vw,2.75rem)] font-bold leading-[1.1] tracking-[-0.025em] text-[#1A1A1A]">
                Metadata-first genome tracking without archive bloat.
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                Reference assemblies, BioSample &amp; BioProject accessions, GC content, and
                curated CARD v4.0.2 &amp; NCBI AMRFinderPlus resistance determinants linked cleanly
                to each microorganism.
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: 'Genomes', val: stats?.genomes, FlatIcon: FlatIconGenome },
                  { label: 'CARD Genes', val: stats?.legacy_card_genes, FlatIcon: FlatIconShield },
                  { label: 'Distinct Strains', val: stats?.strains, FlatIcon: FlatIconMicrobes },
                ].map((k) => (
                  <div key={k.label} className="pitch-chart-card rounded-2xl border border-[#E5E5E0] bg-[#F8F8F6] p-4">
                    <k.FlatIcon size={28} />
                    <p className="mt-2 font-mono-data text-xl font-bold text-[#1A1A1A]">
                      {typeof k.val === 'number' ? <CountUpMetric value={k.val} /> : '—'}
                    </p>
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">{k.label}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Link to="/antibiotics" className="v32-pill bg-[#0F2942] px-5 py-2.5 text-xs text-white hover:bg-[#163A5C]">
                  <Pill className="h-3.5 w-3.5 text-teal-300" /> Antibiotics &amp; Genes
                </Link>
                <Link to="/datasets" className="v32-pill border border-[#D8D8D2] bg-white px-5 py-2.5 text-xs text-[#1A1A1A] hover:border-[#0F2942]">
                  Real Data &amp; ML
                </Link>
              </div>
            </AnimatedContent>
          </div>
        </div>
      </section>

      {/* CHAPTER 07: Support Microbiology Research — Horizontal Microscopy Gallery */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-10 lg:py-28">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="font-mono-data text-xs font-semibold tracking-[0.18em] text-teal-700">
              07 / SUPPORT MICROBIOLOGY RESEARCH
            </p>
            <h2 className="font-display mt-2 text-[clamp(1.85rem,3vw,2.65rem)] font-bold tracking-[-0.025em] text-[#1A1A1A]">
              Explore verified imagery &amp; open research tools
            </h2>
          </div>
          <Link to="/reports" className="v32-pill bg-[#0F2942] px-5 py-2.5 text-xs text-white hover:bg-[#163A5C]">
            <FileText className="h-3.5 w-3.5 text-teal-300" /> Reports &amp; Exports
          </Link>
        </div>

        <div
          data-lenis-prevent
          className="custom-scrollbar mt-10 flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory"
        >
          {GALLERY_STRIP.map((card) => (
            <Link
              key={card.id}
              to={card.to}
              className="group w-[290px] shrink-0 snap-start overflow-hidden rounded-3xl border border-[#E5E5E0] bg-white transition-all hover:border-teal-300 hover:shadow-[0_16px_38px_rgba(8,24,41,0.09)] sm:w-[320px]"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-[#081829]">
                <img
                  src={card.src}
                  alt={card.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.07]"
                />
                <span className="absolute right-3 top-3 rounded-full bg-[#081829]/75 px-2.5 py-0.5 text-[10px] font-medium text-teal-100 backdrop-blur-sm">
                  {card.license}
                </span>
              </div>
              <div className="p-5">
                <h3 className="flex items-center justify-between font-display text-base font-bold text-[#1A1A1A] group-hover:text-teal-700">
                  <span>{card.title}</span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-600" />
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{card.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-12">
          <ImageAttribution />
        </div>
      </section>

      {/* Editorial Footer */}
      <footer className="border-t border-black/[0.08] bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-2.5">
              <Dna className="h-4 w-4 text-teal-700" />
              <span className="font-display text-xs font-bold tracking-[0.12em] text-[#1A1A1A]">{APP_NAME}</span>
              <span className="rounded-full bg-[#F8F8F6] px-2.5 py-0.5 font-mono-data text-[10px] font-semibold text-[#0F2942] ring-1 ring-[#E5E5E0]">
                v{APP_VERSION}
              </span>
            </div>
            <div className="flex flex-wrap gap-5 text-xs font-medium text-slate-600">
              <Link to="/microorganisms" className="hover:text-[#1A1A1A]">Directory</Link>
              <Link to="/explorer" className="hover:text-[#1A1A1A]">Explorer</Link>
              <Link to="/data-center" className="hover:text-[#1A1A1A]">Data Center</Link>
              <Link to="/dashboard" className="hover:text-[#1A1A1A]">Dashboard</Link>
              <Link to="/about" className="hover:text-[#1A1A1A]">About</Link>
            </div>
          </div>
          <p className="mt-6 border-t border-[#E5E5E0] pt-5 text-[11px] text-slate-500">
            All database statistics shown on this page are queried live from SQLite. Scientific imagery sourced from open-license Wikimedia Commons archives with attribution above. Intended strictly for microbiology research &amp; surveillance — not clinical prescribing.
          </p>
        </div>
      </footer>
    </div>
  );
}
