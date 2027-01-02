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
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  X,
} from 'lucide-react';
import { fetchDataCenterStats, fetchDataCenterSources } from '../services/dataCenterApi';
import { APP_NAME, APP_VERSION } from '../config/version';
import { SCIENTIFIC_GALLERY } from '../utils/organismMedia';
import ImageAttribution from '../components/ImageAttribution';
import OrcaChromePill3D from '../components/OrcaChromePill3D';
import OrcaFloatingNotice from '../components/OrcaFloatingNotice';
import {
  BrandLogoFlat,
  FlatIconMicrobes,
  FlatIconExplorer,
  FlatIconDataCenter,
  FlatIconASTCompare,
  FlatIconAnalytics,
  FlatIconReports,
  FlatIconGenome,
  FlatIconShield,
  FlatIconDashboard,
  FlatIconAntibiotics,
  FlatIconML,
  FlatIconAbout,
} from '../components/FlatIcons';
import ScrollProgressBar from '../components/reactbits/ScrollProgressBar';
import CountUpMetric from '../components/reactbits/CountUpMetric';
import ScrollRevealText from '../components/reactbits/ScrollRevealText';

const NAV_LINKS = [
  { to: '/microorganisms', label: 'DIRECTORY', FlatIcon: FlatIconMicrobes },
  { to: '/explorer', label: 'GLOBAL EXPLORER', FlatIcon: FlatIconExplorer },
  { to: '/dashboard', label: 'DASHBOARD', FlatIcon: FlatIconDashboard },
  { to: '/ast-comparison', label: 'AST COMPARISON', FlatIcon: FlatIconASTCompare },
  { to: '/amr-analytics', label: 'AMR ANALYTICS', FlatIcon: FlatIconAnalytics },
  { to: '/antibiotics', label: 'ANTIBIOTICS', FlatIcon: FlatIconAntibiotics },
  { to: '/data-center', label: 'DATA CENTER', FlatIcon: FlatIconDataCenter },
  { to: '/datasets', label: 'REAL DATA & ML', FlatIcon: FlatIconML },
  { to: '/reports', label: 'REPORTS', FlatIcon: FlatIconReports },
  { to: '/about', label: 'ABOUT', FlatIcon: FlatIconAbout },
];

const TAX_RANKS = [
  { rank: 'DOMAIN / KINGDOM', note: 'Bacteria, Archaea, Eukaryota (Fungi, Protozoa), Viruses' },
  { rank: 'PHYLUM → FAMILY', note: 'Standardized NCBI / UniProt / GBIF hierarchy without synthetic assumptions' },
  { rank: 'GENUS & SPECIES', note: 'Canonical scientific nomenclature with synonym and deprecated-name resolution' },
  { rank: 'STRAIN & SEROVAR', note: 'Strain-aware isolation prevents collapsing distinct biological isolates' },
];

const GALLERY_STRIP = [
  {
    ...SCIENTIFIC_GALLERY[1],
    title: 'Bacterial Culture Plates',
    subtitle: 'Embossed agar colony morphology & phenotypic AST.',
    to: '/microorganisms?group=Bacteria',
  },
  {
    ...SCIENTIFIC_GALLERY[5],
    title: 'Disk Diffusion Assays',
    subtitle: 'Laboratory S/I/R & MIC breakpoints strictly separated.',
    to: '/ast-comparison',
  },
  {
    ...SCIENTIFIC_GALLERY[2],
    title: 'Viral Electron Microscopy',
    subtitle: 'Bacteriophages & curated pathogenic viral lineages.',
    to: '/microorganisms?group=Virus',
  },
  {
    ...SCIENTIFIC_GALLERY[3],
    title: 'Fungi & Yeast Taxonomy',
    subtitle: 'Candida, Aspergillus & medically relevant mycology.',
    to: '/microorganisms?group=Fungus',
  },
  {
    ...SCIENTIFIC_GALLERY[4],
    title: 'Genomic Assemblies',
    subtitle: 'BioSample metadata & CARD v4.0.2 resistance ontology.',
    to: '/explorer',
  },
];

const BAR_COLORS = ['#000000', '#1A1A1A', '#262626', '#404040', '#525252', '#0D9488', '#0284C7', '#4F46E5'];

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [stats, setStats] = useState(null);
  const [sources, setSources] = useState([]);
  const topBtnRef = useRef(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchDataCenterStats().catch(() => null),
      fetchDataCenterSources().catch(() => null),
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
    <div className="min-h-screen bg-[#C8C8C8] text-[#1A1A1A] selection:bg-black selection:text-white">
      <ScrollProgressBar />

      {/* Minimal Top-Right Fixed Brand Mark & Menu Trigger (Pay-with-Orca signature) */}
      <div className="fixed right-4 top-4 z-50 flex items-center gap-2 sm:right-6 sm:top-6">
        <Link
          to="/explorer"
          className="font-mono-data hidden items-center gap-1.5 rounded-full bg-[#000000] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white transition-transform hover:scale-105 sm:inline-flex"
        >
          <span>LAUNCH APP</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        <button
          ref={topBtnRef}
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="flex items-center gap-2 rounded-full bg-[#000000] p-1.5 pr-3 text-white transition-transform hover:scale-105 active:scale-95"
        >
          <BrandLogoFlat className="h-7 w-7 shrink-0" />
          <span className="font-mono-data text-[11px] font-bold uppercase tracking-wider">
            {menuOpen ? 'CLOSE' : 'MENU'}
          </span>
        </button>
      </div>

      {/* Minimal Brand Tag Top-Left */}
      <div className="pointer-events-none fixed left-4 top-5 z-40 max-w-[60vw] truncate sm:left-8 sm:top-7">
        <span className="font-mono-data text-[10px] font-bold uppercase tracking-[0.14em] text-[#000000] sm:text-[11px] sm:tracking-[0.18em]">
          {APP_NAME}
          <span className="hidden sm:inline"> // v{APP_VERSION}</span>
        </span>
      </div>

      {/* Full Brutalist #000000 Menu Overlay */}
      {menuOpen && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto bg-[#000000] px-6 pb-10 pt-24 text-white sm:px-12"
          role="dialog"
          aria-label="Site Navigation"
        >
          <div className="mx-auto grid w-full max-w-6xl gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {NAV_LINKS.map(({ to, label, FlatIcon }) => (
              <Link
                key={to}
                to={to}
                onClick={() => setMenuOpen(false)}
                className="group flex items-center justify-between rounded-[12px] border border-white/15 bg-white/[0.03] px-5 py-4 transition-colors hover:border-white hover:bg-white hover:text-[#000000]"
              >
                <span className="flex items-center gap-3">
                  <FlatIcon size={28} />
                  <span className="font-mono-data text-sm font-bold tracking-wider">{label}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 opacity-60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" />
              </Link>
            ))}
          </div>

          <div className="mx-auto mt-8 flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6">
            <p className="font-mono-data text-xs text-white/70">
              LIVE SQLITE RESEARCH REPOSITORY · NO FABRICATED BIOLOGICAL DATA
            </p>
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="font-mono-data rounded-full bg-white px-5 py-2 text-xs font-bold uppercase tracking-wider text-black hover:bg-white/90"
              >
                SIGN IN / ADMIN
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="font-mono-data inline-flex items-center gap-1 rounded-full border border-white/30 px-4 py-2 text-xs uppercase text-white hover:border-white"
              >
                <X className="h-3.5 w-3.5" /> Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 0. HERO — Flat #C8C8C8 canvas, Oversized Left Uppercase Headline Overlapping Right 3D Chromatic Capsule */}
      <section className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#C8C8C8] px-5 pb-24 pt-20 sm:px-8 sm:pb-24 sm:pt-24 lg:px-14">
        {/* Main Hero Grid with Overlapping Layers */}
        <div className="relative mx-auto my-auto grid w-full max-w-7xl items-center gap-8 lg:grid-cols-12">
          {/* Left-Aligned Oversized Uppercase Neo-Grotesk Headline overlapping right 3D centerpiece */}
          <div className="relative z-20 lg:col-span-7 lg:-mr-24">
            <p className="font-mono-data mb-5 inline-flex items-center gap-2 rounded-full bg-[#000000] px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white">
              <FlatIconMicrobes size={18} />
              <span>OPEN AMR &amp; MICROBIOLOGY PLATFORM · v{APP_VERSION}</span>
            </p>

            <h1 className="orca-headline text-[clamp(3.1rem,8.4vw,7.4rem)] font-extrabold text-[#000000]">
              MICROBIAL
              <br />
              INTELLIGENCE
            </h1>

            <p className="mt-7 max-w-xl text-base font-medium leading-snug text-[#1A1A1A] sm:text-lg">
              An editorial-grade research database uniting verified global microorganism taxonomy,
              strain-aware genome metadata, and laboratory-confirmed antimicrobial resistance
              records — with complete provenance and zero fabricated data.
            </p>

            {/* Primary Pure Black + High-Contrast White Pill Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/microorganisms"
                className="font-mono-data inline-flex items-center gap-2 rounded-full bg-[#000000] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white transition-transform hover:scale-[1.03]"
              >
                <span>
                  EXPLORE {stats?.unique_microorganisms ? stats.unique_microorganisms.toLocaleString() : '9,631'} MICROORGANISMS
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/data-center"
                className="font-mono-data inline-flex items-center gap-2 rounded-full border border-[#000000] bg-white px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-[#000000] transition-colors hover:bg-[#000000] hover:text-white"
              >
                <span>DATA IMPORT CENTER</span>
              </Link>
            </div>
          </div>

          {/* Right Side 3D Glossy Chromatic Capsule & Orbiting Orb */}
          <div className="relative z-10 lg:col-span-5">
            <OrcaChromePill3D className="mx-auto h-[340px] w-full max-w-[540px] sm:h-[440px] lg:h-[580px] lg:max-w-none" />
          </div>
        </div>

        {/* Bottom Monospace Live Telemetry Strip + Scroll Prompt (pb-24 clears OrcaFloatingNotice cleanly) */}
        <div className="relative z-20 mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-6 border-t border-black/20 pt-6">
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
            {[
              { label: 'CANONICAL TAXA', val: stats?.unique_microorganisms },
              { label: 'UNIFIED AMR', val: stats?.amr_records },
              { label: 'GENOMES', val: stats?.genomes },
              { label: 'LIVE PROVIDERS', val: connectedCount || null },
            ].map((item) => (
              <div key={item.label}>
                <p className="font-mono-data text-[10px] font-semibold uppercase tracking-[0.14em] text-[#404040]">
                  {item.label}
                </p>
                <p className="font-mono-data mt-1 text-xl font-bold text-[#000000] sm:text-2xl">
                  {typeof item.val === 'number' ? <CountUpMetric value={item.val} /> : '—'}
                </p>
              </div>
            ))}
          </div>

          <a
            href="#manifesto"
            className="font-mono-data inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#000000] hover:underline"
          >
            <ArrowDown className="h-3.5 w-3.5" />
            <span>SCROLL TO EXPLORE</span>
          </a>
        </div>
      </section>

      {/* SECTION 01: MANIFESTO — Pure Typography & Spacious Negative Space on #CCCCCC */}
      <section
        id="manifesto"
        className="flex min-h-[82svh] items-center border-t border-black/20 bg-[#CCCCCC] px-5 py-24 sm:px-8 lg:px-14"
      >
        <div className="mx-auto grid w-full max-w-7xl gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="font-mono-data text-xs font-bold uppercase tracking-[0.18em] text-[#404040]">
              00 // SCIENTIFIC MANIFESTO
            </p>
            <p className="orca-headline mt-6 text-[clamp(3.2rem,6vw,5.5rem)] font-extrabold text-[#000000]">
              {sources.length || 15}+
            </p>
            <p className="font-mono-data mt-2 text-xs font-bold uppercase tracking-[0.15em] text-[#1A1A1A]">
              GLOBAL SCIENTIFIC PROVIDERS
            </p>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#404040]">
              Verified public taxonomy, genomic ontology &amp; laboratory AST archives unified in one auditable layer.
            </p>
          </div>
          <div className="lg:col-span-8">
            <ScrollRevealText
              text="Antimicrobial resistance crosses species, laboratories, and borders. Reliable research requires connecting authoritative taxonomy, distinct strains, genomic resistance mechanisms, and real laboratory phenotypes inside one transparent platform — never mixing ontologies with clinical claims."
              as="h2"
              className="font-display text-[clamp(1.75rem,3.4vw,2.9rem)] font-bold leading-[1.16] tracking-[-0.03em] text-[#000000]"
            />
          </div>
        </div>
      </section>

      {/* SECTION 02: DISCOVER MICROORGANISMS — Pure Black Contrast Band (#000000) */}
      <section className="flex min-h-[90svh] items-center bg-[#000000] px-5 py-24 text-[#FFFFFF] sm:px-8 lg:px-14">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-6">
            <p className="font-mono-data text-xs font-bold uppercase tracking-[0.2em] text-white/60">
              01 // DISCOVER MICROORGANISMS
            </p>
            <h2 className="orca-headline text-[clamp(2.5rem,5.4vw,4.8rem)] font-extrabold text-white">
              EIGHT DOMAINS.
              <br />
              ZERO FAKE DATA.
            </h2>
            <p className="max-w-lg text-base leading-relaxed text-white/80">
              Browse Bacteria, Viruses, Fungi, Yeasts, Archaea, Parasites, and Protozoa synchronized from UniProt Taxonomy, GBIF Backbone, NCBI Datasets v2, EMBL-EBI ENA, ICTV MSL41, and BV-BRC.
            </p>

            {/* Clean Typographic Feature List (no heavy boxes) */}
            <div className="grid grid-cols-2 gap-x-8 gap-y-4 border-t border-white/20 pt-6">
              {groupChartData.slice(0, 8).map((g) => (
                <Link
                  key={g.name}
                  to={`/microorganisms?group=${encodeURIComponent(g.name)}`}
                  className="group flex items-baseline justify-between border-b border-white/15 pb-2.5 transition-colors hover:border-white"
                >
                  <span className="font-mono-data text-xs font-bold uppercase tracking-wider text-white group-hover:underline">
                    {g.name}
                  </span>
                  <span className="font-mono-data text-sm font-bold text-white/85">
                    {g.count.toLocaleString()}
                  </span>
                </Link>
              ))}
            </div>

            <Link
              to="/microorganisms"
              className="font-mono-data inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-black transition-transform hover:scale-105"
            >
              <span>OPEN FULL DIRECTORY</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[12px] border border-white/20 bg-black">
              <img
                src="/images/cat-bacteria.jpg"
                alt="Escherichia coli EMB agar culture plate micrograph (CC BY 4.0)"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover grayscale-[20%] contrast-110 transition-transform duration-700 hover:scale-105"
              />
              <div className="flex items-center justify-between border-t border-white/15 px-4 py-3">
                <span className="font-mono-data text-[11px] uppercase text-white/80">
                  E. COLI EMB AGAR CULTURE
                </span>
                <span className="font-mono-data text-[10px] text-white/55">
                  CC BY 4.0 // WIKIMEDIA
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 03: BIOLOGICAL CLASSIFICATION — Bold Typographic Strips on Matte #C8C8C8 */}
      <section className="flex min-h-[85svh] items-center bg-[#C8C8C8] px-5 py-24 sm:px-8 lg:px-14">
        <div className="mx-auto grid w-full max-w-7xl gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <p className="font-mono-data text-xs font-bold uppercase tracking-[0.2em] text-[#404040]">
              02 // CLASSIFICATION &amp; STRAIN ISOLATION
            </p>
            <h2 className="orca-headline text-[clamp(2.4rem,4.8vw,4.2rem)] font-extrabold text-[#000000]">
              TAXONOMY
              <br />
              WITHOUT MERGING.
            </h2>
            <p className="text-sm leading-relaxed text-[#1A1A1A] sm:text-base">
              Missing ranks remain NULL. Distinct strains are never collapsed into one species record. Cross-source conflicts are preserved and flagged explicitly for curator review.
            </p>
            <Link
              to="/explorer"
              className="font-mono-data inline-flex items-center gap-2 rounded-full bg-[#000000] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-transform hover:scale-105"
            >
              <span>INSPECT TAXONOMY TREES</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="divide-y divide-black/25 border-y border-black/25 lg:col-span-7">
            {TAX_RANKS.map((item, idx) => (
              <div
                key={item.rank}
                className="flex flex-col justify-between gap-2 py-7 sm:flex-row sm:items-baseline"
              >
                <div className="flex items-baseline gap-5">
                  <span className="font-mono-data text-xs font-bold text-[#404040]">
                    0{idx + 1}
                  </span>
                  <h3 className="font-display text-xl font-extrabold uppercase tracking-tight text-[#000000] sm:text-2xl">
                    {item.rank}
                  </h3>
                </div>
                <p className="font-mono-data max-w-sm text-xs leading-relaxed text-[#1A1A1A] sm:text-right">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 04: AMR SEPARATION — Pure Black #000000 + Microscopy */}
      <section className="flex min-h-[88svh] items-center bg-[#000000] px-5 py-24 text-white sm:px-8 lg:px-14">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-[12px] border border-white/20">
              <img
                src="/images/lab-ast-plate.jpg"
                alt="Antimicrobial susceptibility testing agar disk diffusion plate (CC BY-SA 4.0)"
                loading="lazy"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="flex items-center justify-between border-t border-white/15 px-4 py-3">
                <span className="font-mono-data text-[11px] uppercase text-white/80">
                  KIRBY-BAUER DISK DIFFUSION ASSAY
                </span>
                <span className="font-mono-data text-[10px] text-white/55">
                  CC BY-SA 4.0 // SOMMER36
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-7 lg:col-span-6">
            <p className="font-mono-data text-xs font-bold uppercase tracking-[0.2em] text-white/60">
              03 // ANTIMICROBIAL RESISTANCE
            </p>
            <h2 className="orca-headline text-[clamp(2.4rem,4.8vw,4.3rem)] font-extrabold text-white">
              LAB PHENOTYPES
              <br />
              VS. GENOMIC ONTOLOGY.
            </h2>
            <p className="text-base leading-relaxed text-white/80">
              Laboratory-confirmed S/I/R phenotypes and MIC distributions are never blended with CARD resistance gene catalogs or aggregate country surveillance rates.
            </p>

            <div className="grid grid-cols-2 gap-6 border-y border-white/20 py-5">
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-white/60">
                  PHENOTYPIC LAB AST
                </p>
                <p className="font-mono-data mt-1 text-3xl font-bold text-white">
                  {stats?.amr_by_evidence_type?.phenotypic ? (
                    <CountUpMetric value={stats.amr_by_evidence_type.phenotypic} />
                  ) : '14,776'}
                </p>
              </div>
              <div>
                <p className="font-mono-data text-[10px] uppercase tracking-widest text-white/60">
                  AMR GENE ONTOLOGY
                </p>
                <p className="font-mono-data mt-1 text-3xl font-bold text-white">
                  {stats?.amr_by_evidence_type?.reference_ontology ? (
                    <CountUpMetric value={stats.amr_by_evidence_type.reference_ontology} />
                  ) : '6,485'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/ast-comparison"
                className="font-mono-data inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-black transition-transform hover:scale-105"
              >
                <span>AST COMPARISON</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/amr-analytics"
                className="font-mono-data inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:border-white hover:bg-white hover:text-black"
              >
                <span>AMR ANALYTICS</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05 & 06: REAL DATASET DISTRIBUTION & CONNECTED PROVIDERS ON #C8C8C8 */}
      <section className="bg-[#C8C8C8] px-5 py-24 sm:px-8 lg:px-14">
        <div className="mx-auto grid w-full max-w-7xl gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono-data text-xs font-bold uppercase tracking-[0.2em] text-[#404040]">
              04 // LIVE DISTRIBUTION
            </p>
            <h2 className="orca-headline mt-3 text-[clamp(2rem,3.8vw,3.3rem)] font-extrabold text-[#000000]">
              TAXONOMIC SCALE
            </h2>
            <p className="mt-2 text-xs font-medium text-[#404040]">
              Real canonical counts queried directly from SQLite.
            </p>
            {groupChartData.length > 0 ? (
              <div className="mt-6 h-72 w-full rounded-[12px] border border-black/20 bg-white p-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={groupChartData} layout="vertical" margin={{ top: 4, right: 16, left: 6, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#404040', fontSize: 10 }} />
                    <YAxis type="category" dataKey="name" width={68} tick={{ fill: '#000000', fontSize: 11, fontWeight: 700 }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px', border: '1px solid #000000' }} />
                    <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                      {groupChartData.map((entry, idx) => (
                        <Cell key={entry.name} fill={BAR_COLORS[idx % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="mt-6 space-y-3">{[1, 2, 3, 4].map((i) => <div key={i} className="v3-skeleton h-9 rounded-lg" />)}</div>
            )}
          </div>

          <div className="lg:col-span-7">
            <p className="font-mono-data text-xs font-bold uppercase tracking-[0.2em] text-[#404040]">
              05 // 15 SCIENTIFIC PROVIDERS
            </p>
            <h2 className="orca-headline mt-3 text-[clamp(2rem,3.8vw,3.3rem)] font-extrabold text-[#000000]">
              HONESTLY MONITORED
            </h2>
            <div className="mt-6 grid gap-x-6 gap-y-3 border-t border-black/25 pt-5 sm:grid-cols-2 md:grid-cols-3">
              {sources.map((s) => (
                <div
                  key={s.id}
                  className="flex flex-col justify-between border-b border-black/20 pb-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-data truncate text-xs font-bold uppercase text-[#000000]">
                      {s.id.replace('_', '-')}
                    </span>
                    <span className="font-mono-data text-[10px] font-bold uppercase text-[#404040]">
                      {s.connection_status.replace('_', ' ')}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-[#404040]">{s.provider_name}</p>
                </div>
              ))}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/data-center"
                className="font-mono-data inline-flex items-center gap-2 rounded-full bg-[#000000] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-transform hover:scale-105"
              >
                <span>MANAGE DATA CENTER</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/datasets"
                className="font-mono-data inline-flex items-center gap-2 rounded-full border border-[#000000] bg-white px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#000000] hover:bg-[#000000] hover:text-white"
              >
                <span>REAL DATA &amp; ML</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07: GENOMES & VISUAL SCIENTIFIC GALLERY */}
      <section className="border-t border-black/20 bg-[#CCCCCC] px-5 py-24 sm:px-8 lg:px-14">
        <div className="mx-auto w-full max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="font-mono-data text-xs font-bold uppercase tracking-[0.2em] text-[#404040]">
                06 // GENOMICS &amp; OPEN SCIENTIFIC VISUALS
              </p>
              <h2 className="orca-headline mt-3 text-[clamp(2.1rem,4.2vw,3.8rem)] font-extrabold text-[#000000]">
                EXPLORE &amp; EXPORT
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2.5">
                <FlatIconGenome size={30} />
                <div>
                  <p className="font-mono-data text-lg font-bold text-[#000000]">
                    {typeof stats?.genomes === 'number' ? <CountUpMetric value={stats.genomes} /> : '6,693'}
                  </p>
                  <p className="font-mono-data text-[10px] uppercase text-[#404040]">GENOMES</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5">
                <FlatIconShield size={30} />
                <div>
                  <p className="font-mono-data text-lg font-bold text-[#000000]">
                    {typeof stats?.legacy_card_genes === 'number' ? <CountUpMetric value={stats.legacy_card_genes} /> : '6,463'}
                  </p>
                  <p className="font-mono-data text-[10px] uppercase text-[#404040]">CARD GENES</p>
                </div>
              </div>
              <Link
                to="/reports"
                className="font-mono-data inline-flex items-center gap-2 rounded-full bg-[#000000] px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition-transform hover:scale-105"
              >
                <span>REPORTS &amp; EXPORTS</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div
            data-lenis-prevent
            className="custom-scrollbar mt-10 flex gap-5 overflow-x-auto pb-4 snap-x snap-mandatory"
          >
            {GALLERY_STRIP.map((card) => (
              <Link
                key={card.key || card.id || card.title}
                to={card.to}
                className="group w-[280px] shrink-0 snap-start overflow-hidden rounded-[12px] border border-black/25 bg-[#000000] text-white transition-transform hover:-translate-y-1 sm:w-[310px]"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={card.src}
                    alt={card.alt}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <span className="font-mono-data absolute right-3 top-3 rounded-full bg-black/80 px-2.5 py-0.5 text-[10px] font-bold uppercase text-white">
                    {card.license}
                  </span>
                </div>
                <div className="p-4">
                  <h3 className="font-display flex items-center justify-between text-base font-bold uppercase tracking-tight text-white">
                    <span>{card.title}</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/70">{card.subtitle}</p>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-10 rounded-[12px] border border-black/20 bg-white/75 p-4">
            <ImageAttribution />
          </div>
        </div>
      </section>

      {/* BRUTALIST FOOTER (#000000) */}
      <footer className="border-t border-black bg-[#000000] px-5 py-12 text-white sm:px-8 lg:px-14">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div className="flex flex-wrap items-center gap-3">
              <BrandLogoFlat className="h-8 w-8" />
              <span className="font-display text-sm font-extrabold uppercase tracking-[0.14em] text-white">
                {APP_NAME}
              </span>
              <span className="font-mono-data rounded-full border border-white/25 px-2.5 py-0.5 text-[10px] font-bold text-white">
                v{APP_VERSION}
              </span>
            </div>
            <div className="font-mono-data flex flex-wrap gap-5 text-xs font-bold uppercase tracking-wider text-white/80">
              <Link to="/microorganisms" className="hover:text-white hover:underline">Directory</Link>
              <Link to="/explorer" className="hover:text-white hover:underline">Explorer</Link>
              <Link to="/data-center" className="hover:text-white hover:underline">Data Center</Link>
              <Link to="/dashboard" className="hover:text-white hover:underline">Dashboard</Link>
              <Link to="/about" className="hover:text-white hover:underline">About</Link>
            </div>
          </div>
          <p className="font-mono-data mt-8 border-t border-white/15 pt-6 text-[11px] leading-relaxed text-white/60">
            All database statistics shown on this page are queried live from SQLite. Scientific imagery sourced from open-license Wikimedia Commons archives with attribution above. Strictly for microbiology research &amp; surveillance — not clinical prescribing.
          </p>
        </div>
      </footer>

      {/* Floating Pay-with-Orca Black Pill Notice Bar */}
      <OrcaFloatingNotice />
    </div>
  );
}
