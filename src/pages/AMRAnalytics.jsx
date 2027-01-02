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
import { AlertTriangle, Loader2 } from 'lucide-react';
import {
  fetchRealDatasetSummary,
  fetchLiveAmrAnalytics,
  REAL_API_BASE_URL,
} from '../services/realDataApi';
import PageHeader from '../components/PageHeader';
import LiveDataBar from '../components/LiveDataBar';
import ChartCard from '../components/ChartCard';
import {
  FlatIconASTCompare,
  FlatIconAnalytics,
  FlatIconExplorer,
  FlatIconDataCenter,
} from '../components/FlatIcons';

export default function AMRAnalytics() {
  const [opts, setOpts] = useState(null);
  const [organism, setOrganism] = useState('all');
  const [standard, setStandard] = useState('all');
  const [country, setCountry] = useState('all');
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
    fetchLiveAmrAnalytics({ organism, standard, country })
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
  }, [organism, standard, country, reloadKey]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live Surveillance Analytics"
        title="AMR Analytics"
        description="Every chart below is computed dynamically from real retrieved records. Phenotypic AST results, CARD genomic gene families, and WHO GLASS aggregate country trends are strictly separated."
      />

      <LiveDataBar
        lastUpdated={data?.last_updated}
        recordCount={data?.organism_resistance?.reduce((a, b) => a + b.total, 0)}
        sourceLabel="BV-BRC AST · CARD v4.0.2 · WHO GLASS"
        categoryLabel="Separated phenotypic, genomic & aggregate"
        onRefreshed={() => setReloadKey((k) => k + 1)}
      />

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_10px_rgba(15,41,66,0.03)] sm:grid-cols-3">
        <select value={organism} onChange={(e) => setOrganism(e.target.value)} className="pitch-select rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-[#0F2942]">
          <option value="all">All Microorganisms ({opts?.microorganisms?.length || 0})</option>
          {opts?.microorganisms_with_ast?.length ? (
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
            (opts?.microorganisms || []).map((o) => <option key={o} value={o}>{o}</option>)
          )}
        </select>
        <select value={country} onChange={(e) => setCountry(e.target.value)} className="pitch-select rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-[#0F2942]">
          <option value="all">All Countries</option>
          {(opts?.countries || []).map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={standard} onChange={(e) => setStandard(e.target.value)} className="pitch-select rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 py-2.5 text-sm font-medium text-[#0F2942]">
          <option value="all">All Standards</option>
          {(opts?.standards || []).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {data && (() => {
        const totalRows = data.organism_resistance.reduce((a, b) => a + (b.total || 0), 0);
        const wtdR = totalRows > 0
          ? data.organism_resistance.reduce((a, b) => a + (b.r_pct || 0) * (b.total || 0), 0) / totalRows
          : 0;
        const indiaCohort = (data.india_vs_international || []).find((c) => c.cohort === 'India');
        const kpis = [
          { label: 'Core Lab AST Rows', value: totalRows.toLocaleString(), sub: `${data.organism_resistance.length} core species in view`, accent: 'from-[#0F2942] to-[#1D4B7A]', Icon: FlatIconASTCompare },
          { label: 'Weighted Resistant %', value: `${wtdR.toFixed(1)}%`, sub: 'BV-BRC Laboratory Method', accent: 'from-rose-600 to-rose-500', Icon: FlatIconAnalytics },
          { label: 'India Lab Cohort', value: indiaCohort ? indiaCohort.total.toLocaleString() : '0', sub: indiaCohort ? `${indiaCohort.r_pct}% resistant in cohort` : 'Filter adjusted', accent: 'from-teal-700 to-teal-500', Icon: FlatIconExplorer },
          { label: 'CARD + WHO GLASS', value: `${(data.card_gene_families || []).length} / ${(data.who_glass_india || []).length}`, sub: 'Top families / India trend pts', accent: 'from-indigo-700 to-sky-600', Icon: FlatIconDataCenter },
        ];
        return (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map(({ label, value, sub, accent, Icon }) => (
              <div
                key={label}
                className="pitch-chart-card group flex items-center gap-3.5 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_10px_rgba(15,41,66,0.03)]"
              >
                <div className="shrink-0 rounded-xl bg-slate-50 p-1 ring-1 ring-slate-200/70 transition-transform duration-300 group-hover:scale-110">
                  <Icon size={38} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-slate-500">{label}</p>
                  <p className={`bg-gradient-to-r ${accent} bg-clip-text font-display text-2xl font-extrabold tabular-nums text-transparent`}>
                    {value}
                  </p>
                  <p className="truncate text-[11px] text-slate-500">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        );
      })()}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      {loading && !data ? (
        <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
          Calculating live analytics…
        </div>
      ) : data && (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Organism-Wise Resistance Distribution"
              subtitle="Calculated from actual BV-BRC laboratory AST phenotypes"
              badge="Phenotypic AST"
              empty={!data.organism_resistance.length}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.organism_resistance} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="name" tick={{ fill: '#334155', fontSize: 10 }} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                    <Tooltip formatter={(v) => [`${v}%`, '']} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="s_pct" name="Susceptible %" fill="#0D9488" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="i_pct" name="Intermediate %" fill="#FBBF24" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="r_pct" name="Resistant %" fill="#E11D48" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="India vs. International Comparison"
              subtitle="Cohort split strictly by reported isolation country"
              badge="Phenotypic AST"
              empty={!data.india_vs_international.length}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.india_vs_international} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="cohort" tick={{ fill: '#334155', fontSize: 11 }} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                    <Tooltip formatter={(v) => [`${v}%`, '']} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Bar dataKey="s_pct" name="Susceptible %" fill="#0D9488" radius={[3, 3, 0, 0]} />
                    <Bar dataKey="r_pct" name="Resistant %" fill="#E11D48" radius={[3, 3, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="Top 12 Antibiotic-Wise Resistance"
              subtitle="Calculated from actual AST records matching filters"
              badge="Phenotypic AST"
              empty={!data.antibiotic_resistance.length}
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.antibiotic_resistance} layout="vertical" margin={{ top: 4, right: 16, left: 26, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                    <XAxis type="number" unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 10 }} />
                    <YAxis dataKey="name" type="category" width={115} tick={{ fill: '#334155', fontSize: 10 }} />
                    <Tooltip formatter={(v) => [`${v}%`, '']} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="r_pct" name="Resistant %" fill="#E11D48" radius={[0, 4, 4, 0]} barSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="Country-Wise Resistance Comparison (Top 12)"
              subtitle="Only includes records with a reported isolation country"
              badge="Phenotypic AST"
              empty={!data.country_resistance.length}
            >
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.country_resistance} layout="vertical" margin={{ top: 4, right: 16, left: 16, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                    <XAxis type="number" unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 10 }} />
                    <YAxis dataKey="country" type="category" width={100} tick={{ fill: '#334155', fontSize: 10 }} />
                    <Tooltip formatter={(v) => [`${v}%`, '']} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="r_pct" name="Resistant %" fill="#0F2942" radius={[0, 4, 4, 0]} barSize={16} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>

          <ChartCard
            title="Year-Wise Phenotypic Trends (Reported Collection Years)"
            subtitle="Only records with reported collection years ≥ 2005 — historical retrospective data, non-predictive"
            badge="Phenotypic AST"
            empty={!data.yearly_trends.length}
          >
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.yearly_trends} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="year" tick={{ fill: '#475569', fontSize: 11 }} />
                  <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                  <Tooltip formatter={(v) => [`${v}%`, '']} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  <Line type="monotone" dataKey="s_pct" name="Susceptible %" stroke="#0D9488" strokeWidth={2.2} />
                  <Line type="monotone" dataKey="r_pct" name="Resistant %" stroke="#E11D48" strokeWidth={2.2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>

          {/* Strictly Separated Genomic & Aggregated Surveillance Sections */}
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartCard
              title="CARD v4.0.2 Resistance Gene Families (Top 12)"
              subtitle="GENOMIC ONTOLOGY REFERENCE — NOT laboratory-confirmed AST phenotypes"
              badge="Genomic Data"
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.card_gene_families} layout="vertical" margin={{ top: 4, right: 16, left: 26, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#475569', fontSize: 10 }} />
                    <YAxis dataKey="gene_family" type="category" width={135} tick={{ fill: '#334155', fontSize: 9 }} />
                    <Tooltip contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Bar dataKey="count" name="CARD Entries" fill="#1D4B7A" radius={[0, 4, 4, 0]} barSize={14} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>

            <ChartCard
              title="WHO GLASS Aggregate Bloodstream AMR % — India"
              subtitle="AGGREGATED COUNTRY SURVEILLANCE — NOT isolate-level AST observations"
              badge="Aggregated Surveillance"
              empty={!data.who_glass_india.length}
            >
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.who_glass_india} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="year" tick={{ fill: '#475569', fontSize: 11 }} />
                    <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 11 }} />
                    <Tooltip formatter={(v) => [`${v}%`, 'Resistance %']} contentStyle={{ borderRadius: '8px', fontSize: '12px' }} />
                    <Legend wrapperStyle={{ fontSize: '11px' }} />
                    <Line type="monotone" dataKey="resistance_pct" name="WHO GLASS India (%)" stroke="#B45309" strokeWidth={2.2} dot={{ r: 3.5 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </ChartCard>
          </div>
        </>
      )}
    </div>
  );
}
