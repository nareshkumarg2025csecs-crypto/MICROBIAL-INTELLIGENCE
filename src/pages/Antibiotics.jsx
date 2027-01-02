import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Dna, AlertTriangle, Loader2, GitCompareArrows } from 'lucide-react';
import { fetchLiveAntibiotics, fetchRealAstRecords, REAL_API_BASE_URL } from '../services/realDataApi';
import PageHeader from '../components/PageHeader';
import LiveDataBar from '../components/LiveDataBar';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';
import SusceptibilityBar from '../components/SusceptibilityBar';
import DataTable from '../components/DataTable';

export default function Antibiotics() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [drugClass, setDrugClass] = useState('all');
  const [payload, setPayload] = useState(null);
  const [selectedName, setSelectedName] = useState(searchParams.get('q') || '');
  const [astRecords, setAstRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchLiveAntibiotics({ search, drug_class: drugClass })
      .then((res) => {
        if (!active) return;
        setPayload(res);
        setError(null);
        const list = res.antibiotics || [];
        if (list.length > 0 && !list.some((d) => d.antibiotic_name === selectedName)) {
          setSelectedName(list[0].antibiotic_name);
        }
      })
      .catch((err) => {
        if (active) setError(`Live API unavailable at ${REAL_API_BASE_URL} (${err.message})`);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, drugClass, reloadKey]);

  useEffect(() => {
    if (!selectedName) return;
    fetchRealAstRecords({ antibiotic: selectedName, page: 1, page_size: 40 })
      .then((res) => setAstRecords(res.records || []))
      .catch(() => setAstRecords([]));
  }, [selectedName]);

  const list = payload?.antibiotics || [];
  const selected = list.find((d) => d.antibiotic_name === selectedName) || list[0] || null;

  const suggestions = list.slice(0, 8).map((d) => ({
    id: d.antibiotic_name,
    label: d.antibiotic_name,
    meta: d.antibiotic_class,
  }));

  const recordCols = [
    { key: 'record_id', label: 'ID', render: (r) => <span className="font-mono-data text-[11px] text-teal-700">{r.record_id}</span> },
    { key: 'microorganism', label: 'Microorganism', sortable: true, render: (r) => <span className="italic font-medium text-[#0F2942]">{r.microorganism}</span> },
    { key: 'susceptibility_result', label: 'Result', sortable: true },
    { key: 'MIC_value', label: 'MIC', render: (r) => <span className="font-mono-data text-xs">{r.MIC_value ? `${r.measurement_sign || ''}${r.MIC_value} ${r.MIC_unit}` : r.original_MIC_text || '—'}</span> },
    { key: 'country', label: 'Country', sortable: true, render: (r) => r.country || '—' },
    { key: 'interpretation_standard', label: 'Standard', render: (r) => r.interpretation_standard || '—' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live Antibiotic Catalogue"
        title="Antibiotics"
        description="Dynamically built from actual laboratory AST observations. Only organisms genuinely tested against each antibiotic are listed. CARD genomic resistance genes are displayed separately."
      />

      <LiveDataBar
        lastUpdated={payload?.last_updated}
        recordCount={payload?.total_antibiotics}
        sourceLabel="BV-BRC AST + CARD v4.0.2 references"
        categoryLabel="Actual AST + separate genomic ref"
        onRefreshed={() => setReloadKey((k) => k + 1)}
      />

      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          <strong>Research Reference Only:</strong> No treatment recommendations or prescribing
          advice are provided. Do not assume an antibiotic is tested against every organism.
        </p>
      </div>

      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_2px_10px_rgba(15,41,66,0.03)] md:grid-cols-12">
        <div className="md:col-span-7">
          <SearchBar
            value={search}
            onChange={setSearch}
            suggestions={suggestions}
            onSelectSuggestion={(item) => {
              setSelectedName(item.id);
              setSearchParams({ q: item.id });
            }}
            placeholder="Search antibiotic or drug class…"
          />
        </div>
        <div className="md:col-span-5">
          <select
            value={drugClass}
            onChange={(e) => setDrugClass(e.target.value)}
            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm"
          >
            <option value="all">All Antibiotic Classes</option>
            {(payload?.classes || []).map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
          Loading live antibiotic catalogue…
        </div>
      ) : error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">{error}</div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="flex justify-between border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase text-slate-500">
                <span>Catalogue ({list.length})</span>
                <span>n</span>
              </div>
              <ul className="custom-scrollbar max-h-[640px] divide-y divide-slate-100 overflow-y-auto">
                {list.map((d) => {
                  const active = selected?.antibiotic_name === d.antibiotic_name;
                  return (
                    <li key={`${d.antibiotic_name}-${d.antibiotic_class}`}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedName(d.antibiotic_name);
                          setSearchParams({ q: d.antibiotic_name });
                        }}
                        className={`flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors ${
                          active ? 'bg-teal-50/80 ring-1 ring-inset ring-teal-200' : 'hover:bg-slate-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-[#0F2942]">
                            {d.antibiotic_name}
                          </p>
                          <p className="truncate text-xs text-slate-500">{d.antibiotic_class}</p>
                        </div>
                        <span className="font-mono-data text-xs font-semibold text-slate-600">
                          {d.total_records.toLocaleString()}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          <div className="space-y-5 lg:col-span-8">
            {selected && (
              <>
                <section className="rounded-xl border border-slate-200 bg-white p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <StatusBadge label={selected.antibiotic_class} variant="navy" />
                      <h3 className="mt-2 text-2xl font-bold text-[#0F2942]">
                        {selected.antibiotic_name}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        Standards reported: {selected.standards.length ? selected.standards.join(', ') : 'Not reported'} ·{' '}
                        Methods: {selected.methods.length ? selected.methods.join(', ') : 'Not reported'}
                      </p>
                    </div>
                    <div className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-right">
                      <p className="text-[11px] font-semibold uppercase text-slate-500">Actual AST / MIC</p>
                      <p className="font-mono-data text-lg font-bold text-[#0F2942]">
                        {selected.total_records.toLocaleString()} / {selected.mic_records.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="mb-1.5 text-xs font-semibold uppercase text-slate-500">
                      Observed Phenotypic S / I / R (All tested organisms combined)
                    </p>
                    <SusceptibilityBar
                      s={selected.s_pct}
                      i={selected.i_pct}
                      r={selected.r_pct}
                      showLabels
                    />
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Microorganisms Actually Tested Against {selected.antibiotic_name}
                    </h4>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {selected.organisms_tested.map((org) => (
                        <Link
                          key={org}
                          to={`/ast-comparison?organism=${encodeURIComponent(org)}&antibiotic=${encodeURIComponent(selected.antibiotic_name)}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50 px-3 py-1 text-xs font-medium italic text-teal-900 hover:bg-teal-100"
                        >
                          {org}
                          <GitCompareArrows className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  </div>

                  {selected.card_references?.length > 0 && (
                    <div className="mt-5 border-t border-slate-100 pt-4">
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <Dna className="h-4 w-4 text-teal-600" />
                        Related CARD Resistance Genes (Genomic Ref — NOT AST)
                      </h4>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        {selected.card_references.map((c) => (
                          <div key={c.aro_accession} className="rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-xs">
                            <p className="font-mono-data font-semibold text-teal-700">
                              {c.aro_accession} · {c.resistance_gene}
                            </p>
                            <p className="text-[11px] text-slate-600">{c.resistance_mechanism}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </section>

                <section className="space-y-2.5">
                  <h4 className="text-sm font-bold text-[#0F2942]">
                    Sample AST Observations for {selected.antibiotic_name}
                  </h4>
                  <DataTable columns={recordCols} rows={astRecords} rowKey={(r) => r.record_id} pageSize={8} minWidthClass="min-w-[680px]" />
                </section>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
