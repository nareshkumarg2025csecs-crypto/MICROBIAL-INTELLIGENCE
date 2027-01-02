import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';
import { ArrowRight, Loader2, AlertTriangle } from 'lucide-react';
import {
  fetchDataCenterStats,
  fetchDataCenterSources,
} from '../services/dataCenterApi';
import { fetchLiveAmrAnalytics } from '../services/realDataApi';
import CountUpMetric from '../components/reactbits/CountUpMetric';
import PageHeader from '../components/PageHeader';
import ChartCard from '../components/ChartCard';
import StatusBadge from '../components/StatusBadge';
import DataTable from '../components/DataTable';
import {
  FlatIconMicrobes,
  FlatIconAntibiotics,
  FlatIconASTCompare,
  FlatIconAnalytics,
  FlatIconReports,
  FlatIconDataCenter,
  FlatIconExplorer,
} from '../components/FlatIcons';

const GROUP_COLORS = ['#0F2942', '#0D9488', '#0284C7', '#4F46E5', '#0EA5E9', '#10B981', '#6366F1', '#64748B'];

export default function Dashboard() {
  const [liveStats, setLiveStats] = useState(null);
  const [sources, setSources] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    Promise.all([
      fetchDataCenterStats(),
      fetchDataCenterSources(),
      fetchLiveAmrAnalytics({}),
    ])
      .then(([st, sr, an]) => {
        if (!active) return;
        setLiveStats(st);
        setSources(sr?.sources || []);
        setAnalytics(an);
        setError(null);
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load live dashboard data.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
        Loading live dashboard metrics…
      </div>
    );
  }

  if (error || !liveStats) {
    return (
      <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
        <div>
          <p className="font-semibold">Unable to load live dashboard data</p>
          <p className="mt-1">{error || 'Backend returned no stats.'}</p>
        </div>
      </div>
    );
  }

  const groupDist = Object.entries(liveStats.by_organism_group || {}).map(([name, count]) => ({
    name,
    count,
  }));
  const yearlyTrends = analytics?.yearly_trends || [];
  const connectedCount = sources.filter((s) => s.connection_status === 'connected').length;
  const cachedCount = sources.filter((s) => s.connection_status === 'cached').length;
  const gatedCount = sources.filter((s) =>
    ['auth_required', 'restricted'].includes(s.connection_status)
  ).length;
  const phenoCount = liveStats.amr_by_evidence_type?.phenotypic || 0;

  const kpis = [
    {
      label: 'Microorganisms',
      value: liveStats.unique_microorganisms,
      sub: `${groupDist.length} balanced organism groups`,
      badge: 'Live DB',
      accent: 'from-[#0F2942] to-[#1D4B7A]',
      Icon: FlatIconMicrobes,
    },
    {
      label: 'Lab AST Rows',
      value: phenoCount,
      sub: 'BV-BRC Laboratory Method',
      badge: 'Lab AST',
      accent: 'from-teal-700 to-emerald-500',
      Icon: FlatIconASTCompare,
    },
    {
      label: 'AMR Records',
      value: liveStats.amr_records,
      sub: 'Phenotypic + CARD v4.0.2',
      badge: 'Live DB',
      accent: 'from-indigo-700 to-sky-600',
      Icon: FlatIconAnalytics,
    },
    {
      label: 'Live Providers',
      value: `${connectedCount} / ${sources.length || 15}`,
      isText: true,
      sub: `${cachedCount} cached · ${gatedCount} auth/gated`,
      badge: 'Verified',
      accent: 'from-sky-700 to-teal-600',
      Icon: FlatIconDataCenter,
    },
  ];

  const quickLinks = [
    { to: '/microorganisms', label: 'Microorganisms', desc: '9,631 searchable taxa', FlatIcon: FlatIconMicrobes },
    { to: '/explorer', label: 'Global Explorer', desc: '8-tab provenance', FlatIcon: FlatIconExplorer },
    { to: '/antibiotics', label: 'Antibiotics', desc: 'Mechanisms & genes', FlatIcon: FlatIconAntibiotics },
    { to: '/amr-analytics', label: 'AMR Analytics', desc: 'Live AST charts', FlatIcon: FlatIconAnalytics },
    { to: '/reports', label: 'Reports', desc: 'CSV & PDF export', FlatIcon: FlatIconReports },
  ];

  const sourceColumns = [
    {
      key: 'provider_name',
      label: 'Scientific Provider',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-[#0F2942]">{row.provider_name}</p>
          <p className="text-[11px] text-slate-500">{row.access_method}</p>
        </div>
      ),
    },
    {
      key: 'imported_records_count',
      label: 'Records',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-mono-data text-xs font-bold text-[#0F2942]">
          {(row.imported_records_count || 0).toLocaleString()}
        </span>
      ),
    },
    {
      key: 'last_successful_sync',
      label: 'Last Sync',
      sortable: true,
      render: (row) => (
        <span className="font-mono-data text-xs text-slate-500">
          {row.last_successful_sync ? row.last_successful_sync.slice(0, 19).replace('T', ' ') : 'Awaiting key / access'}
        </span>
      ),
    },
    {
      key: 'connection_status',
      label: 'Status',
      align: 'right',
      render: (row) => (
        <StatusBadge
          label={row.connection_status}
          variant={
            row.connection_status === 'connected'
              ? 'teal'
              : row.connection_status === 'cached'
                ? 'navy'
                : 'amber'
          }
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live Platform Overview"
        title="Main Dashboard"
        description="Real-time overview of canonical microorganisms, laboratory AST phenotypes, genomic resistance ontology, and connected scientific providers. Only ML prediction models are synthetic/exploratory."
        actions={
          <Link
            to="/reports"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-[#163A5C]"
          >
            <span>Open Reports</span>
            <ArrowRight className="h-4 w-4 text-teal-300" />
          </Link>
        }
      />

      {/* Live Repository Visual Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#081829] text-white shadow-md">
        <img
          src="/images/hero-microbiology.jpg"
          alt="Microbiology research laboratory (CC BY 2.0)"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081829]/95 via-[#0F2942]/82 to-[#0D9488]/30" />
        <div className="relative z-10 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-teal-300">
              Verified Live Scientific Database
            </p>
            <h3 className="mt-1 font-display text-lg font-extrabold sm:text-xl">
              Explore <CountUpMetric value={liveStats.unique_microorganisms} /> canonical microorganisms,{' '}
              <CountUpMetric value={liveStats.genomes} /> genomes &amp;{' '}
              <CountUpMetric value={liveStats.amr_records} /> unified AMR records
            </h3>
            <p className="mt-1 text-xs text-slate-200/90">
              Real imported records from BV-BRC, NCBI, EMBL-EBI, UniProt, GBIF, CARD v4.0.2, WHO GLASS, CDC, ICTV MSL41 &amp; AMR for R.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to="/microorganisms" className="rounded-full bg-teal-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:bg-teal-400">
              All Microorganisms
            </Link>
            <Link to="/data-center" className="rounded-full border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20">
              Data Center
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Live KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map(({ label, value, isText, sub, badge, accent, Icon }) => (
          <div
            key={label}
            className="pitch-chart-card group flex items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_10px_rgba(15,41,66,0.03)]"
          >
            <div className="shrink-0 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-200/70 transition-transform duration-300 group-hover:scale-110">
              <Icon size={40} />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="truncate text-[10.5px] font-bold uppercase tracking-[0.11em] text-slate-500">
                  {label}
                </p>
                <span className="shrink-0 rounded-full bg-teal-50 px-1.5 py-0.5 text-[9px] font-bold uppercase text-teal-700 ring-1 ring-teal-200">
                  {badge}
                </span>
              </div>
              <p className={`mt-0.5 bg-gradient-to-r ${accent} bg-clip-text font-display text-2xl font-extrabold tabular-nums text-transparent`}>
                {isText ? value : <CountUpMetric value={Number(value)} />}
              </p>
              <p className="truncate text-[11px] text-slate-500">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Live Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Microorganism Distribution by Group"
          subtitle="Live counts queried directly from the canonical SQLite database"
          badge="Live SQLite"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={groupDist} margin={{ top: 8, right: 16, left: -10, bottom: 16 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  interval={0}
                  angle={-18}
                  textAnchor="end"
                  height={44}
                  tick={{ fill: '#475569', fontSize: 11 }}
                />
                <YAxis tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [Number(v).toLocaleString(), 'Canonical Taxa']}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                  {groupDist.map((entry, idx) => (
                    <Cell key={entry.name} fill={GROUP_COLORS[idx % GROUP_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Laboratory AST Yearly Susceptibility Trend"
          subtitle="Calculated from core BV-BRC Laboratory Method AST records (12,236 rows)"
          badge="BV-BRC Lab"
          empty={!yearlyTrends.length}
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={yearlyTrends} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="year" tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, '']}
                  contentStyle={{ borderRadius: '10px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="s_pct" name="Susceptible %" stroke="#0D9488" strokeWidth={2.4} dot={{ r: 2.5 }} />
                <Line type="monotone" dataKey="r_pct" name="Resistant %" stroke="#E11D48" strokeWidth={2.4} dot={{ r: 2.5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Quick Navigation */}
      <section>
        <h3 className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
          Quick Module Navigation
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {quickLinks.map(({ to, label, desc, FlatIcon }) => (
            <Link
              key={to}
              to={to}
              className="pitch-chart-card group flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white p-3.5 shadow-[0_1px_4px_rgba(15,41,66,0.03)]"
            >
              <div className="shrink-0 transition-transform duration-300 group-hover:scale-110">
                <FlatIcon size={34} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#0F2942]">{label}</p>
                <p className="truncate text-[11px] text-slate-500">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Live Connected Providers Table */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#0F2942]">Scientific Data Providers &amp; Sync Status</h3>
            <p className="text-xs text-slate-500">
              Live status across all {sources.length} registered providers — auth-gated and restricted sources are never bypassed.
            </p>
          </div>
          <Link to="/data-center" className="text-xs font-semibold text-teal-700 hover:text-[#0F2942]">
            Manage in Data Center &rarr;
          </Link>
        </div>
        <DataTable columns={sourceColumns} rows={sources} initialSortKey="imported_records_count" initialSortDir="desc" pageSize={8} />
      </section>
    </div>
  );
}
