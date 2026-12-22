import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  ArrowLeft,
  ExternalLink,
  GitCompareArrows,
  Loader2,
  Layers,
  Globe,
  BookOpen,
  TestTubes,
  AlertTriangle,
} from 'lucide-react';
import { fetchLiveMicroorganismProfile } from '../services/realDataApi';
import LiveDataBar from '../components/LiveDataBar';
import StatusBadge from '../components/StatusBadge';
import ChartCard from '../components/ChartCard';
import DataTable from '../components/DataTable';
import SusceptibilityBar from '../components/SusceptibilityBar';

export default function OrganismProfile() {
  const { id } = useParams();
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchLiveMicroorganismProfile(id)
      .then((res) => {
        if (active) {
          setPayload(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.detail || err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
        Loading real organism profile…
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
        <div className="flex items-start gap-2">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">Organism Profile Unavailable</p>
            <p className="mt-1">{error}</p>
            <Link to="/microorganisms" className="mt-3 inline-flex items-center gap-1 font-semibold text-[#0F2942] underline">
              <ArrowLeft className="h-4 w-4" /> Back to Microorganisms
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const { organism, summary, antibiotics, countries, specimens, standards, records_sample, who_glass_india } = payload;

  const chartData = antibiotics.slice(0, 12).map((a) => ({
    name: a.antibiotic_name.length > 14 ? `${a.antibiotic_name.slice(0, 13)}…` : a.antibiotic_name,
    fullName: a.antibiotic_name,
    Susceptible: a.s_pct,
    Intermediate: a.i_pct,
    Resistant: a.r_pct,
  }));

  const abColumns = [
    {
      key: 'antibiotic_name',
      label: 'Antibiotic',
      sortable: true,
      render: (r) => (
        <div>
          <Link
            to={`/antibiotics?q=${encodeURIComponent(r.antibiotic_name)}`}
            className="font-semibold text-[#0F2942] hover:text-teal-700"
          >
            {r.antibiotic_name}
          </Link>
          <p className="text-[11px] text-slate-500">{r.antibiotic_class}</p>
        </div>
      ),
    },
    {
      key: 'total',
      label: 'n (Actual)',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-data text-xs font-semibold">{r.total}</span>,
    },
    {
      key: 'mic_count',
      label: 'With MIC',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-data text-xs text-slate-600">{r.mic_count}</span>,
    },
    {
      key: 's_pct',
      label: 'S / I / R Distribution',
      sortable: true,
      render: (r) => (
        <div className="w-48">
          <SusceptibilityBar s={r.s_pct} i={r.i_pct} r={r.r_pct} showLabels />
        </div>
      ),
    },
    {
      key: 'na',
      label: 'N/A',
      align: 'right',
      render: (r) => <span className="font-mono-data text-xs text-slate-400">{r.na}</span>,
    },
    {
      key: 'compare',
      label: 'Compare',
      align: 'right',
      render: (r) => (
        <Link
          to={`/ast-comparison?organism=${encodeURIComponent(organism.id)}&antibiotic=${encodeURIComponent(r.antibiotic_name)}`}
          className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F2942] hover:border-teal-400 hover:text-teal-700"
        >
          Compare <GitCompareArrows className="h-3 w-3" />
        </Link>
      ),
    },
  ];

  const sampleColumns = [
    { key: 'record_id', label: 'ID', render: (r) => <span className="font-mono-data text-[11px] text-teal-700">{r.record_id}</span> },
    { key: 'microorganism_strain', label: 'Strain / Isolate', render: (r) => <span className="max-w-[160px] truncate block text-xs">{r.microorganism_strain || '—'}</span> },
    { key: 'antibiotic_name', label: 'Antibiotic', sortable: true },
    { key: 'susceptibility_result', label: 'Result', sortable: true },
    { key: 'MIC_value', label: 'MIC', render: (r) => <span className="font-mono-data text-xs">{r.MIC_value ? `${r.measurement_sign || ''}${r.MIC_value} ${r.MIC_unit}` : r.original_MIC_text || '—'}</span> },
    { key: 'country', label: 'Country', sortable: true, render: (r) => r.country || '—' },
    { key: 'specimen_type', label: 'Specimen', render: (r) => <span className="max-w-[120px] truncate block text-xs">{r.specimen_type || '—'}</span> },
    { key: 'collection_date', label: 'Date', render: (r) => <span className="font-mono-data text-xs">{r.collection_date || '—'}</span> },
    { key: 'interpretation_standard', label: 'Standard', render: (r) => r.interpretation_standard || '—' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/microorganisms"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0F2942]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Microorganisms
        </Link>
        <Link
          to={`/ast-comparison?organism=${encodeURIComponent(organism.id)}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163A5C]"
        >
          <GitCompareArrows className="h-4 w-4 text-teal-300" />
          AST Comparison
        </Link>
      </div>

      <LiveDataBar
        lastUpdated={payload.last_updated}
        recordCount={summary.total_records}
        sourceLabel="BV-BRC (Laboratory Method)"
        categoryLabel="Actual laboratory AST phenotype"
        onRefreshed={() => setReloadKey((k) => k + 1)}
      />

      {/* Profile Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-[#0F2942] px-2.5 py-0.5 font-mono-data text-xs font-semibold text-teal-300">
            {organism.code}
          </span>
          <StatusBadge label={organism.gram_stain} />
          <StatusBadge label={organism.category} variant="neutral" />
          <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-200">
            Actual Lab AST Data
          </span>
        </div>
        <h2 className="mt-3 text-3xl font-bold italic text-[#0F2942]">
          {organism.scientific_name}
        </h2>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          {organism.description}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { label: 'Total AST Records', val: summary.total_records.toLocaleString() },
            { label: 'Unique Isolates', val: summary.unique_isolates.toLocaleString() },
            { label: 'Indian Records', val: summary.india_records.toLocaleString() },
            { label: 'Records w/ MIC', val: summary.mic_records.toLocaleString() },
            { label: 'Collection Range', val: summary.date_range },
          ].map((k) => (
            <div key={k.label} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {k.label}
              </p>
              <p className="mt-1 font-mono-data text-lg font-bold text-[#0F2942]">{k.val}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Taxonomy, Countries, Specimens */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
            <Layers className="h-4 w-4 text-teal-600" /> Taxonomic Classification
          </h3>
          <dl className="mt-3 space-y-1.5 text-xs">
            {Object.entries(organism.taxonomy).map(([rank, val]) => (
              <div key={rank} className="flex justify-between border-b border-slate-100 pb-1 last:border-b-0">
                <dt className="capitalize text-slate-500">{rank}</dt>
                <dd className={`font-semibold text-[#0F2942] ${rank === 'genus' || rank === 'species' ? 'italic' : ''}`}>
                  {val}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
            <Globe className="h-4 w-4 text-teal-600" /> Top Countries (Actual Records)
          </h3>
          <ul className="mt-3 space-y-1.5 text-xs">
            {countries.slice(0, 8).map((c) => (
              <li key={c.country} className="flex justify-between border-b border-slate-100 pb-1 last:border-b-0">
                <span className="text-slate-700">{c.country}</span>
                <span className="font-mono-data font-semibold text-[#0F2942]">{c.count.toLocaleString()}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
            <TestTubes className="h-4 w-4 text-teal-600" /> Specimens &amp; Standards
          </h3>
          <p className="mt-2 text-[11px] font-semibold uppercase text-slate-400">Interpretation Standards</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {standards.map((st) => (
              <span key={st.standard} className="rounded bg-[#F2F6FA] px-2 py-0.5 text-[11px] font-medium text-[#0F2942]">
                {st.standard}: {st.count}
              </span>
            ))}
          </div>
          <p className="mt-3 text-[11px] font-semibold uppercase text-slate-400">Top Specimens</p>
          <ul className="mt-1.5 space-y-1 text-xs">
            {specimens.slice(0, 5).map((sp) => (
              <li key={sp.specimen} className="flex justify-between">
                <span className="truncate pr-2 text-slate-600">{sp.specimen}</span>
                <span className="font-mono-data font-semibold">{sp.count}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Chart */}
      <ChartCard
        title="Susceptibility Distribution (Top 12 Tested Antibiotics)"
        subtitle="Computed directly from actual BV-BRC laboratory AST records (mixed standards shown for overview — use AST Comparison to filter by CLSI/EUCAST)"
        badge="Actual Lab Result"
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 10 }} angle={-20} textAnchor="end" height={50} />
              <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip
                formatter={(v, name) => [`${v}%`, name]}
                labelFormatter={(l, items) => items?.[0]?.payload?.fullName || l}
                contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Susceptible" stackId="sir" fill="#0D9488" />
              <Bar dataKey="Intermediate" stackId="sir" fill="#FBBF24" />
              <Bar dataKey="Resistant" stackId="sir" fill="#E11D48" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Associated Antibiotics Table */}
      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[#0F2942]">
          Associated Antibiotics Tested ({antibiotics.length})
        </h3>
        <DataTable columns={abColumns} rows={antibiotics} rowKey={(r) => `${r.antibiotic_name}-${r.antibiotic_class}`} initialSortKey="total" initialSortDir="desc" pageSize={10} />
      </section>

      {/* Individual AST Sample Table */}
      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[#0F2942]">
          Available AST Records (First 100 Shown)
        </h3>
        <DataTable columns={sampleColumns} rows={records_sample} rowKey={(r) => r.record_id} pageSize={10} minWidthClass="min-w-[920px]" />
      </section>

      {/* WHO GLASS India context (strictly separate!) */}
      {who_glass_india?.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-[#0F2942]">
                WHO GLASS Aggregate Context — India
              </h3>
              <p className="text-xs text-slate-500">
                Aggregated country-level bloodstream AMR % (NOT isolate-level AST records)
              </p>
            </div>
            <StatusBadge label="Aggregated Surveillance" variant="navy" />
          </div>
          <div className="flex flex-wrap gap-2">
            {who_glass_india.map((w, idx) => (
              <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
                <span className="font-mono-data font-bold text-[#0F2942]">{w.year}</span>
                <span className="mx-1.5 text-slate-300">|</span>
                <span className="font-mono-data font-bold text-rose-700">
                  {Number(w.resistance_percentage).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* References */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-[#0F2942]">
          <BookOpen className="h-4 w-4 text-teal-600" /> Source References
        </h3>
        <ul className="mt-3 space-y-1.5 text-sm">
          {organism.references.map((ref) => (
            <li key={ref.label}>
              <a
                href={ref.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:underline"
              >
                {ref.label} <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
