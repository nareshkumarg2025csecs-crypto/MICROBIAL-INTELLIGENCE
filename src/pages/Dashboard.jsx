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
} from 'recharts';
import {
  Bug,
  Pill,
  FileSpreadsheet,
  Building2,
  ArrowRight,
  GitCompareArrows,
  BarChart3,
  FileText,
  Loader2,
} from 'lucide-react';
import { getDashboardData } from '../services/api';
import { fetchDataCenterStats } from '../services/dataCenterApi';
import CountUpMetric from '../components/reactbits/CountUpMetric';
import PageHeader from '../components/PageHeader';
import DemoDataBanner from '../components/DemoDataBanner';
import StatCard from '../components/StatCard';
import ChartCard from '../components/ChartCard';
import StatusBadge from '../components/StatusBadge';
import DataTable from '../components/DataTable';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [liveStats, setLiveStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchDataCenterStats().then((st) => { if (active) setLiveStats(st); }).catch(() => {});
    getDashboardData()
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Failed to load dashboard summary.');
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
        Loading dashboard overview…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        <p className="font-semibold">Unable to load dashboard data</p>
        <p className="mt-1">{error}</p>
      </div>
    );
  }

  const { summary, updates, organisms, laboratories, yearlyTrends } = data;

  const organismDist = organisms.map((o) => ({
    name: o.commonName,
    Records: o.demoAstCount,
    ResistantPct: o.demoResistantPct,
  }));

  const quickLinks = [
    { to: '/microorganisms', label: 'Microorganisms', desc: 'Search & profiles', icon: Bug },
    { to: '/antibiotics', label: 'Antibiotics', desc: 'Mechanisms & genes', icon: Pill },
    { to: '/ast-comparison', label: 'AST Comparison', desc: 'Lab-wise matrix', icon: GitCompareArrows },
    { to: '/amr-analytics', label: 'AMR Analytics', desc: 'Monthly & yearly', icon: BarChart3 },
    { to: '/reports', label: 'Reports', desc: 'CSV & PDF export', icon: FileText },
  ];

  const updateColumns = [
    {
      key: 'id',
      label: 'Batch ID',
      sortable: true,
      render: (row) => (
        <span className="font-mono-data text-xs font-semibold text-teal-700">{row.id}</span>
      ),
    },
    {
      key: 'title',
      label: 'Dataset Update',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-medium text-[#0F2942]">{row.title}</p>
          <p className="text-xs text-slate-500">{row.lab}</p>
        </div>
      ),
    },
    {
      key: 'records',
      label: 'Records',
      sortable: true,
      align: 'right',
      render: (row) => <span className="font-mono-data text-xs font-semibold">{row.records}</span>,
    },
    {
      key: 'date',
      label: 'Date',
      sortable: true,
      render: (row) => <span className="font-mono-data text-xs text-slate-500">{row.date}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      align: 'right',
      render: (row) => <StatusBadge label={row.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Platform Overview"
        title="Main Dashboard"
        description="Summary of microorganisms, antimicrobial agents, AST records, contributing laboratories, and recent dataset updates."
        actions={
          <Link
            to="/reports"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#163A5C]"
          >
            <span>Open Reports</span>
            <ArrowRight className="h-4 w-4 text-teal-300" />
          </Link>
        }
      />

      <DemoDataBanner />

      {/* Live Repository Visual Banner */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-[#081829] text-white shadow-sm">
        <img
          src="/images/lab-ast-plate.jpg"
          alt="Agar disk diffusion antimicrobial susceptibility testing plate (CC BY-SA 4.0)"
          loading="lazy"
          className="h-full w-full object-cover opacity-35 absolute inset-0"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#081829]/95 via-[#0F2942]/80 to-transparent" />
        <div className="relative z-10 flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-teal-300">
              Live Research Database Available
            </p>
            <h3 className="mt-1 text-lg font-bold">
              {liveStats ? (
                <>
                  Explore <CountUpMetric value={liveStats.unique_microorganisms} /> canonical microorganisms,{' '}
                  <CountUpMetric value={liveStats.genomes} /> genomes &amp;{' '}
                  <CountUpMetric value={liveStats.amr_records} /> unified AMR records
                </>
              ) : (
                'Explore the live global microorganism & AMR repository'
              )}
            </h3>
            <p className="mt-1 text-xs text-slate-200/90">
              Jump directly to real imported scientific datasets from NCBI, EMBL-EBI, BV-BRC, CARD v4.0.2, GBIF, UniProt &amp; WHO GLASS.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link to="/microorganisms" className="rounded-lg bg-teal-500 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-400">
              All Microorganisms
            </Link>
            <Link to="/data-center" className="rounded-lg border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/20">
              Data Center
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Required KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Microorganisms"
          value={summary.totalMicroorganisms}
          subtext="Reference profiles loaded"
          icon={Bug}
          tone="navy"
          tag="Demo"
        />
        <StatCard
          label="Total Antibiotics"
          value={summary.totalAntibiotics}
          subtext="Linked to CARD & AWaRe"
          icon={Pill}
          tone="teal"
          tag="Demo"
        />
        <StatCard
          label="Total AST Records"
          value={summary.totalAstRecords.toLocaleString()}
          subtext="Synthetic demonstration rows"
          icon={FileSpreadsheet}
          tone="navy"
          tag="Demo"
        />
        <StatCard
          label="Contributing Labs"
          value={summary.contributingLabs}
          subtext={`${laboratories.filter((l) => l.status === 'Synced').length} synced · ${
            laboratories.filter((l) => l.status !== 'Synced').length
          } pending QC`}
          icon={Building2}
          tone="amber"
          tag="Demo"
        />
      </div>

      {/* Charts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Microorganism Distribution"
          subtitle="AST record counts by pathogen (synthetic demonstration totals)"
          badge="Demo Data"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={organismDist} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [v.toLocaleString(), 'Demo AST Records']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Bar dataKey="Records" fill="#0F2942" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Antibiotic Resistance Overview (2022–2026)"
          subtitle="Illustrative historical indicator percentages (non-predictive)"
          badge="Demo Data"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={yearlyTrends} margin={{ top: 8, right: 16, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="year" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis unit="%" domain={[0, 45]} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, '']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="fluoroquinolone" name="Fluoroquinolone-R" stroke="#0F2942" strokeWidth={2.2} />
                <Line type="monotone" dataKey="esbl" name="ESBL Indicator" stroke="#0D9488" strokeWidth={2.2} />
                <Line type="monotone" dataKey="carbapenem" name="Carbapenem-R" stroke="#E11D48" strokeWidth={2.2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Quick Navigation */}
      <section>
        <h3 className="mb-3 text-sm font-bold uppercase tracking-wider text-slate-500">
          Quick Module Navigation
        </h3>
        <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
          {quickLinks.map(({ to, label, desc, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition-all hover:border-teal-400 hover:shadow-sm"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#F2F6FA] text-[#0F2942] group-hover:bg-teal-50 group-hover:text-teal-700">
                <Icon className="h-4 w-4" strokeWidth={1.85} />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-bold text-[#0F2942]">{label}</p>
                <p className="truncate text-[11px] text-slate-500">{desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Dataset Updates Table */}
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-[#0F2942]">Recent Dataset Updates</h3>
          <p className="text-xs text-slate-500">
            Sortable preview log of placeholder dataset submissions
          </p>
        </div>
        <DataTable columns={updateColumns} rows={updates} initialSortKey="date" initialSortDir="desc" pageSize={5} />
      </section>
    </div>
  );
}
