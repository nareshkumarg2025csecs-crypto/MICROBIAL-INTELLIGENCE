import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
import { ArrowUpRight, Info } from 'lucide-react';
import { getAstComparison } from '../services/api';
import {
  DEMO_ORGANISMS,
  DEMO_ANTIBIOTICS,
  DEMO_LABORATORIES,
  SPECIMEN_OPTIONS,
} from '../data/demoData';
import PageHeader from '../components/PageHeader';
import DemoDataBanner from '../components/DemoDataBanner';
import ChartCard from '../components/ChartCard';
import DataTable from '../components/DataTable';
import SusceptibilityBar from '../components/SusceptibilityBar';

export default function ASTComparison() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialOrg =
    DEMO_ORGANISMS.find((o) => o.id === searchParams.get('organism'))?.id || DEMO_ORGANISMS[0].id;
  const initialOrgObj = DEMO_ORGANISMS.find((o) => o.id === initialOrg);
  const initialDrugParam = searchParams.get('antibiotic');
  const initialDrug =
    initialOrgObj.associatedAntibiotics.includes(initialDrugParam)
      ? initialDrugParam
      : initialOrgObj.associatedAntibiotics[0];

  const [organismId, setOrganismId] = useState(initialOrg);
  const [antibioticCode, setAntibioticCode] = useState(initialDrug);
  const [specimen, setSpecimen] = useState('all');
  const [selectedLabs, setSelectedLabs] = useState(DEMO_LABORATORIES.map((l) => l.id));
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const activeOrganism = DEMO_ORGANISMS.find((o) => o.id === organismId) || DEMO_ORGANISMS[0];

  const handleOrganismChange = (nextId) => {
    const nextOrg = DEMO_ORGANISMS.find((o) => o.id === nextId) || DEMO_ORGANISMS[0];
    const nextDrug = nextOrg.associatedAntibiotics.includes(antibioticCode)
      ? antibioticCode
      : nextOrg.associatedAntibiotics[0];
    setOrganismId(nextId);
    setAntibioticCode(nextDrug);
    setSearchParams({ organism: nextId, antibiotic: nextDrug });
  };

  const handleDrugChange = (code) => {
    setAntibioticCode(code);
    setSearchParams({ organism: organismId, antibiotic: code });
  };

  const toggleLab = (labId) => {
    setSelectedLabs((prev) =>
      prev.includes(labId)
        ? prev.length > 1
          ? prev.filter((id) => id !== labId)
          : prev
        : [...prev, labId]
    );
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    getAstComparison({ organismId, antibioticCode, labIds: selectedLabs, specimen })
      .then((res) => {
        if (active) {
          setResult(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load AST comparison preview.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [organismId, antibioticCode, selectedLabs, specimen]);

  const columns = [
    {
      key: 'labName',
      label: 'Laboratory',
      sortable: true,
      render: (row) => (
        <div>
          <p className="font-semibold text-[#0F2942]">{row.labName}</p>
          <p className="text-xs text-slate-500">
            {row.labCode} · Region: {row.region}
          </p>
        </div>
      ),
    },
    { key: 'method', label: 'Method' },
    {
      key: 'standard',
      label: 'Standard',
      render: (row) => <span className="font-mono-data text-xs">{row.standard}</span>,
    },
    {
      key: 'sampleCount',
      label: 'Sample Count (n)',
      sortable: true,
      align: 'right',
      render: (row) => (
        <span className="font-mono-data text-xs font-semibold text-slate-800">
          {row.sampleCount.toLocaleString()}
        </span>
      ),
    },
    {
      key: 's',
      label: 'S / I / R Distribution',
      sortable: true,
      render: (row) => (
        <div className="w-52">
          <SusceptibilityBar s={row.s} i={row.i} r={row.r} showLabels />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Laboratory Comparison Interface"
        title="AST Comparison"
        description="Select a microorganism, antibiotic, specimen filter, and contributing laboratories to display S/I/R distributions, sample counts, and comparison charts."
        actions={
          <Link
            to={`/microorganisms/${activeOrganism.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-[#0F2942] hover:bg-slate-50"
          >
            Organism Profile
            <ArrowUpRight className="h-4 w-4 text-teal-700" />
          </Link>
        }
      />

      {/* Member 3 Integration Boundary Notice */}
      <div className="flex items-start gap-2.5 rounded-lg border border-[#0F2942]/15 bg-[#F2F6FA] px-4 py-3 text-xs text-[#0F2942]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#0F2942]" />
        <p className="leading-relaxed">
          <strong>Integration Ready (Member 3):</strong> This interface renders UI selectors,
          charts, and tables using placeholder preview values. Final statistical AST comparison
          calculations and significance metrics will be supplied by Member 3 via{' '}
          <code className="font-mono-data">GET /api/v1/analytics/ast-comparison</code>.
        </p>
      </div>

      <DemoDataBanner compact />

      {/* Selection Controls */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,41,66,0.03)]">
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label
              htmlFor="ast-org"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Microorganism
            </label>
            <select
              id="ast-org"
              value={organismId}
              onChange={(e) => handleOrganismChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              {DEMO_ORGANISMS.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.scientificName} ({org.code})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="ast-drug"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Antibiotic
            </label>
            <select
              id="ast-drug"
              value={antibioticCode}
              onChange={(e) => handleDrugChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              {activeOrganism.associatedAntibiotics.map((code) => {
                const drug = DEMO_ANTIBIOTICS.find((d) => d.code === code);
                return (
                  <option key={code} value={code}>
                    {drug ? `${drug.name} (${code})` : code}
                  </option>
                );
              })}
            </select>
          </div>

          <div>
            <label
              htmlFor="ast-specimen"
              className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
            >
              Specimen Filter
            </label>
            <select
              id="ast-specimen"
              value={specimen}
              onChange={(e) => setSpecimen(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-900 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
            >
              <option value="all">All Specimens</option>
              {SPECIMEN_OPTIONS.map((sp) => (
                <option key={sp} value={sp}>
                  {sp}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 border-t border-slate-100 pt-4">
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Select Laboratories ({selectedLabs.length} active)
          </p>
          <div className="flex flex-wrap gap-2">
            {DEMO_LABORATORIES.map((lab) => {
              const active = selectedLabs.includes(lab.id);
              return (
                <button
                  key={lab.id}
                  type="button"
                  onClick={() => toggleLab(lab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'border-teal-500 bg-teal-50 text-teal-900'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${active ? 'bg-teal-600' : 'bg-slate-300'}`}
                  />
                  <span>{lab.code}</span>
                  <span className="font-medium">{lab.name.replace(' (Demo)', '')}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Chart */}
      <ChartCard
        title={
          result
            ? `S / I / R Distribution: ${result.organism.commonName} vs. ${result.antibioticName}`
            : 'S / I / R Distribution'
        }
        subtitle={`Specimen: ${specimen === 'all' ? 'All Specimens' : specimen} · Placeholder preview values`}
        badge="Member 3 Ready"
        loading={loading}
        error={error}
        empty={!result || result.rows.length === 0}
      >
        {result && (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={result.rows} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                <XAxis dataKey="labCode" tick={{ fill: '#334155', fontSize: 12 }} />
                <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 12 }} />
                <Tooltip
                  formatter={(v, name) => [`${v}%`, name]}
                  labelFormatter={(code) =>
                    result.rows.find((r) => r.labCode === code)?.labName || code
                  }
                  contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="s" name="Susceptible (%)" fill="#0D9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="i" name="Intermediate (%)" fill="#FBBF24" radius={[4, 4, 0, 0]} />
                <Bar dataKey="r" name="Resistant (%)" fill="#E11D48" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </ChartCard>

      {/* Comparison Table */}
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-[#0F2942]">Laboratory-Wise Comparison Table</h3>
          <p className="text-xs text-slate-500">
            Sortable preview showing sample counts, test methods, standards, and S/I/R bars
          </p>
        </div>
        <DataTable
          columns={columns}
          rows={result?.rows || []}
          rowKey={(r) => r.labId}
          initialSortKey="labCode"
          pageSize={10}
        />
      </section>
    </div>
  );
}
