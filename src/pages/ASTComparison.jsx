import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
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
import { AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import {
  fetchRealDatasetSummary,
  fetchLiveAstComparison,
  REAL_API_BASE_URL,
} from '../services/realDataApi';
import PageHeader from '../components/PageHeader';
import LiveDataBar from '../components/LiveDataBar';
import ChartCard from '../components/ChartCard';
import DataTable from '../components/DataTable';
import SusceptibilityBar from '../components/SusceptibilityBar';

export default function ASTComparison() {
  const [searchParams] = useSearchParams();
  const [opts, setOpts] = useState(null);
  const [organism, setOrganism] = useState(searchParams.get('organism') || 'Escherichia coli');
  const [selectedAbs, setSelectedAbs] = useState(
    searchParams.get('antibiotic')
      ? [searchParams.get('antibiotic')]
      : ['Ciprofloxacin', 'Meropenem', 'Gentamicin']
  );
  const [country, setCountry] = useState('all');
  const [standard, setStandard] = useState('all');
  const [method, setMethod] = useState('all');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    fetchRealDatasetSummary()
      .then((res) => setOpts(res.filter_options))
      .catch((err) => setError(`Live API unavailable at ${REAL_API_BASE_URL} (${err.message})`));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchLiveAstComparison({
      organism,
      antibiotics: selectedAbs.join(','),
      country,
      standard,
      method,
      date_from: dateFrom,
      date_to: dateTo,
    })
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [organism, selectedAbs, country, standard, method, dateFrom, dateTo, reloadKey]);

  const toggleAb = (name) => {
    setSelectedAbs((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name]
    );
  };

  const quickAbs = (opts?.antibiotics || [
    'Ciprofloxacin',
    'Meropenem',
    'Gentamicin',
    'Ampicillin',
    'Ceftazidime',
    'Trimethoprim-Sulfamethoxazole',
    'Vancomycin',
    'Erythromycin',
  ]).slice(0, 14);

  const chartData = (data?.rows || []).slice(0, 12).map((r) => ({
    label: `${r.antibiotic_name.slice(0, 10)} (${r.standard === 'Not reported' ? 'NR' : r.standard.slice(0, 4)})`,
    full: `${r.antibiotic_name} · ${r.standard} · ${r.method} (n=${r.valid_sir_count})`,
    Susceptible: r.s_pct ?? 0,
    Intermediate: r.i_pct ?? 0,
    Resistant: r.r_pct ?? 0,
  }));

  const columns = [
    {
      key: 'antibiotic_name',
      label: 'Antibiotic',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-[#0F2942]">{r.antibiotic_name}</p>
          <p className="text-[11px] text-slate-500">{r.antibiotic_class}</p>
        </div>
      ),
    },
    { key: 'standard', label: 'Standard', sortable: true },
    { key: 'method', label: 'Method', sortable: true },
    {
      key: 'valid_sir_count',
      label: 'Valid n',
      sortable: true,
      align: 'right',
      render: (r) => <span className="font-mono-data text-xs font-semibold">{r.valid_sir_count}</span>,
    },
    {
      key: 'na',
      label: 'Missing/N/A',
      align: 'right',
      render: (r) => <span className="font-mono-data text-xs text-slate-400">{r.na}</span>,
    },
    {
      key: 's_pct',
      label: 'S / I / R Distribution',
      sortable: true,
      render: (r) =>
        r.valid_sir_count > 0 ? (
          <div className="w-48">
            <SusceptibilityBar s={r.s_pct} i={r.i_pct} r={r.r_pct} showLabels />
          </div>
        ) : (
          <span className="text-xs text-slate-400">No valid S/I/R</span>
        ),
    },
    {
      key: 'mic_count',
      label: 'MIC Rows',
      align: 'right',
      render: (r) => <span className="font-mono-data text-xs">{r.mic_count}</span>,
    },
  ];

  const micCols = [
    { key: 'record_id', label: 'ID', render: (r) => <span className="font-mono-data text-[11px] text-teal-700">{r.record_id}</span> },
    { key: 'antibiotic_name', label: 'Antibiotic', sortable: true },
    { key: 'susceptibility_result', label: 'Result' },
    { key: 'MIC_value', label: 'MIC', render: (r) => <span className="font-mono-data font-semibold">{r.measurement_sign || ''}{r.MIC_value} {r.MIC_unit}</span> },
    { key: 'AST_testing_method', label: 'Method', render: (r) => r.AST_testing_method || '—' },
    { key: 'interpretation_standard', label: 'Standard', render: (r) => r.interpretation_standard || '—' },
    { key: 'country', label: 'Country', render: (r) => r.country || '—' },
    { key: 'collection_date', label: 'Date', render: (r) => <span className="font-mono-data">{r.collection_date || '—'}</span> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Actual Observation Comparison"
        title="AST Comparison"
        description="Compare genuine laboratory S/I/R percentages calculated strictly from valid, compatible observations. Filter by interpretation standard and method before combining results."
      />

      <LiveDataBar
        lastUpdated={data?.last_updated}
        recordCount={data?.rows?.reduce((acc, r) => acc + r.total, 0)}
        sourceLabel="BV-BRC (Laboratory Method)"
        categoryLabel="Actual laboratory AST phenotype"
        onRefreshed={() => setReloadKey((k) => k + 1)}
      />

      {/* Filters */}
      <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_10px_rgba(15,41,66,0.03)]">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="lg:col-span-2">
            <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Microorganism</label>
            <select
              value={organism}
              onChange={(e) => setOrganism(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              {opts?.microorganisms_with_ast?.length ? (
                <>
                  <optgroup label={`With Lab AST Phenotypes (${opts.microorganisms_with_ast.length})`}>
                    {opts.microorganisms_with_ast.map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))}
                  </optgroup>
                  {opts.microorganisms_global_only?.length > 0 && (
                    <optgroup label={`Global Taxonomy / Genomes (${opts.microorganisms_global_only.length})`}>
                      {opts.microorganisms_global_only.map((o) => (
                        <option key={o} value={o}>{o}</option>
                      ))}
                    </optgroup>
                  )}
                </>
              ) : (
                (opts?.microorganisms || ['Escherichia coli', 'Klebsiella pneumoniae', 'Staphylococcus aureus']).map((o) => (
                  <option key={o} value={o}>{o}</option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Country</label>
            <select value={country} onChange={(e) => setCountry(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
              <option value="all">All Countries</option>
              {(opts?.countries || []).map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Standard</label>
            <select value={standard} onChange={(e) => setStandard(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
              <option value="all">All Standards</option>
              {(opts?.standards || ['CLSI', 'EUCAST']).map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Year From</label>
            <input type="number" placeholder="e.g. 2015" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold uppercase text-slate-500">Year To</label>
            <input type="number" placeholder="e.g. 2025" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase text-slate-500">
              Select Antibiotics ({selectedAbs.length === 0 ? 'All' : selectedAbs.length})
            </span>
            {selectedAbs.length > 0 && (
              <button type="button" onClick={() => setSelectedAbs([])} className="text-xs font-semibold text-teal-700 hover:underline">
                Show All Tested
              </button>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {quickAbs.map((ab) => {
              const active = selectedAbs.includes(ab);
              return (
                <button
                  key={ab}
                  type="button"
                  onClick={() => toggleAb(ab)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active ? 'border-teal-500 bg-teal-50 text-teal-900' : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {ab}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Empty notice for taxonomy-only organisms without lab AST rows yet */}
      {data && !loading && data.rows?.length === 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-xs text-slate-700">
          <span>
            <strong className="italic text-[#0F2942]">{organism}</strong> is present in the global microorganism database as a taxonomy/genome record, with no isolate-level laboratory AST rows imported yet.
          </span>
          <div className="flex gap-2">
            <Link to={`/explorer?q=${encodeURIComponent(organism)}`} className="rounded-lg bg-[#0F2942] px-3 py-1.5 font-semibold text-white">
              Open in Global Explorer
            </Link>
            <Link to="/data-center" className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-semibold text-[#0F2942]">
              Import Lab AST
            </Link>
          </div>
        </div>
      )}

      {/* Compatibility Warning */}
      {data && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs ${
            data.mixed_standards_or_methods
              ? 'border-amber-200 bg-amber-50 text-amber-950'
              : 'border-teal-200 bg-teal-50/70 text-teal-950'
          }`}
        >
          {data.mixed_standards_or_methods ? (
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          ) : (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
          )}
          <div>
            <p className="font-semibold">{data.compatibility_note}</p>
            <p className="mt-0.5 opacity-85">
              Standards present: {data.standards_present.join(', ') || 'None'} · Methods present:{' '}
              {data.methods_present.join(', ') || 'None'}
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">{error}</div>
      )}

      <ChartCard
        title={`Actual S / I / R Comparison — ${data?.organism || organism}`}
        subtitle="Bars computed strictly from valid Susceptible / Intermediate / Resistant observations separated by standard"
        badge="Actual Lab Result"
        loading={loading && !data}
        empty={chartData.length === 0}
      >
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 28 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="label" tick={{ fill: '#334155', fontSize: 10 }} angle={-20} textAnchor="end" height={58} />
              <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
              <Tooltip
                formatter={(v, name) => [`${v}%`, name]}
                labelFormatter={(l, items) => items?.[0]?.payload?.full || l}
                contentStyle={{ borderRadius: '8px', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Susceptible" fill="#0D9488" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Intermediate" fill="#FBBF24" radius={[3, 3, 0, 0]} />
              <Bar dataKey="Resistant" fill="#E11D48" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      <section className="space-y-2.5">
        <h3 className="text-base font-bold text-[#0F2942]">
          Comparison Breakdown by Antibiotic, Standard &amp; Method
        </h3>
        <DataTable columns={columns} rows={data?.rows || []} rowKey={(r, i) => `${r.antibiotic_name}-${r.standard}-${r.method}-${i}`} initialSortKey="valid_sir_count" initialSortDir="desc" pageSize={10} minWidthClass="min-w-[820px]" />
      </section>

      {data?.mic_samples?.length > 0 && (
        <section className="space-y-2.5">
          <h3 className="text-base font-bold text-[#0F2942]">
            Sample Quantitative MIC Observations (mg/L)
          </h3>
          <DataTable columns={micCols} rows={data.mic_samples} rowKey={(r) => r.record_id} pageSize={8} minWidthClass="min-w-[800px]" />
        </section>
      )}
    </div>
  );
}
