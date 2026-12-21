import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Dna,
  ExternalLink,
  RotateCcw,
  ShieldAlert,
  BookOpen,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { getAntibiotics } from '../services/api';
import {
  DEMO_ANTIBIOTICS,
  DEMO_ORGANISMS,
  DEMO_AST_RECORDS,
  ANTIBIOTIC_CLASSES,
  AWARE_CLASSIFICATIONS,
} from '../data/demoData';
import PageHeader from '../components/PageHeader';
import DemoDataBanner from '../components/DemoDataBanner';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';
import DataTable from '../components/DataTable';
import SusceptibilityBar from '../components/SusceptibilityBar';

export default function Antibiotics() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [drugClass, setDrugClass] = useState('all');
  const [classification, setClassification] = useState('all');
  const [antibiotics, setAntibiotics] = useState([]);
  const [selectedCode, setSelectedCode] = useState(searchParams.get('code') || 'MEM');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAntibiotics({ search, drugClass, classification })
      .then((res) => {
        if (!active) return;
        setAntibiotics(res);
        setError(null);
        if (res.length > 0 && !res.some((d) => d.code === selectedCode)) {
          setSelectedCode(res[0].code);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load antibiotics.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, drugClass, classification]);

  useEffect(() => {
    const paramCode = searchParams.get('code');
    if (paramCode) setSelectedCode(paramCode.toUpperCase());
  }, [searchParams]);

  const selected = antibiotics.find((d) => d.code === selectedCode) || antibiotics[0] || null;

  const suggestions = DEMO_ANTIBIOTICS.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return false;
    return (
      d.name.toLowerCase().includes(q) ||
      d.code.toLowerCase().includes(q) ||
      d.resistanceGenes.some((g) => g.gene.toLowerCase().includes(q))
    );
  }).map((d) => ({ id: d.code, label: `${d.name} (${d.code})`, meta: d.drugClass }));

  const associatedAst = selected
    ? DEMO_AST_RECORDS.filter((r) => r.antibioticCode === selected.code)
    : [];

  const astColumns = [
    {
      key: 'organismId',
      label: 'Microorganism',
      sortable: true,
      render: (row) => {
        const org = DEMO_ORGANISMS.find((o) => o.id === row.organismId);
        return (
          <Link
            to={`/microorganisms/${row.organismId}`}
            className="font-semibold italic text-[#0F2942] hover:text-teal-700"
          >
            {org?.scientificName || row.organismId}
          </Link>
        );
      },
    },
    { key: 'specimen', label: 'Specimen', sortable: true },
    {
      key: 'n',
      label: 'n',
      sortable: true,
      align: 'right',
      render: (row) => <span className="font-mono-data text-xs font-semibold">{row.n}</span>,
    },
    {
      key: 's',
      label: 'S / I / R (Demo)',
      sortable: true,
      render: (row) => (
        <div className="w-44">
          <SusceptibilityBar s={row.s} i={row.i} r={row.r} showLabels />
        </div>
      ),
    },
  ];

  const handleReset = () => {
    setSearch('');
    setDrugClass('all');
    setClassification('all');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Antimicrobial Reference"
        title="Antibiotic Information"
        description="Reference directory detailing drug classes, classifications, associated microorganisms, resistance mechanisms, CARD gene links, and linked demonstration AST records."
      />

      <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p className="leading-relaxed">
          <strong className="font-semibold">Research Reference Only:</strong> This page does not
          provide medical advice, treatment recommendations, or antibiotic prescribing guidance.
        </p>
      </div>

      <DemoDataBanner compact />

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,41,66,0.03)]">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <SearchBar
              value={search}
              onChange={setSearch}
              suggestions={suggestions}
              onSelectSuggestion={(item) => {
                setSelectedCode(item.id);
                setSearchParams({ code: item.id });
                setSearch('');
              }}
              placeholder="Search antibiotic, code, or resistance gene (e.g. blaNDM)…"
              ariaLabel="Search antibiotics"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={drugClass}
              onChange={(e) => setDrugClass(e.target.value)}
              aria-label="Filter by antibiotic class"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All Antibiotic Classes</option>
              {ANTIBIOTIC_CLASSES.map((cls) => (
                <option key={cls} value={cls}>
                  {cls}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-3 flex gap-2">
            <select
              value={classification}
              onChange={(e) => setClassification(e.target.value)}
              aria-label="Filter by drug classification"
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All AWaRe Classes</option>
              {AWARE_CLASSIFICATIONS.map((c) => (
                <option key={c} value={c}>
                  WHO {c}
                </option>
              ))}
            </select>
            {(search || drugClass !== 'all' || classification !== 'all') && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-slate-600 hover:bg-slate-50"
                aria-label="Reset filters"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
          Loading antibiotics…
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* List */}
          <div className="lg:col-span-4">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,41,66,0.03)]">
              <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <span>Antibiotics ({antibiotics.length})</span>
                <span>Class</span>
              </div>
              {antibiotics.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-slate-500">
                  No matching antibiotics found.
                </p>
              ) : (
                <ul className="custom-scrollbar max-h-[640px] divide-y divide-slate-100 overflow-y-auto">
                  {antibiotics.map((drug) => {
                    const active = selected?.code === drug.code;
                    return (
                      <li key={drug.code}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCode(drug.code);
                            setSearchParams({ code: drug.code });
                          }}
                          className={`flex w-full items-start justify-between gap-2 px-4 py-3.5 text-left transition-colors ${
                            active
                              ? 'bg-teal-50/80 ring-1 ring-inset ring-teal-200'
                              : 'hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#0F2942]">
                              {drug.name}
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500">
                              <span className="font-mono-data">{drug.code}</span> · {drug.drugClass}
                            </p>
                          </div>
                          <StatusBadge label={drug.awareClassification} />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>

          {/* Detail */}
          <div className="space-y-5 lg:col-span-8">
            {selected ? (
              <>
                <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.04)]">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded bg-[#0F2942] px-2.5 py-0.5 font-mono-data text-xs font-semibold text-teal-300">
                          {selected.code}
                        </span>
                        <StatusBadge
                          label={`WHO ${selected.awareClassification}`}
                          variant={selected.awareClassification}
                        />
                        <StatusBadge label={selected.route} variant="neutral" />
                      </div>
                      <h3 className="mt-3 text-2xl font-bold text-[#0F2942]">{selected.name}</h3>
                      <p className="text-sm font-medium text-teal-700">{selected.drugClass}</p>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-3 text-right">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Demo AST Records
                      </p>
                      <p className="font-mono-data text-2xl font-bold text-[#0F2942]">
                        {selected.demoAstRecords.toLocaleString()}
                      </p>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-5 md:grid-cols-2">
                    <div>
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <ShieldAlert className="h-4 w-4 text-rose-600" />
                        Resistance Mechanisms
                      </h4>
                      <ul className="mt-2.5 space-y-1.5 text-sm text-slate-700">
                        {selected.resistanceMechanisms.map((mech) => (
                          <li key={mech} className="flex items-start gap-2">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" />
                            <span>{mech}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                        <Dna className="h-4 w-4 text-teal-600" />
                        Resistance Gene References (CARD)
                      </h4>
                      <div className="mt-2.5 flex flex-wrap gap-2">
                        {selected.resistanceGenes.map((g) => (
                          <a
                            key={g.gene}
                            href={g.cardRef}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 font-mono-data text-xs font-semibold text-teal-900 hover:bg-teal-100"
                          >
                            <span>{g.gene}</span>
                            <ExternalLink className="h-3 w-3 text-teal-700" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Associated Microorganisms
                    </h4>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {selected.associatedOrganisms.map((name) => {
                        const match = DEMO_ORGANISMS.find((o) => o.scientificName === name);
                        return match ? (
                          <Link
                            key={name}
                            to={`/microorganisms/${match.id}`}
                            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium italic text-[#0F2942] hover:border-teal-400 hover:bg-teal-50"
                          >
                            {name}
                          </Link>
                        ) : (
                          <span
                            key={name}
                            className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs italic text-slate-600"
                          >
                            {name}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <BookOpen className="h-3.5 w-3.5 text-teal-600" />
                      Reference Links
                    </h4>
                    <ul className="mt-2 space-y-1.5 text-xs">
                      {selected.references.map((ref) => (
                        <li key={ref.label}>
                          <a
                            href={ref.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-[#0F2942] hover:underline"
                          >
                            <span>{ref.label}</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>

                <section className="space-y-2.5">
                  <h4 className="text-sm font-bold text-[#0F2942]">
                    Associated AST Records (Demonstration Preview)
                  </h4>
                  <DataTable
                    columns={astColumns}
                    rows={associatedAst}
                    pageSize={5}
                    minWidthClass="min-w-[540px]"
                    emptyMessage="No synthetic AST records linked to this antibiotic yet."
                  />
                </section>
              </>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
                Select an antibiotic to view reference details.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
