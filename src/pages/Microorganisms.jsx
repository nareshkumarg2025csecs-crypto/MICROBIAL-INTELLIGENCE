import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, RotateCcw, LayoutGrid, List, Loader2 } from 'lucide-react';
import { getMicroorganisms } from '../services/api';
import { DEMO_ORGANISMS, ORGANISM_CATEGORIES } from '../data/demoData';
import PageHeader from '../components/PageHeader';
import DemoDataBanner from '../components/DemoDataBanner';
import SearchBar from '../components/SearchBar';
import StatusBadge from '../components/StatusBadge';
import SusceptibilityBar from '../components/SusceptibilityBar';
import DataTable from '../components/DataTable';

const ALPHABET = ['All', 'E', 'K', 'P', 'S'];

export default function Microorganisms() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [search, setSearch] = useState(searchParams.get('q') || '');
  const [letter, setLetter] = useState('all');
  const [category, setCategory] = useState('all');
  const [gram, setGram] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [viewMode, setViewMode] = useState('grid');
  const [organisms, setOrganisms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const paramQ = searchParams.get('q');
    if (paramQ !== null && paramQ !== search) {
      setSearch(paramQ);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getMicroorganisms({ search, letter, category, gram })
      .then((res) => {
        if (active) {
          setOrganisms(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load microorganisms.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, letter, category, gram]);

  const suggestions = DEMO_ORGANISMS.filter((org) => {
    const q = search.trim().toLowerCase();
    if (!q) return false;
    return (
      org.scientificName.toLowerCase().includes(q) ||
      org.commonName.toLowerCase().includes(q) ||
      org.code.toLowerCase().includes(q)
    );
  }).map((org) => ({
    id: org.id,
    label: org.scientificName,
    meta: org.code,
  }));

  const sortedOrganisms = [...organisms].sort((a, b) => {
    if (sortBy === 'records') return b.demoAstCount - a.demoAstCount;
    if (sortBy === 'resistance') return b.demoResistantPct - a.demoResistantPct;
    return a.scientificName.localeCompare(b.scientificName);
  });

  const handleReset = () => {
    setSearch('');
    setLetter('all');
    setCategory('all');
    setGram('all');
    setSortBy('name');
    setSearchParams({});
  };

  const tableColumns = [
    {
      key: 'scientificName',
      label: 'Scientific Name',
      sortable: true,
      render: (org) => (
        <div>
          <Link
            to={`/microorganisms/${org.id}`}
            className="font-semibold italic text-[#0F2942] hover:text-teal-700"
          >
            {org.scientificName}
          </Link>
          <p className="text-xs text-slate-500">
            {org.code} · {org.taxonomy.family}
          </p>
        </div>
      ),
    },
    { key: 'category', label: 'Category', sortable: true },
    {
      key: 'gramStain',
      label: 'Gram Stain',
      render: (org) => <StatusBadge label={org.gramStain} />,
    },
    {
      key: 'demoAstCount',
      label: 'Demo AST',
      sortable: true,
      align: 'right',
      render: (org) => (
        <span className="font-mono-data text-xs font-semibold">
          {org.demoAstCount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 'demoSusceptiblePct',
      label: 'Susceptible %',
      sortable: true,
      align: 'right',
      render: (org) => (
        <span className="font-mono-data text-xs font-semibold text-teal-700">
          {org.demoSusceptiblePct}%
        </span>
      ),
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

  const hasFilters =
    search.trim() !== '' || letter !== 'all' || category !== 'all' || gram !== 'all';

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Microorganism Search"
        title="Microorganisms Directory"
        description="Search by scientific name with live suggestions, filter alphabetically or by organism category, and open individual reference profiles."
        actions={
          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#0F2942] text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                viewMode === 'table'
                  ? 'bg-[#0F2942] text-white'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Table
            </button>
          </div>
        }
      />

      <DemoDataBanner compact />

      {/* Search & Filters */}
      <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,41,66,0.03)]">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <SearchBar
              value={search}
              onChange={setSearch}
              suggestions={suggestions}
              onSelectSuggestion={(item) => navigate(`/microorganisms/${item.id}`)}
              placeholder="Search scientific name (e.g. Escherichia coli)…"
              ariaLabel="Search microorganisms"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by organism category"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All Categories</option>
              {ORGANISM_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={gram}
              onChange={(e) => setGram(e.target.value)}
              aria-label="Filter by Gram stain"
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All Gram</option>
              <option value="Gram-negative">Gram-negative</option>
              <option value="Gram-positive">Gram-positive</option>
            </select>
          </div>
          <div className="md:col-span-2 flex gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort microorganisms"
              className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2.5 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="name">Sort: A–Z</option>
              <option value="records">Most AST</option>
              <option value="resistance">Highest R%</option>
            </select>
            {hasFilters && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-2.5 text-slate-600 hover:bg-slate-50 hover:text-[#0F2942]"
                title="Reset filters"
                aria-label="Reset filters"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Alphabetical Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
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
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#0F2942] text-white'
                      : 'border border-slate-200 bg-white text-slate-600 hover:border-teal-400 hover:text-[#0F2942]'
                  }`}
                >
                  {ch}
                </button>
              );
            })}
          </div>
          <span className="text-xs text-slate-500">
            Showing <strong className="text-[#0F2942]">{sortedOrganisms.length}</strong>{' '}
            microorganism{sortedOrganisms.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {/* Results */}
      {loading ? (
        <div className="flex h-48 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
          Searching microorganisms…
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : sortedOrganisms.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
          <p className="text-base font-semibold text-[#0F2942]">No microorganisms matched</p>
          <p className="mt-1 text-sm text-slate-500">
            Try clearing your alphabetical or category filter.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163A5C]"
          >
            <RotateCcw className="h-4 w-4" />
            Reset Filters
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {sortedOrganisms.map((org) => (
            <article
              key={org.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,41,66,0.03)] transition-all hover:border-teal-400 hover:shadow-[0_6px_18px_rgba(15,41,66,0.07)]"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="rounded bg-[#F2F6FA] px-2 py-0.5 font-mono-data text-[11px] font-semibold text-[#0F2942]">
                  {org.code}
                </span>
                <div className="flex flex-wrap justify-end gap-1.5">
                  <StatusBadge label={org.gramStain} />
                  <StatusBadge label={org.category} variant="neutral" />
                </div>
              </div>

              <h3 className="mt-3 text-lg font-bold italic text-[#0F2942]">
                {org.scientificName}
              </h3>
              <p className="text-xs text-slate-500">
                Family {org.taxonomy.family} · {org.morphology}
              </p>

              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                {org.description}
              </p>

              <div className="mt-4 border-t border-slate-100 pt-3.5">
                <div className="mb-1.5 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Demo S / I / R</span>
                  <span className="font-mono-data font-semibold text-[#0F2942]">
                    {org.demoAstCount.toLocaleString()} AST records
                  </span>
                </div>
                <SusceptibilityBar
                  s={org.demoSusceptiblePct}
                  i={org.demoIntermediatePct}
                  r={org.demoResistantPct}
                  showLabels
                />

                <Link
                  to={`/microorganisms/${org.id}`}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#163A5C]"
                >
                  <span>View Profile</span>
                  <ArrowRight className="h-3.5 w-3.5 text-teal-300" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <DataTable columns={tableColumns} rows={sortedOrganisms} initialSortKey="scientificName" pageSize={10} />
      )}
    </div>
  );
}
