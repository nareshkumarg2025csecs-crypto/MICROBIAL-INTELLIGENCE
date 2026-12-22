import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, RotateCcw, LayoutGrid, List, Loader2, AlertTriangle } from 'lucide-react';
import { fetchLiveMicroorganisms, REAL_API_BASE_URL } from '../services/realDataApi';
import PageHeader from '../components/PageHeader';
import LiveDataBar from '../components/LiveDataBar';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';
import SusceptibilityBar from '../components/SusceptibilityBar';
import DataTable from '../components/DataTable';

const ALPHABET = ['All', 'E', 'K', 'S'];

export default function Microorganisms() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [letter, setLetter] = useState('all');
  const [gram, setGram] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [payload, setPayload] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchLiveMicroorganisms({ search, letter, gram })
      .then((res) => {
        if (active) {
          setPayload(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(`Live API unavailable at ${REAL_API_BASE_URL} (${err.message})`);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, letter, gram, reloadKey]);

  const organisms = payload?.microorganisms || [];

  const suggestions = organisms.map((org) => ({
    id: org.id,
    label: org.scientific_name,
    meta: org.code,
  }));

  const handleReset = () => {
    setSearch('');
    setLetter('all');
    setGram('all');
    setSearchParams({});
  };

  const tableColumns = [
    {
      key: 'scientific_name',
      label: 'Scientific Name',
      sortable: true,
      render: (org) => (
        <div>
          <Link
            to={`/microorganisms/${org.id}`}
            className="font-semibold italic text-[#0F2942] hover:text-teal-700"
          >
            {org.scientific_name}
          </Link>
          <p className="text-xs text-slate-500">
            {org.code} · {org.date_range}
          </p>
        </div>
      ),
    },
    {
      key: 'gram_stain',
      label: 'Gram Stain',
      render: (org) => <StatusBadge label={org.gram_stain} />,
    },
    {
      key: 'total_records',
      label: 'AST Records',
      sortable: true,
      align: 'right',
      render: (org) => (
        <span className="font-mono-data text-xs font-semibold">
          {org.total_records.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'unique_isolates',
      label: 'Unique Isolates',
      sortable: true,
      align: 'right',
      render: (org) => (
        <span className="font-mono-data text-xs text-slate-700">
          {org.unique_isolates.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'india_records',
      label: 'India Records',
      sortable: true,
      align: 'right',
      render: (org) => (
        <span className="font-mono-data text-xs font-semibold text-teal-700">
          {org.india_records.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'country_count',
      label: 'Countries',
      sortable: true,
      align: 'right',
      render: (org) => <span className="font-mono-data text-xs">{org.country_count}</span>,
    },
    {
      key: 'action',
      label: 'Profile',
      align: 'right',
      render: (org) => (
        <Link
          to={`/microorganisms/${org.id}`}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F2942] hover:border-teal-400 hover:text-teal-700"
        >
          View Profile
          <ArrowRight className="h-3 w-3" />
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Live Pathogen Directory"
        title="Microorganisms"
        description="Real laboratory-confirmed AST microorganism records retrieved from the central BV-BRC data layer. Counts reflect only verified imported records — no invented isolate numbers."
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                viewMode === 'grid' ? 'bg-[#0F2942] text-white' : 'text-slate-600'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold ${
                viewMode === 'table' ? 'bg-[#0F2942] text-white' : 'text-slate-600'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
          </div>
        }
      />

      <LiveDataBar
        lastUpdated={payload?.last_updated}
        recordCount={payload?.total_ast_records}
        sourceLabel="BV-BRC (Laboratory Method)"
        categoryLabel="Actual laboratory AST phenotype"
        onRefreshed={() => setReloadKey((k) => k + 1)}
      />

      {/* Search & Filters */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,41,66,0.03)]">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-6">
            <SearchBar
              value={search}
              onChange={setSearch}
              suggestions={suggestions}
              onSelectSuggestion={(item) => navigate(`/microorganisms/${item.id}`)}
              placeholder="Search scientific name (e.g. Escherichia coli)…"
              ariaLabel="Search microorganisms"
            />
          </div>
          <div className="md:col-span-4">
            <select
              value={gram}
              onChange={(e) => setGram(e.target.value)}
              aria-label="Filter by Gram stain"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All Gram Stains</option>
              <option value="Gram-negative">Gram-negative</option>
              <option value="Gram-positive">Gram-positive</option>
            </select>
          </div>
          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Alphabetical:
            </span>
            {ALPHABET.map((ch) => {
              const value = ch === 'All' ? 'all' : ch;
              const active = letter === value;
              return (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setLetter(value)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold ${
                    active
                      ? 'bg-[#0F2942] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-400'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-slate-500">
            Showing <strong className="text-[#0F2942]">{organisms.length}</strong> organism
            {organisms.length === 1 ? '' : 's'} ·{' '}
            <strong className="font-mono-data text-[#0F2942]">
              {(payload?.total_ast_records || 0).toLocaleString()}
            </strong>{' '}
            real AST records
          </span>
        </div>
      </div>

      {loading ? (
        <div className="flex h-48 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
          Loading live microorganism records…
        </div>
      ) : error ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <span>{error}</span>
        </div>
      ) : organisms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-slate-500">
          No microorganisms match your filters.
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {organisms.map((org) => (
            <article
              key={org.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,41,66,0.03)] transition-all hover:border-teal-400 hover:shadow-[0_6px_18px_rgba(15,41,66,0.07)]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="rounded bg-[#0F2942] px-2 py-0.5 font-mono-data text-[11px] font-semibold text-teal-300">
                  {org.code}
                </span>
                <div className="flex flex-wrap justify-end gap-1.5">
                  <StatusBadge label={org.gram_stain} />
                  <StatusBadge label={org.category} variant="neutral" />
                </div>
              </div>

              <h3 className="mt-3 text-lg font-bold italic text-[#0F2942]">
                {org.scientific_name}
              </h3>
              <p className="text-xs text-slate-500">
                Collection range: <span className="font-mono-data">{org.date_range}</span> ·{' '}
                {org.country_count} countries
              </p>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                {org.description}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2 rounded-lg border border-slate-100 bg-slate-50 p-2.5 text-center text-xs">
                <div>
                  <p className="font-mono-data font-bold text-[#0F2942]">
                    {org.total_records.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-500">AST Rows</p>
                </div>
                <div>
                  <p className="font-mono-data font-bold text-teal-700">
                    {org.india_records.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-500">India</p>
                </div>
                <div>
                  <p className="font-mono-data font-bold text-slate-700">
                    {org.mic_records.toLocaleString()}
                  </p>
                  <p className="text-[10px] text-slate-500">With MIC</p>
                </div>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Actual Lab S / I / R</span>
                  <span>{org.unique_isolates.toLocaleString()} isolates</span>
                </div>
                <SusceptibilityBar
                  s={org.susceptible_pct}
                  i={org.intermediate_pct}
                  r={org.resistant_pct}
                  showLabels
                />
                {org.not_available > 0 && (
                  <p className="mt-1 text-[10px] text-slate-400">
                    Excludes {org.not_available} &quot;Not available&quot; records from % calculation
                  </p>
                )}

                <Link
                  to={`/microorganisms/${org.id}`}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white hover:bg-[#163A5C]"
                >
                  <span>Inspect AST Profile</span>
                  <ArrowRight className="h-3.5 w-3.5 text-teal-300" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <DataTable columns={tableColumns} rows={organisms} initialSortKey="total_records" initialSortDir="desc" pageSize={10} />
      )}
    </div>
  );
}
