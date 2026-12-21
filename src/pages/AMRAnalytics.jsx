import React, { useEffect, useState } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { Info, Loader2 } from 'lucide-react';
import { getAmrAnalytics } from '../services/api';
import { DEMO_LABORATORIES, DEMO_REGION_ANALYTICS } from '../data/demoData';
import PageHeader from '../components/PageHeader';
import DemoDataBanner from '../components/DemoDataBanner';
import ChartCard from '../components/ChartCard';

export default function AMRAnalytics() {
  const [region, setRegion] = useState('all');
  const [labId, setLabId] = useState('all');
  const [trendView, setTrendView] = useState('monthly');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAmrAnalytics({ region, labId })
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load AMR analytics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [region, labId]);

  if (loading && !data) {
    return (
      <div className="flex h-72 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
        Loading AMR analytics…
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  const organismResistance = data.organisms.map((o) => ({
    name: o.commonName,
    ResistantPct: o.demoResistantPct,
  }));

  const antibioticResistance = data.antibiotics.slice(0, 8).map((a) => ({
    code: a.code,
    name: a.name,
    ResistantPct: a.demoResistantPct,
  }));

  const labResistance = data.laboratories.map((l) => ({
    code: l.code,
    name: l.name,
    ResistantPct: l.demoResistanceAvg,
    Records: l.astRecords,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="AMR Surveillance Visualizations"
        title="AMR Analytics"
        description="Interactive frontend views for monthly and yearly resistance trends, region-wise and laboratory-wise comparisons, and microorganism/antibiotic resistance summaries."
      />

      <div className="flex items-start gap-2.5 rounded-lg border border-[#0F2942]/15 bg-[#F2F6FA] px-4 py-3 text-xs text-[#0F2942]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" />
        <p className="leading-relaxed">
          <strong>Interpretation Notice:</strong> Displayed charts show synthetic historical
          placeholders only. They do <strong>not</strong> represent predictions, forecasts, or
          seasonal biological activity. Member 3 will supply verified analytics outputs.
        </p>
      </div>

      <DemoDataBanner compact />

      {/* Filters */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,41,66,0.03)]">
        <div className="flex flex-wrap gap-3">
          <div>
            <label
              htmlFor="amr-region"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Region Filter
            </label>
            <select
              id="amr-region"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All Regions</option>
              {DEMO_REGION_ANALYTICS.map((r) => (
                <option key={r.region} value={r.region}>
                  {r.region} Region (Demo)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="amr-lab"
              className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
            >
              Laboratory Filter
            </label>
            <select
              id="amr-lab"
              value={labId}
              onChange={(e) => setLabId(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All Laboratories</option>
              {DEMO_LABORATORIES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.code}: {l.name.replace(' (Demo)', '')}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-1">
          <button
            type="button"
            onClick={() => setTrendView('monthly')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              trendView === 'monthly' ? 'bg-[#0F2942] text-white' : 'text-slate-600'
            }`}
          >
            Monthly Trends
          </button>
          <button
            type="button"
            onClick={() => setTrendView('yearly')}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              trendView === 'yearly' ? 'bg-[#0F2942] text-white' : 'text-slate-600'
            }`}
          >
            Yearly Trends
          </button>
        </div>
      </div>

      {/* Primary Time Series (Monthly / Yearly) */}
      <ChartCard
        title={
          trendView === 'monthly'
            ? 'Monthly Resistance & Susceptibility (Demo Placeholder)'
            : 'Yearly Resistance Indicators, 2022–2026 (Demo Placeholder)'
        }
        subtitle={
          trendView === 'monthly'
            ? 'Synthetic monthly snapshot — no seasonal claims or forecasts implied'
            : 'Synthetic annual summary across placeholder indicators'
        }
        badge="Demo Data"
        loading={loading}
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            {trendView === 'monthly' ? (
              <AreaChart data={data.monthlyTrends} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="resFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#E11D48" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#E11D48" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="susFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0D9488" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="month" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis unit="%" domain={[0, 80]} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, '']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  type="monotone"
                  dataKey="susceptibility"
                  name="Susceptible (%)"
                  stroke="#0D9488"
                  strokeWidth={2}
                  fill="url(#susFill)"
                />
                <Area
                  type="monotone"
                  dataKey="resistance"
                  name="Resistant (%)"
                  stroke="#E11D48"
                  strokeWidth={2}
                  fill="url(#resFill)"
                />
              </AreaChart>
            ) : (
              <LineChart data={data.yearlyTrends} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="year" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis unit="%" domain={[0, 45]} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, '']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line type="monotone" dataKey="esbl" name="ESBL Indicator" stroke="#0D9488" strokeWidth={2.2} />
                <Line type="monotone" dataKey="fluoroquinolone" name="Fluoroquinolone-R" stroke="#0F2942" strokeWidth={2.2} />
                <Line type="monotone" dataKey="carbapenem" name="Carbapenem-R" stroke="#E11D48" strokeWidth={2.2} />
                <Line type="monotone" dataKey="mrsa" name="MRSA" stroke="#B45309" strokeWidth={2} strokeDasharray="4 4" />
              </LineChart>
            )}
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Region-wise & Laboratory-wise */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Region-Wise Analysis"
          subtitle="Illustrative resistant vs. susceptible percentage by placeholder region"
          badge="Demo Data"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.regionAnalytics} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="region" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, '']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="susceptiblePct" name="Susceptible (%)" fill="#0D9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resistantPct" name="Resistant (%)" fill="#E11D48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Laboratory-Wise Analysis"
          subtitle="Synthetic average resistance indicator across selected labs"
          badge="Demo Data"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={labResistance} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="code" tick={{ fill: '#475569', fontSize: 12 }} />
                <YAxis unit="%" domain={[0, 60]} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Demo Resistant %']}
                  labelFormatter={(c) => labResistance.find((l) => l.code === c)?.name || c}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Bar dataKey="ResistantPct" name="Resistant (%)" fill="#0F2942" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Microorganism-wise & Antibiotic-wise */}
      <div className="grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Microorganism-Wise Resistance"
          subtitle="Composite placeholder resistant % across demonstration records"
          badge="Demo Data"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={organismResistance}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" unit="%" domain={[0, 60]} tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={95} tick={{ fill: '#334155', fontSize: 11 }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Demo Resistant %']}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Bar dataKey="ResistantPct" fill="#E11D48" radius={[0, 4, 4, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Antibiotic-Wise Resistance"
          subtitle="Synthetic resistance summary for 8 representative agents"
          badge="Demo Data"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={antibioticResistance} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="code" tick={{ fill: '#475569', fontSize: 11 }} />
                <YAxis unit="%" domain={[0, 60]} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v) => [`${v}%`, 'Demo Resistant %']}
                  labelFormatter={(c) => antibioticResistance.find((a) => a.code === c)?.name || c}
                  contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Bar dataKey="ResistantPct" fill="#0D9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </div>
  );
}
