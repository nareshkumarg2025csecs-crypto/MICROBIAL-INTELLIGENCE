import React, { useEffect, useState } from 'react';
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
  Database,
  ShieldCheck,
  Dna,
  Globe,
  BrainCircuit,
  Download,
  ExternalLink,
  AlertTriangle,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Search,
  CheckCircle2,
} from 'lucide-react';
import {
  fetchRealDatasetSummary,
  fetchRealAstRecords,
  fetchCardGenes,
  fetchWhoGlass,
  fetchCdcMic,
  fetchMlEvaluation,
  triggerMlRetrain,
  runMlPrediction,
  getDownloadUrl,
  REAL_API_BASE_URL,
} from '../services/realDataApi';
import PageHeader from '../components/PageHeader';
import LiveDataBar from '../components/LiveDataBar';
import ChartCard from '../components/ChartCard';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';

const TABS = [
  { id: 'ast', label: 'Actual Lab AST Data', icon: Database },
  { id: 'sources', label: 'Sources & Quality', icon: ShieldCheck },
  { id: 'card', label: 'CARD Genes (Separate)', icon: Dna },
  { id: 'surveillance', label: 'WHO GLASS & CDC MIC', icon: Globe },
  { id: 'ml', label: 'ML Model & Predictor', icon: BrainCircuit },
];

const SUSC_BADGE = {
  Susceptible: 'bg-teal-50 text-teal-800 ring-teal-200',
  Intermediate: 'bg-amber-50 text-amber-800 ring-amber-200',
  Resistant: 'bg-rose-50 text-rose-800 ring-rose-200',
  'Susceptible, increased exposure': 'bg-sky-50 text-sky-800 ring-sky-200',
  'Not available': 'bg-slate-100 text-slate-600 ring-slate-200',
};

export default function RealDatasets() {
  const [activeTab, setActiveTab] = useState('ast');
  const [summary, setSummary] = useState(null);
  const [backendError, setBackendError] = useState(null);
  const [loadingInit, setLoadingInit] = useState(true);

  // AST Filters
  const [filters, setFilters] = useState({
    organism: 'all',
    antibiotic: 'all',
    country: 'all',
    standard: 'all',
    date_from: '',
    date_to: '',
    has_mic: false,
    page: 1,
    page_size: 20,
  });
  const [astRes, setAstRes] = useState(null);
  const [astLoading, setAstLoading] = useState(false);

  // CARD tab
  const [cardSearch, setCardSearch] = useState('');
  const [cardRes, setCardRes] = useState(null);

  // WHO / CDC tab
  const [whoCountry, setWhoCountry] = useState('India');
  const [whoRes, setWhoRes] = useState(null);
  const [cdcRes, setCdcRes] = useState(null);

  // ML tab
  const [mlEval, setMlEval] = useState(null);
  const [predForm, setPredForm] = useState({
    microorganism: 'Escherichia coli',
    antibiotic_name: 'Ciprofloxacin',
    antibiotic_class: 'Fluoroquinolone',
    specimen_type: 'urine',
    country: 'India',
    region: 'South Asia',
    AST_testing_method: 'Broth microdilution',
    interpretation_standard: 'CLSI',
    collection_year: 2020,
  });
  const [predResult, setPredResult] = useState(null);
  const [predLoading, setPredLoading] = useState(false);
  const [predError, setPredError] = useState(null);
  const [retraining, setRetraining] = useState(false);
  const [retrainMsg, setRetrainMsg] = useState(null);

  const reloadSummary = () => {
    return fetchRealDatasetSummary()
      .then((res) => {
        setSummary(res);
        setBackendError(null);
      })
      .catch((err) => {
        setBackendError(
          `Could not connect to FastAPI backend at ${REAL_API_BASE_URL}. Start it with: .\\.venv\\Scripts\\python.exe -m uvicorn backend.main:app --port 8000 (${err.message})`
        );
      })
      .finally(() => setLoadingInit(false));
  };

  useEffect(() => {
    reloadSummary();
  }, []);

  const handleRetrain = async () => {
    setRetraining(true);
    setRetrainMsg(null);
    try {
      const res = await triggerMlRetrain();
      setMlEval(res.evaluation);
      setRetrainMsg(`Retrained cleanly — best model: ${res.evaluation.best_model}`);
    } catch (err) {
      setRetrainMsg(`Retrain failed: ${err.response?.data?.detail || err.message}`);
    } finally {
      setRetraining(false);
    }
  };

  useEffect(() => {
    if (!summary || activeTab !== 'ast') return;
    let active = true;
    setAstLoading(true);
    fetchRealAstRecords(filters)
      .then((res) => {
        if (active) setAstRes(res);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setAstLoading(false);
      });
    return () => {
      active = false;
    };
  }, [summary, activeTab, filters]);

  useEffect(() => {
    if (!summary || activeTab !== 'card') return;
    fetchCardGenes(cardSearch, 60).then(setCardRes).catch(() => {});
  }, [summary, activeTab, cardSearch]);

  useEffect(() => {
    if (!summary || activeTab !== 'surveillance') return;
    fetchWhoGlass({ country: whoCountry }).then(setWhoRes).catch(() => {});
    fetchCdcMic('all').then(setCdcRes).catch(() => {});
  }, [summary, activeTab, whoCountry]);

  useEffect(() => {
    if (!summary || activeTab !== 'ml') return;
    fetchMlEvaluation().then(setMlEval).catch(() => {});
  }, [summary, activeTab]);

  const handlePredict = async (e) => {
    e.preventDefault();
    setPredLoading(true);
    setPredError(null);
    setPredResult(null);
    try {
      const res = await runMlPrediction({
        ...predForm,
        collection_year: predForm.collection_year ? Number(predForm.collection_year) : null,
      });
      setPredResult(res);
    } catch (err) {
      setPredError(err.response?.data?.detail || err.message);
    } finally {
      setPredLoading(false);
    }
  };

  if (loadingInit) {
    return (
      <div className="flex h-72 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
        Connecting to authentic AST backend…
      </div>
    );
  }

  if (backendError) {
    return (
      <div className="space-y-4">
        <PageHeader
          eyebrow="Authentic Data & ML"
          title="Real Datasets & Model Predictions"
          description="Live FastAPI connection serving BV-BRC laboratory AST phenotypes, CARD v4.0.2, CDC Reference MIC, WHO GLASS, and leak-free ML predictions."
        />
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-950">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">FastAPI Backend Not Reachable</p>
              <p className="mt-1 leading-relaxed">{backendError}</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const val = summary.validation || {};
  const opts = summary.filter_options || {};
  const distData = astRes
    ? Object.entries(astRes.distribution || {}).map(([name, count]) => ({ name, count }))
    : [];
  const totalPages = astRes ? Math.max(1, Math.ceil(astRes.total / astRes.page_size)) : 1;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Authentic Public Datasets & ML"
        title="Real AST Data, Sources & Predictor"
        description="Strictly separated authentic datasets: actual BV-BRC laboratory AST phenotypes, CARD v4.0.2 resistance genes, CDC reference MIC distributions, WHO GLASS country indicators, and leak-free ML predictions."
      />

      {/* Live Data Bar + Refresh Control */}
      <LiveDataBar
        lastUpdated={summary.last_updated}
        recordCount={val.total_real_ast_observations}
        sourceLabel="BV-BRC · NCBI · CDC · WHO GLASS · CARD · AMRnet · ICMR"
        categoryLabel="5-category strict separation"
        onRefreshed={reloadSummary}
      />

      {/* Category Separation Banner */}
      <div className="flex items-start gap-2.5 rounded-lg border border-teal-200 bg-teal-50/80 px-4 py-3 text-xs text-teal-950">
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
        <p className="leading-relaxed">
          <strong>Strict Data Separation Enforced:</strong> All datasets shown here are{' '}
          <strong>real public laboratory &amp; scientific records</strong> collected across
          countries and platforms — laboratory AST phenotypes (BV-BRC), CARD genomic references,
          CDC aggregate MIC distributions, and WHO GLASS country rates. Only the{' '}
          <strong>ML Comparison / Prediction Model</strong> outputs are model-generated (synthetic
          estimates, NOT actual lab results) and are never mixed into real records.
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Real Lab AST Records"
          value={(val.total_real_ast_observations || 0).toLocaleString()}
          subtext={`India: ${(val.indian_observations || 0).toLocaleString()} · Intl: ${(val.international_observations || 0).toLocaleString()}`}
          icon={Database}
          tone="navy"
          tag="Actual Lab"
        />
        <StatCard
          label="Records with MIC"
          value={(val.records_with_mic_values || 0).toLocaleString()}
          subtext="mg/L units standardised"
          icon={ShieldCheck}
          tone="teal"
          tag="BV-BRC"
        />
        <StatCard
          label="CARD v4.0.2 Genes"
          value={(val.card_gene_entries || 0).toLocaleString()}
          subtext="Kept separate from AST"
          icon={Dna}
          tone="navy"
          tag="Genomic Ref"
        />
        <StatCard
          label="WHO & CDC Aggregate"
          value={`${(val.who_glass_country_year_rows || 0).toLocaleString()} / ${(val.cdc_reference_mic_rows || 0).toLocaleString()}`}
          subtext="WHO country-yr / CDC MIC rows"
          icon={Globe}
          tone="amber"
          tag="Aggregate"
        />
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {TABS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm ${
                active
                  ? 'bg-[#0F2942] text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-[#0F2942]'
              }`}
            >
              <Icon className={`h-4 w-4 ${active ? 'text-teal-300' : 'text-slate-400'}`} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ACTUAL LAB AST RECORDS */}
      {activeTab === 'ast' && (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Microorganism
                </label>
                <select
                  value={filters.organism}
                  onChange={(e) => setFilters({ ...filters, organism: e.target.value, page: 1 })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <option value="all">All Microorganisms ({opts.microorganisms?.length || 0})</option>
                  {opts.microorganisms_with_ast?.length ? (
                    <>
                      <optgroup label={`With Lab AST Phenotypes (${opts.microorganisms_with_ast.length})`}>
                        {opts.microorganisms_with_ast.map((o) => <option key={o} value={o}>{o}</option>)}
                      </optgroup>
                      {opts.microorganisms_global_only?.length > 0 && (
                        <optgroup label={`Global Taxonomy / Genomes (${opts.microorganisms_global_only.length})`}>
                          {opts.microorganisms_global_only.map((o) => <option key={o} value={o}>{o}</option>)}
                        </optgroup>
                      )}
                    </>
                  ) : (
                    (opts.microorganisms || []).map((o) => (
                      <option key={o} value={o}>{o}</option>
                    ))
                  )}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Antibiotic
                </label>
                <select
                  value={filters.antibiotic}
                  onChange={(e) => setFilters({ ...filters, antibiotic: e.target.value, page: 1 })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <option value="all">All Antibiotics</option>
                  {(opts.antibiotics || []).map((a) => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Country
                </label>
                <select
                  value={filters.country}
                  onChange={(e) => setFilters({ ...filters, country: e.target.value, page: 1 })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <option value="all">All Countries</option>
                  {(opts.countries || []).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Standard
                </label>
                <select
                  value={filters.standard}
                  onChange={(e) => setFilters({ ...filters, standard: e.target.value, page: 1 })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <option value="all">All Standards</option>
                  {(opts.standards || []).map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Year From
                </label>
                <input
                  type="number"
                  placeholder="e.g. 2015"
                  value={filters.date_from}
                  onChange={(e) => setFilters({ ...filters, date_from: e.target.value, page: 1 })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Year To
                </label>
                <input
                  type="number"
                  placeholder="e.g. 2025"
                  value={filters.date_to}
                  onChange={(e) => setFilters({ ...filters, date_to: e.target.value, page: 1 })}
                  className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex items-end sm:col-span-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0F2942]">
                  <input
                    type="checkbox"
                    checked={filters.has_mic}
                    onChange={(e) => setFilters({ ...filters, has_mic: e.target.checked, page: 1 })}
                    className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                  />
                  Only show records with MIC values (mg/L)
                </label>
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="S / I / R Distribution (Filtered Real Data)"
              subtitle={
                astRes
                  ? `${astRes.total.toLocaleString()} actual lab AST records · ${astRes.records_with_mic.toLocaleString()} with MIC`
                  : ''
              }
              badge="Actual Lab Result"
              loading={astLoading && !astRes}
              empty={distData.length === 0}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={distData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 11 }} />
                    <YAxis tick={{ fill: '#475569', fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="count" name="Lab Records" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Historical Resistance Trend by Collection Year"
              subtitle="Only includes records with a reported collection year (non-predictive)"
              badge="Actual Lab Result"
              empty={!astRes || astRes.trends.length === 0}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={astRes?.trends || []} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="year" tick={{ fill: '#475569', fontSize: 11 }} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                    <Tooltip formatter={(v) => [`${v}%`, '']} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Line type="monotone" dataKey="susceptible_pct" name="Susceptible %" stroke="#0D9488" strokeWidth={2} />
                    <Line type="monotone" dataKey="resistant_pct" name="Resistant %" stroke="#E11D48" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          {/* Records Table */}
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-[#0F2942]">Laboratory AST Records</h3>
                <StatusBadge label="Actual Lab Result" variant="teal" />
              </div>
              <span className="font-mono-data text-xs text-slate-500">
                {astRes ? `${astRes.total.toLocaleString()} matching rows` : ''}
              </span>
            </div>

            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">ID</th>
                    <th className="px-4 py-3">Microorganism</th>
                    <th className="px-4 py-3">Antibiotic</th>
                    <th className="px-4 py-3">Result</th>
                    <th className="px-4 py-3">MIC (Orig.)</th>
                    <th className="px-4 py-3">Country</th>
                    <th className="px-4 py-3">Specimen</th>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Standard / Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(astRes?.records || []).map((r) => (
                    <tr key={r.record_id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-mono-data font-semibold text-teal-700">
                        {r.record_id}
                      </td>
                      <td className="px-4 py-2.5">
                        <p className="font-semibold italic text-[#0F2942]">{r.microorganism}</p>
                        <p className="truncate max-w-[160px] text-[10px] text-slate-400">
                          {r.microorganism_strain}
                        </p>
                      </td>
                      <td className="px-4 py-2.5">
                        <p className="font-medium text-slate-800">{r.antibiotic_name}</p>
                        <p className="text-[10px] text-slate-400">{r.antibiotic_class}</p>
                      </td>
                      <td className="px-4 py-2.5">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                            SUSC_BADGE[r.susceptibility_result] || SUSC_BADGE['Not available']
                          }`}
                        >
                          {r.susceptibility_result}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 font-mono-data text-slate-700">
                        {r.MIC_value ? `${r.measurement_sign || ''}${r.MIC_value} ${r.MIC_unit}` : r.original_MIC_text || '—'}
                      </td>
                      <td className="px-4 py-2.5 text-slate-700">{r.country || '—'}</td>
                      <td className="px-4 py-2.5 text-slate-600 max-w-[140px] truncate">{r.specimen_type || '—'}</td>
                      <td className="px-4 py-2.5 font-mono-data text-slate-500">{r.collection_date || '—'}</td>
                      <td className="px-4 py-2.5 text-slate-600">
                        {r.interpretation_standard || '—'}{' '}
                        {r.interpretation_standard_version || ''}
                        {r.AST_testing_method ? ` · ${r.AST_testing_method}` : ''}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-3 text-xs text-slate-600">
              <span>
                Page <strong>{filters.page}</strong> of <strong>{totalPages}</strong>
              </span>
              <div className="inline-flex gap-2">
                <button
                  type="button"
                  disabled={filters.page <= 1}
                  onClick={() => setFilters((f) => ({ ...f, page: Math.max(1, f.page - 1) }))}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 font-medium disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={filters.page >= totalPages}
                  onClick={() => setFilters((f) => ({ ...f, page: f.page + 1 }))}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 font-medium disabled:opacity-40"
                >
                  Next <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SOURCES & QUALITY */}
      {activeTab === 'sources' && (
        <div className="space-y-6">
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold text-[#0F2942]">
                Live Connector Sync Status (All 7 Sources incl. AMRnet &amp; ICMR)
              </h3>
              <p className="text-xs text-slate-500">
                Shows last retrieval timestamp, update cadence, cached counts, and access notes
              </p>
            </div>
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[920px] text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Connector</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3 text-right">Cached</th>
                    <th className="px-4 py-3">Update Cadence</th>
                    <th className="px-4 py-3">Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(summary.sync_status || []).map((c) => (
                    <tr key={c.source_id} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <a href={c.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#0F2942] hover:text-teal-700">
                          {c.source_name} <ExternalLink className="h-3 w-3" />
                        </a>
                        <p className="font-mono-data text-[10px] text-slate-400">{c.last_retrieval_timestamp?.slice(0, 19).replace('T', ' ')} UTC</p>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          label={c.status}
                          variant={
                            c.status === 'connected' || c.status === 'available'
                              ? 'teal'
                              : c.status === 'restricted'
                                ? 'Reserve'
                                : 'Watch'
                          }
                        />
                      </td>
                      <td className="px-4 py-3 text-slate-600">{c.record_category}</td>
                      <td className="px-4 py-3 text-right font-mono-data font-semibold">
                        {Number(c.records_cached || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-slate-500">{c.update_cadence}</td>
                      <td className="px-4 py-3 max-w-[260px] text-slate-600">{c.access_notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold text-[#0F2942]">
                Dataset Source Transparency Registry (All 7 Official Sources)
              </h3>
            </div>
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[900px] text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3">Access Status</th>
                    <th className="px-4 py-3">Data Category</th>
                    <th className="px-4 py-3 text-right">Loaded</th>
                    <th className="px-4 py-3">Licence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(summary.source_registry || []).map((s) => (
                    <tr key={s.source_name} className="hover:bg-slate-50/60">
                      <td className="px-4 py-3">
                        <a
                          href={s.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#0F2942] hover:text-teal-700"
                        >
                          {s.source_name}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                        <p className="text-[11px] text-slate-500">{s.data_coverage}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-slate-700">{s.access_status}</td>
                      <td className="px-4 py-3 text-slate-600">{s.data_category}</td>
                      <td className="px-4 py-3 text-right font-mono-data font-semibold">
                        {Number(s.records_loaded_locally || 0).toLocaleString()}
                      </td>
                      <td className="px-4 py-3 text-slate-500">{s.licence}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-[#0F2942]">Downloadable Output Files</h3>
            <p className="mt-1 text-xs text-slate-500">
              All cleaned CSV datasets, quality reports, and documentation served directly from{' '}
              <code className="font-mono-data">datasets/processed/</code>
            </p>
            <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {(summary.downloadable_files || []).map((fname) => (
                <a
                  key={fname}
                  href={getDownloadUrl(fname)}
                  download={fname}
                  className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-teal-400 hover:bg-teal-50/50"
                >
                  <span className="truncate font-mono-data">{fname}</span>
                  <Download className="h-4 w-4 shrink-0 text-teal-700" />
                </a>
              ))}
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
              <h3 className="text-base font-bold text-[#0F2942]">Field Completeness &amp; Validation</h3>
            </div>
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Column / Check</th>
                    <th className="px-4 py-3 text-right">Total</th>
                    <th className="px-4 py-3 text-right">Blank Missing</th>
                    <th className="px-4 py-3 text-right">Not Available</th>
                    <th className="px-4 py-3 text-right">Completeness</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(summary.data_quality || []).map((q) => (
                    <tr key={q.column_name}>
                      <td className="px-4 py-2 font-mono-data font-medium text-[#0F2942]">
                        {q.column_name}
                      </td>
                      <td className="px-4 py-2 text-right font-mono-data">{q.total_rows}</td>
                      <td className="px-4 py-2 text-right font-mono-data">{q.missing_blank_count}</td>
                      <td className="px-4 py-2 text-right font-mono-data">{q.not_available_count}</td>
                      <td className="px-4 py-2 text-right font-mono-data font-semibold text-teal-700">
                        {q.completeness_pct}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: CARD GENOMIC REFERENCE */}
      {activeTab === 'card' && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <span>
              <strong>Genomic Reference Only (NOT AST Phenotypes):</strong> Resistance genes from
              CARD v4.0.2 are kept strictly separate from laboratory-confirmed S/I/R phenotypes.
            </span>
          </div>

          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={cardSearch}
              onChange={(e) => setCardSearch(e.target.value)}
              placeholder="Search CARD gene (e.g. NDM, KPC, mecA, CTX-M)…"
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="custom-scrollbar overflow-x-auto">
              <table className="w-full min-w-[780px] text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3">ARO Accession</th>
                    <th className="px-4 py-3">Gene / ARO Name</th>
                    <th className="px-4 py-3">Gene Family</th>
                    <th className="px-4 py-3">Drug Class</th>
                    <th className="px-4 py-3">Mechanism</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(cardRes?.records || []).map((g) => (
                    <tr key={g.record_id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-2.5 font-mono-data font-semibold text-teal-700">
                        {g.aro_accession}
                      </td>
                      <td className="px-4 py-2.5 font-semibold text-[#0F2942]">{g.resistance_gene}</td>
                      <td className="px-4 py-2.5 text-slate-600">{g.gene_family}</td>
                      <td className="px-4 py-2.5 text-slate-600">{g.drug_class}</td>
                      <td className="px-4 py-2.5 text-slate-500">{g.resistance_mechanism}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: WHO GLASS & CDC MIC */}
      {activeTab === 'surveillance' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#0F2942]">
                  WHO GLASS / GHO Country Bloodstream AMR Indicators
                </h3>
                <p className="text-xs text-slate-500">
                  Aggregate annual country percentages (NOT isolate-level AST records)
                </p>
              </div>
              <select
                value={whoCountry}
                onChange={(e) => setWhoCountry(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium"
              >
                <option value="all">All Countries</option>
                {(whoRes?.countries || ['India']).map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="custom-scrollbar max-h-80 overflow-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="sticky top-0 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Country</th>
                    <th className="px-4 py-2.5">Year</th>
                    <th className="px-4 py-2.5">Organism</th>
                    <th className="px-4 py-2.5">Indicator</th>
                    <th className="px-4 py-2.5 text-right">Resistance %</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(whoRes?.records || []).length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-slate-500">
                        No WHO GLASS GHO entries reported for {whoCountry} on these two indicators.
                      </td>
                    </tr>
                  ) : (
                    whoRes.records.map((r, i) => (
                      <tr key={i}>
                        <td className="px-4 py-2 font-semibold text-[#0F2942]">{r.country}</td>
                        <td className="px-4 py-2 font-mono-data">{r.year}</td>
                        <td className="px-4 py-2 italic">{r.microorganism}</td>
                        <td className="px-4 py-2 text-slate-600">{r.indicator_code}</td>
                        <td className="px-4 py-2 text-right font-mono-data font-bold text-rose-700">
                          {Number(r.resistance_percentage).toFixed(1)}%
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h3 className="text-base font-bold text-[#0F2942]">
              CDC Reference Broth Microdilution MIC Distributions
            </h3>
            <p className="mb-3 text-xs text-slate-500">
              Aggregate reference distributions parsed from CDC Excel workbooks (CLSI M7)
            </p>
            <div className="custom-scrollbar max-h-80 overflow-auto">
              <table className="w-full min-w-[640px] text-left text-xs">
                <thead className="sticky top-0 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-2.5">Organism Group</th>
                    <th className="px-4 py-2.5">Antimicrobial</th>
                    <th className="px-4 py-2.5">MIC (mcg/mL)</th>
                    <th className="px-4 py-2.5 text-right">Isolate Count</th>
                    <th className="px-4 py-2.5">Standard / Method</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(cdcRes?.records || []).map((r, i) => (
                    <tr key={i}>
                      <td className="px-4 py-2 font-medium text-[#0F2942]">{r.organism_group}</td>
                      <td className="px-4 py-2 font-semibold text-slate-800">{r.antimicrobial_or_label}</td>
                      <td className="px-4 py-2 font-mono-data text-teal-700">{r.mic_value_mcg_ml || '—'}</td>
                      <td className="px-4 py-2 text-right font-mono-data font-semibold">{r.isolate_count ?? '—'}</td>
                      <td className="px-4 py-2 text-slate-500">{r.AST_testing_method}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: ML MODEL & PREDICTOR */}
      {activeTab === 'ml' && (
        <div className="space-y-6">
          <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-950">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <p className="leading-relaxed">
              <strong>Exploratory Research Model — NOT Clinical Validation:</strong> Predictions use
              leak-free metadata only (MIC values &amp; breakpoints intentionally excluded) and a
              strain/genome group-based split (`GroupShuffleSplit`) so zero isolates appear in both
              train and test sets.
            </p>
          </div>

          {mlEval && mlEval.status === 'trained' && (
            <>
              <div className="grid gap-6 lg:grid-cols-12">
                <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[#0F2942]">Model Comparison</h3>
                    <div className="flex items-center gap-2">
                      <StatusBadge label={`Best: ${mlEval.best_model}`} variant="teal" />
                      <button
                        type="button"
                        onClick={handleRetrain}
                        disabled={retraining}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-[#0F2942] hover:border-teal-400 hover:bg-teal-50 disabled:opacity-50"
                      >
                        {retraining && <Loader2 className="h-3 w-3 animate-spin" />}
                        {retraining ? 'Retraining…' : 'Retrain Model'}
                      </button>
                    </div>
                  </div>
                  {retrainMsg && (
                    <p className="mb-3 rounded-lg bg-teal-50 px-3 py-2 text-xs font-medium text-teal-900">
                      {retrainMsg}
                    </p>
                  )}
                  <div className="custom-scrollbar overflow-x-auto">
                    <table className="w-full min-w-[540px] text-left text-xs">
                      <thead className="bg-slate-50 text-[11px] font-semibold uppercase text-slate-500">
                        <tr>
                          <th className="px-3 py-2.5">Model</th>
                          <th className="px-3 py-2.5 text-right">Accuracy</th>
                          <th className="px-3 py-2.5 text-right">Precision (w)</th>
                          <th className="px-3 py-2.5 text-right">Recall (w)</th>
                          <th className="px-3 py-2.5 text-right">F1 (w)</th>
                          <th className="px-3 py-2.5 text-right">F1 (macro)</th>
                          <th className="px-3 py-2.5 text-right">ROC-AUC</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {mlEval.models_evaluated.map((m) => (
                          <tr key={m.model_name} className={m.model_name === mlEval.best_model ? 'bg-teal-50/40' : ''}>
                            <td className="px-3 py-2.5 font-semibold text-[#0F2942]">{m.model_name}</td>
                            <td className="px-3 py-2.5 text-right font-mono-data">{(m.accuracy * 100).toFixed(1)}%</td>
                            <td className="px-3 py-2.5 text-right font-mono-data">{(m.precision_weighted * 100).toFixed(1)}%</td>
                            <td className="px-3 py-2.5 text-right font-mono-data">{(m.recall_weighted * 100).toFixed(1)}%</td>
                            <td className="px-3 py-2.5 text-right font-mono-data font-bold text-teal-800">{(m.f1_weighted * 100).toFixed(1)}%</td>
                            <td className="px-3 py-2.5 text-right font-mono-data">{(m.f1_macro * 100).toFixed(1)}%</td>
                            <td className="px-3 py-2.5 text-right font-mono-data">{m.roc_auc_macro_ovr ?? '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="mt-3 text-[11px] text-slate-500">
                    Split: {mlEval.split_strategy} · Train: {mlEval.train_rows} rows ({mlEval.train_unique_isolates} isolates) · Test: {mlEval.test_rows} rows ({mlEval.test_unique_isolates} isolates) · Overlap: {mlEval.group_overlap_verified}
                  </p>
                </section>

                <section className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
                  <h3 className="text-base font-bold text-[#0F2942]">Try Exploratory Prediction</h3>
                  <p className="mb-3 text-xs text-slate-500">
                    Output is clearly labelled as an ML prediction, NOT a lab result.
                  </p>
                  <form onSubmit={handlePredict} className="space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2.5">
                      <select
                        value={predForm.microorganism}
                        onChange={(e) => setPredForm({ ...predForm, microorganism: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
                      >
                        {(mlEval.feature_options?.microorganism || ['Escherichia coli']).map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                      <select
                        value={predForm.antibiotic_name}
                        onChange={(e) => setPredForm({ ...predForm, antibiotic_name: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
                      >
                        {(mlEval.feature_options?.antibiotic_name || ['Ciprofloxacin']).map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                      <select
                        value={predForm.country}
                        onChange={(e) => setPredForm({ ...predForm, country: e.target.value })}
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
                      >
                        {(mlEval.feature_options?.country || ['India']).map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                      <select
                        value={predForm.interpretation_standard}
                        onChange={(e) =>
                          setPredForm({ ...predForm, interpretation_standard: e.target.value })
                        }
                        className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2"
                      >
                        {(mlEval.feature_options?.interpretation_standard || ['CLSI']).map((v) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={predLoading}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0F2942] px-4 py-2 font-semibold text-white hover:bg-[#163A5C] disabled:opacity-50"
                    >
                      {predLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                      Predict Susceptibility (ML Estimate)
                    </button>
                  </form>

                  {predError && <p className="mt-3 text-xs text-rose-600">{predError}</p>}
                  {predResult && (
                    <div className="mt-4 rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold uppercase tracking-wider text-indigo-800">
                          ML Prediction (Not Lab Result)
                        </span>
                        <StatusBadge label={predResult.model_used} variant="navy" />
                      </div>
                      <p className="mt-1.5 text-lg font-bold text-[#0F2942]">
                        {predResult.predicted_susceptibility}
                      </p>
                      <div className="mt-2 space-y-1">
                        {Object.entries(predResult.class_probabilities || {}).map(([cls, p]) => (
                          <div key={cls} className="flex justify-between font-mono-data text-[11px]">
                            <span>{cls}</span>
                            <span className="font-semibold">{(p * 100).toFixed(1)}%</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
