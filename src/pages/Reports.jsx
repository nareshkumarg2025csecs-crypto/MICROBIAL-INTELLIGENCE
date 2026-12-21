import React, { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FileText, Download, FileDown, Check, Loader2 } from 'lucide-react';
import { getReports } from '../services/api';
import { DEMO_AST_RECORDS, DEMO_ORGANISMS, DEMO_LABORATORIES } from '../data/demoData';
import PageHeader from '../components/PageHeader';
import DemoDataBanner from '../components/DemoDataBanner';
import StatusBadge from '../components/StatusBadge';

function getFilteredAstRows(organismFilter, labFilter) {
  return DEMO_AST_RECORDS.filter((rec) => {
    const matchOrg = organismFilter === 'all' || rec.organismId === organismFilter;
    const matchLab = labFilter === 'all' || rec.labId === labFilter;
    return matchOrg && matchLab;
  });
}

function exportCsvReport({ reportTitle, organismFilter, labFilter }) {
  const rows = getFilteredAstRows(organismFilter, labFilter);
  const orgLabel =
    organismFilter === 'all'
      ? 'All Microorganisms'
      : DEMO_ORGANISMS.find((o) => o.id === organismFilter)?.scientificName || organismFilter;
  const labLabel =
    labFilter === 'all'
      ? 'All Laboratories'
      : DEMO_LABORATORIES.find((l) => l.id === labFilter)?.name || labFilter;

  const lines = [
    '# MICROBIAL INTELLIGENCE — DEMONSTRATION DATA ONLY (NOT REAL LABORATORY FINDINGS)',
    `# Report: ${reportTitle}`,
    `# Filters: Organism=${orgLabel} | Laboratory=${labLabel}`,
    '# Dataset Source: Synthetic Demonstration Dataset v1.0',
    'record_id,organism,antibiotic_code,antibiotic_name,laboratory,specimen,method,sample_n,susceptible_pct,intermediate_pct,resistant_pct',
    ...rows.map((r) => {
      const org = DEMO_ORGANISMS.find((o) => o.id === r.organismId)?.scientificName || r.organismId;
      const lab = DEMO_LABORATORIES.find((l) => l.id === r.labId)?.name || r.labId;
      return [
        r.id,
        `"${org}"`,
        r.antibioticCode,
        `"${r.antibioticName}"`,
        `"${lab}"`,
        r.specimen,
        `"${r.method}"`,
        r.n,
        r.s,
        r.i,
        r.r,
      ].join(',');
    }),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `microbial-intelligence-DEMO-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function exportPdfReport({ reportTitle, organismFilter, labFilter }) {
  const rows = getFilteredAstRows(organismFilter, labFilter);
  const orgLabel =
    organismFilter === 'all'
      ? 'All Microorganisms'
      : DEMO_ORGANISMS.find((o) => o.id === organismFilter)?.scientificName || organismFilter;
  const labLabel =
    labFilter === 'all'
      ? 'All Laboratories'
      : DEMO_LABORATORIES.find((l) => l.id === labFilter)?.name || labFilter;

  const doc = new jsPDF({ orientation: 'landscape' });

  doc.setFillColor(15, 41, 66);
  doc.rect(0, 0, 297, 26, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(15);
  doc.text('MICROBIAL INTELLIGENCE', 14, 12);
  doc.setFontSize(9);
  doc.setTextColor(153, 246, 228);
  doc.text('Multi-Laboratory Microbial & AMR Intelligence Platform', 14, 19);

  doc.setTextColor(15, 41, 66);
  doc.setFontSize(12);
  doc.text(reportTitle, 14, 36);

  doc.setTextColor(71, 85, 105);
  doc.setFontSize(9);
  doc.text(`Filters: ${orgLabel} | ${labLabel}`, 14, 42);
  doc.text(
    `Dataset Source: Synthetic Demonstration Dataset v1.0 | Generated: ${new Date().toISOString().slice(0, 10)}`,
    14,
    47
  );
  doc.setTextColor(190, 18, 60);
  doc.text('DISCLAIMER: DEMONSTRATION DATA ONLY — NOT FOR CLINICAL USE.', 14, 52);

  autoTable(doc, {
    startY: 57,
    head: [['ID', 'Microorganism', 'Antibiotic', 'Laboratory', 'Specimen', 'Method', 'n', 'S%', 'I%', 'R%']],
    body: rows.map((r) => [
      r.id,
      DEMO_ORGANISMS.find((o) => o.id === r.organismId)?.commonName || r.organismId,
      `${r.antibioticName} (${r.antibioticCode})`,
      DEMO_LABORATORIES.find((l) => l.id === r.labId)?.code || r.labId,
      r.specimen,
      r.method,
      r.n,
      `${r.s}%`,
      `${r.i}%`,
      `${r.r}%`,
    ]),
    styles: { fontSize: 8, cellPadding: 2.5 },
    headStyles: { fillColor: [15, 41, 66], textColor: 255 },
    alternateRowStyles: { fillColor: [244, 247, 250] },
  });

  doc.save(`microbial-intelligence-DEMO-${new Date().toISOString().slice(0, 10)}.pdf`);
}

export default function Reports() {
  const [reports, setReports] = useState([]);
  const [organismFilter, setOrganismFilter] = useState('all');
  const [labFilter, setLabFilter] = useState('all');
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getReports()
      .then((res) => {
        setReports(res);
        setError(null);
      })
      .catch((err) => setError(err.message || 'Unable to load reports.'))
      .finally(() => setLoading(false));
  }, []);

  const filteredCount = getFilteredAstRows(organismFilter, labFilter).length;

  const triggerExport = (type, reportId, title) => {
    if (type === 'csv') {
      exportCsvReport({ reportTitle: title, organismFilter, labFilter });
    } else {
      exportPdfReport({ reportTitle: title, organismFilter, labFilter });
    }
    setFeedback(`${reportId}-${type}`);
    setTimeout(() => setFeedback(null), 2200);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Analysis Reports"
        title="Reports & Exports"
        description="Browse generated demonstration reports and export filtered AST datasets as real CSV or PDF files including selected filters and dataset source metadata."
        actions={
          <>
            <button
              type="button"
              onClick={() => triggerExport('csv', 'top', 'Filtered AST Demonstration Export')}
              disabled={filteredCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0F2942] hover:bg-slate-50 disabled:opacity-45"
            >
              {feedback === 'top-csv' ? (
                <Check className="h-4 w-4 text-teal-600" />
              ) : (
                <Download className="h-4 w-4 text-teal-700" />
              )}
              Export CSV
            </button>
            <button
              type="button"
              onClick={() => triggerExport('pdf', 'top', 'Filtered AST Demonstration Export')}
              disabled={filteredCount === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163A5C] disabled:opacity-45"
            >
              {feedback === 'top-pdf' ? (
                <Check className="h-4 w-4 text-teal-300" />
              ) : (
                <FileDown className="h-4 w-4 text-teal-300" />
              )}
              Export PDF
            </button>
          </>
        }
      />

      <DemoDataBanner
        compact
        message="All exported CSV and PDF files include explicit dataset source metadata and a warning indicating synthetic demonstration records."
      />

      {/* Export Filter Bar */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,41,66,0.03)]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap gap-3">
            <div>
              <label
                htmlFor="rpt-org"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Organism Filter for Export
              </label>
              <select
                id="rpt-org"
                value={organismFilter}
                onChange={(e) => setOrganismFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="all">All Microorganisms</option>
                {DEMO_ORGANISMS.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.scientificName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rpt-lab"
                className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500"
              >
                Laboratory Filter for Export
              </label>
              <select
                id="rpt-lab"
                value={labFilter}
                onChange={(e) => setLabFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              >
                <option value="all">All Laboratories</option>
                {DEMO_LABORATORIES.map((lab) => (
                  <option key={lab.id} value={lab.id}>
                    {lab.code}: {lab.name.replace(' (Demo)', '')}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <p className="text-xs text-slate-500">
            Matching AST rows for export:{' '}
            <strong className="font-mono-data text-[#0F2942]">{filteredCount}</strong>
          </p>
        </div>
      </div>

      {/* Report Cards */}
      {loading ? (
        <div className="flex h-40 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
          Loading report catalog…
        </div>
      ) : error ? (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
          {error}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {reports.map((report) => (
            <article
              key={report.id}
              className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,41,66,0.03)]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F2F6FA] text-[#0F2942]">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <StatusBadge label={report.category} variant="navy" />
                  <StatusBadge label={report.generatedAt} variant="neutral" />
                </div>
              </div>

              <h3 className="mt-4 text-base font-bold text-[#0F2942]">{report.title}</h3>
              <p className="mt-1.5 flex-1 text-sm leading-relaxed text-slate-600">
                {report.description}
              </p>

              <dl className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-500">
                <div className="flex justify-between gap-2">
                  <dt>Source:</dt>
                  <dd className="font-medium text-slate-700">{report.source}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Filters:</dt>
                  <dd className="text-right font-medium text-slate-700">{report.filters}</dd>
                </div>
              </dl>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => triggerExport('csv', report.id, report.title)}
                  disabled={filteredCount === 0}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2942] hover:border-teal-400 hover:bg-teal-50/40 disabled:opacity-45"
                >
                  {feedback === `${report.id}-csv` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-600" />
                      CSV Saved
                    </>
                  ) : (
                    <>
                      <Download className="h-3.5 w-3.5 text-teal-700" />
                      Export CSV
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => triggerExport('pdf', report.id, report.title)}
                  disabled={filteredCount === 0}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#0F2942] px-3 py-2 text-xs font-semibold text-white hover:bg-[#163A5C] disabled:opacity-45"
                >
                  {feedback === `${report.id}-pdf` ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-teal-300" />
                      PDF Saved
                    </>
                  ) : (
                    <>
                      <FileDown className="h-3.5 w-3.5 text-teal-300" />
                      Export PDF
                    </>
                  )}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
