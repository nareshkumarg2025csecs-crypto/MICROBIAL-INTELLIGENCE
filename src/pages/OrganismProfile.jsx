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
  Building2,
  BookOpen,
  ShieldAlert,
  Layers,
} from 'lucide-react';
import { getMicroorganismById } from '../services/api';
import { DEMO_LABORATORIES, DEMO_ANTIBIOTICS } from '../data/demoData';
import DemoDataBanner from '../components/DemoDataBanner';
import StatusBadge from '../components/StatusBadge';
import ChartCard from '../components/ChartCard';
import DataTable from '../components/DataTable';
import SusceptibilityBar from '../components/SusceptibilityBar';

export default function OrganismProfile() {
  const { id } = useParams();
  const [payload, setPayload] = useState(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getMicroorganismById(id)
      .then((res) => {
        if (active) {
          setPayload(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) setError(err.message || 'Unable to load microorganism profile.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-72 items-center justify-center gap-2 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
        Loading microorganism profile…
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

  if (!payload) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-xl font-bold text-[#0F2942]">Microorganism Not Found</h2>
        <p className="mt-2 text-sm text-slate-600">
          No profile matches <code className="font-mono-data">{id}</code>.
        </p>
        <Link
          to="/microorganisms"
          className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163A5C]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Microorganisms
        </Link>
      </div>
    );
  }

  const { organism, astRecords } = payload;

  const chartData = astRecords.map((rec) => ({
    name: rec.antibioticCode,
    fullName: rec.antibioticName,
    Susceptible: rec.s,
    Intermediate: rec.i,
    Resistant: rec.r,
  }));

  const astColumns = [
    {
      key: 'antibioticName',
      label: 'Antibiotic',
      sortable: true,
      render: (row) => (
        <Link
          to={`/antibiotics?code=${row.antibioticCode}`}
          className="inline-flex items-center gap-1 font-semibold text-[#0F2942] hover:text-teal-700"
        >
          <span>{row.antibioticName}</span>
          <ExternalLink className="h-3 w-3 text-slate-400" />
        </Link>
      ),
    },
    { key: 'specimen', label: 'Specimen', sortable: true },
    { key: 'method', label: 'Method' },
    {
      key: 'n',
      label: 'Sample n',
      sortable: true,
      align: 'right',
      render: (row) => <span className="font-mono-data text-xs font-semibold">{row.n}</span>,
    },
    {
      key: 's',
      label: 'S / I / R Distribution',
      sortable: true,
      render: (row) => (
        <div className="w-48">
          <SusceptibilityBar s={row.s} i={row.i} r={row.r} showLabels />
        </div>
      ),
    },
    {
      key: 'compare',
      label: 'Action',
      align: 'right',
      render: (row) => (
        <Link
          to={`/ast-comparison?organism=${organism.id}&antibiotic=${row.antibioticCode}`}
          className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-[#0F2942] hover:border-teal-400 hover:text-teal-700"
        >
          Compare
          <GitCompareArrows className="h-3 w-3" />
        </Link>
      ),
    },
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
          to={`/ast-comparison?organism=${organism.id}&antibiotic=${organism.associatedAntibiotics[0] || ''}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163A5C]"
        >
          <GitCompareArrows className="h-4 w-4 text-teal-300" />
          Compare Laboratories
        </Link>
      </div>

      {/* Header */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_1px_3px_rgba(15,41,66,0.04)]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-[#0F2942] px-2 py-0.5 font-mono-data text-xs font-semibold text-teal-300">
            {organism.code}
          </span>
          <StatusBadge label={organism.gramStain} />
          <StatusBadge label={organism.category} variant="neutral" />
          <StatusBadge label={organism.priorityLabel} variant="navy" />
        </div>

        <h2 className="mt-3 text-3xl font-bold italic tracking-tight text-[#0F2942]">
          {organism.scientificName}
        </h2>
        {organism.commonName && (
          <p className="mt-1 text-sm text-slate-500">
            Common / abbreviated name:{' '}
            <span className="font-medium italic text-slate-700">{organism.commonName}</span>
          </p>
        )}
        <p className="mt-4 max-w-4xl text-sm leading-relaxed text-slate-600">
          {organism.description}
        </p>
      </section>

      <DemoDataBanner compact />

      {/* Taxonomy + AMR + Associated Antibiotics */}
      <div className="grid gap-5 lg:grid-cols-3">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-[#0F2942]">
            <Layers className="h-4 w-4 text-teal-600" />
            <h3 className="text-sm font-bold">Taxonomic Classification</h3>
          </div>
          <dl className="mt-4 space-y-2 text-xs">
            {Object.entries(organism.taxonomy).map(([rank, value]) => (
              <div
                key={rank}
                className="flex items-center justify-between gap-2 border-b border-slate-100 pb-1.5 last:border-b-0"
              >
                <dt className="capitalize text-slate-500">{rank}</dt>
                <dd
                  className={`font-semibold text-[#0F2942] ${
                    rank === 'genus' || rank === 'species' ? 'italic' : ''
                  }`}
                >
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-[#0F2942]">
            <ShieldAlert className="h-4 w-4 text-rose-600" />
            <h3 className="text-sm font-bold">Related AMR Information</h3>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">{organism.amrSummary}</p>
          <div className="mt-4 rounded-lg bg-[#F8FAFC] p-3 text-xs text-slate-600">
            <p className="font-semibold text-[#0F2942]">Overall Demo Distribution</p>
            <div className="mt-2">
              <SusceptibilityBar
                s={organism.demoSusceptiblePct}
                i={organism.demoIntermediatePct}
                r={organism.demoResistantPct}
                showLabels
              />
            </div>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-2 text-[#0F2942]">
            <Building2 className="h-4 w-4 text-teal-600" />
            <h3 className="text-sm font-bold">Laboratory Data Availability</h3>
          </div>
          <ul className="mt-4 space-y-2.5">
            {organism.labAvailability.map((item) => {
              const lab = DEMO_LABORATORIES.find((l) => l.id === item.labId);
              return (
                <li
                  key={item.labId}
                  className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#0F2942]">{lab?.name || item.labId}</p>
                    <p className="font-mono-data text-[11px] text-slate-500">
                      {item.records} demo records
                    </p>
                  </div>
                  <StatusBadge label={item.status} />
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Associated Antibiotics */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-sm font-bold text-[#0F2942]">Associated Antibiotics</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {organism.associatedAntibiotics.map((code) => {
            const drug = DEMO_ANTIBIOTICS.find((d) => d.code === code);
            return (
              <Link
                key={code}
                to={`/antibiotics?code=${code}`}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-[#0F2942] transition-colors hover:border-teal-400 hover:bg-teal-50 hover:text-teal-900"
              >
                <span className="font-mono-data text-teal-700">{code}</span>
                <span>{drug ? drug.name : code}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Susceptibility Chart */}
      <ChartCard
        title="Susceptibility Distribution (Demo)"
        subtitle="Stacked S / I / R percentages across available synthetic AST records"
        badge="Demo Data"
        empty={chartData.length === 0}
      >
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 16, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fill: '#475569', fontSize: 12 }} />
              <YAxis unit="%" domain={[0, 100]} tick={{ fill: '#475569', fontSize: 12 }} />
              <Tooltip
                formatter={(val, name) => [`${val}%`, name]}
                labelFormatter={(label, items) =>
                  items?.[0]?.payload?.fullName
                    ? `${items[0].payload.fullName} (${label})`
                    : label
                }
                contentStyle={{ borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '12px' }}
              />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="Susceptible" stackId="sir" fill="#0D9488" />
              <Bar dataKey="Intermediate" stackId="sir" fill="#FBBF24" />
              <Bar dataKey="Resistant" stackId="sir" fill="#E11D48" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>

      {/* Available AST Records Table */}
      <section className="space-y-3">
        <div>
          <h3 className="text-base font-bold text-[#0F2942]">Available AST Records</h3>
          <p className="text-xs text-slate-500">Sortable table of synthetic placeholder records</p>
        </div>
        <DataTable columns={astColumns} rows={astRecords} initialSortKey="antibioticName" pageSize={6} />
      </section>

      {/* References */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center gap-2 text-[#0F2942]">
          <BookOpen className="h-4 w-4 text-teal-600" />
          <h3 className="text-sm font-bold">References &amp; Source Details</h3>
        </div>
        <ul className="mt-3 space-y-2 text-sm">
          {organism.references.map((ref) => (
            <li key={ref.label}>
              <a
                href={ref.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-medium text-teal-700 hover:text-[#0F2942] hover:underline"
              >
                <span>{ref.label}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
