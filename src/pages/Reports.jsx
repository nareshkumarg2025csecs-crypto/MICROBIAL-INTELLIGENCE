import React, { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download, FileDown, Loader2, AlertTriangle, Check } from 'lucide-react';
import {
  fetchRealDatasetSummary,
  generateLiveReport,
  getDownloadUrl,
  REAL_API_BASE_URL,
} from '../services/realDataApi';
import PageHeader from '../components/PageHeader';
import LiveDataBar from '../components/LiveDataBar';
import StatusBadge from '../components/StatusBadge';
import StatCard from '../components/StatCard';
import { FlatIconASTCompare, FlatIconAnalytics, FlatIconExplorer, FlatIconReports } from '../components/FlatIcons';

export default function Reports() {
  const [opts, setOpts] = useState(null);
  const [downloadFiles, setDownloadFiles] = useState([]);
  const [filters, setFilters] = useState({
    organism: 'all',
    antibiotic: 'all',
    country: 'all',
    standard: 'all',
    date_from: '',
    date_to: '',
  });
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    fetchRealDatasetSummary()
      .then((res) => {
        setOpts(res.filter_options);
        setDownloadFiles(res.downloadable_files || []);
      })
      .catch((err) => setError(`Live API unavailable at ${REAL_API_BASE_URL} (${err.message})`));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    generateLiveReport(filters)
      .then((res) => {
        if (active) {
          setReport(res);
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
  }, [filters, reloadKey]);

  const handleExportCsv = () => {
    if (!report) return;
    const lines = [
      '# MICROBIAL INTELLIGENCE — LIVE REPORT (ACTUAL LABORATORY AST RECORDS)',
      `# Generated At: ${report.generated_at}`,
      `# Sources: ${report.sources.join('; ')}`,
      `# Standards: ${report.standards_included.join('; ')}`,
      `# Filters: ${JSON.stringify(report.filters)}`,
      `# Total Observations Matching Filters: ${report.total_observations} (showing up to 250 sample rows)`,
      'record_id,microorganism,strain,antibiotic,class,result,MIC_value,MIC_unit,country,specimen_type,collection_date,method,standard,source',
      ...report.records.map((r) =>
        [
          r.record_id,
          `"${r.microorganism}"`,
          `"${(r.microorganism_strain || '').replace(/"/g, "'")}"`,
          `"${r.antibiotic_name}"`,
          `"${r.antibiotic_class}"`,
          `"${r.susceptibility_result}"`,
          `"${r.MIC_value}"`,
          `"${r.MIC_unit}"`,
          `"${r.country}"`,
          `"${(r.specimen_type || '').replace(/"/g, "'")}"`,
          `"${r.collection_date}"`,
          `"${r.AST_testing_method}"`,
          `"${r.interpretation_standard}"`,
          `"${r.data_source}"`,
        ].join(',')
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `microbial-intelligence-live-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback('csv');
    setTimeout(() => setFeedback(null), 2200);
  };

  const handleExportPdf = () => {
    if (!report) return;
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setFillColor(15, 41, 66);
    doc.rect(0, 0, 297, 26, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(14);
    doc.text('MICROBIAL INTELLIGENCE — LIVE AST REPORT', 14, 12);
    doc.setFontSize(9);
    doc.setTextColor(153, 246, 228);
    doc.text(`Sources: ${report.sources.join(', ')} | Generated: ${report.generated_at}`, 14, 19);

    doc.setTextColor(15, 41, 66);
    doc.setFontSize(9);
    doc.text(
      `Total Matching Observations: ${report.total_observations.toLocaleString()} | With MIC: ${report.records_with_mic.toLocaleString()} | Standards: ${report.standards_included.join(', ')}`,
      14,
      34
    );
    doc.text(`Filters: ${JSON.stringify(report.filters)}`, 14, 40);
    doc.setTextColor(100, 116, 139);
    doc.text(
      'Limitations: Retrospective public data. CLSI & EUCAST not silently converted. Not for clinical prescribing.',
      14,
      46
    );

    autoTable(doc, {
      startY: 51,
      head: [['ID', 'Organism', 'Antibiotic', 'Result', 'MIC', 'Country', 'Specimen', 'Date', 'Standard']],
      body: report.records.slice(0, 100).map((r) => [
        r.record_id,
        r.microorganism,
        r.antibiotic_name,
        r.susceptibility_result,
        r.MIC_value ? `${r.measurement_sign || ''}${r.MIC_value} ${r.MIC_unit}` : '—',
        r.country || '—',
        r.specimen_type || '—',
        r.collection_date || '—',
        r.interpretation_standard || '—',
      ]),
      styles: { fontSize: 7.2, cellPadding: 2 },
      headStyles: { fillColor: [15, 41, 66], textColor: 255 },
      alternateRowStyles: { fillColor: [244, 247, 250] },
    });

    doc.save(`microbial-intelligence-live-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    setFeedback('pdf');
    setTimeout(() => setFeedback(null), 2200);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Dynamic Live Reporting"
        title="Reports"
        description="Generate real-time reports directly from retrieved laboratory AST records with source attribution, quality notes, methodological limitations, CSV, and PDF exports."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={!report || report.total_observations === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0F2942] hover:bg-slate-50 disabled:opacity-45"
            >
              {feedback === 'csv' ? <Check className="h-4 w-4 text-teal-600" /> : <Download className="h-4 w-4 text-teal-700" />}
              Export CSV
            </button>
            <button
              type="button"
              onClick={handleExportPdf}
              disabled={!report || report.total_observations === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2942] px-4 py-2 text-sm font-semibold text-white hover:bg-[#163A5C] disabled:opacity-45"
            >
              {feedback === 'pdf' ? <Check className="h-4 w-4 text-teal-300" /> : <FileDown className="h-4 w-4 text-teal-300" />}
              Export PDF
            </button>
          </>
        }
      />

      <LiveDataBar
        lastUpdated={report?.generated_at}
        recordCount={report?.total_observations}
        sourceLabel={(report?.sources || ['BV-BRC']).join(', ')}
        categoryLabel="Actual laboratory AST phenotype"
        onRefreshed={() => setReloadKey((k) => k + 1)}
      />

      {/* Filter builder */}
      <div className="grid gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_10px_rgba(15,41,66,0.03)] sm:grid-cols-2 lg:grid-cols-6">
        <select value={filters.organism} onChange={(e) => setFilters({ ...filters, organism: e.target.value })} className="pitch-select rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2 text-sm text-[#0F2942]">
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
        <select value={filters.antibiotic} onChange={(e) => setFilters({ ...filters, antibiotic: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
          <option value="all">All Antibiotics</option>
          {(opts?.antibiotics || []).map((a) => <option key={a} value={a}>{a}</option>)}
        </select>
        <select value={filters.country} onChange={(e) => setFilters({ ...filters, country: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
          <option value="all">All Countries</option>
          {(opts?.countries || []).map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={filters.standard} onChange={(e) => setFilters({ ...filters, standard: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
          <option value="all">All Standards</option>
          {(opts?.standards || []).map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input type="number" placeholder="Year From" value={filters.date_from} onChange={(e) => setFilters({ ...filters, date_from: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
        <input type="number" placeholder="Year To" value={filters.date_to} onChange={(e) => setFilters({ ...filters, date_to: e.target.value })} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm" />
      </div>

      {report && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Matching Lab AST" numericValue={report.total_observations || 0} subtext="Live BV-BRC Laboratory Method" flatIcon={FlatIconASTCompare} tag="Filtered" />
          <StatCard label="Records With MIC" numericValue={report.records_with_mic || 0} subtext="Numeric concentration values" flatIcon={FlatIconAnalytics} tag="MIC" />
          <StatCard label="Standards Included" numericValue={(report.standards_included || []).length} subtext={(report.standards_included || []).join(', ') || 'None'} flatIcon={FlatIconExplorer} tag="Standards" />
          <StatCard label="Export Sample Rows" numericValue={(report.records || []).length} subtext="Ready for CSV / PDF download" flatIcon={FlatIconReports} tag="Export" />
        </div>
      )}

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>{error}</span>
        </div>
      )}

      {loading && !report ? (
        <div className="flex h-48 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
          Generating live report summary…
        </div>
      ) : report && (
        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-bold text-[#0F2942]">Report Summary Preview</h3>
              <StatusBadge label="Actual Lab Data" variant="teal" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-500">Total Obs.</p>
                <p className="mt-1 font-mono-data text-xl font-bold text-[#0F2942]">
                  {report.total_observations.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-500">With MIC</p>
                <p className="mt-1 font-mono-data text-xl font-bold text-teal-700">
                  {report.records_with_mic.toLocaleString()}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-500">Standards</p>
                <p className="mt-1 text-xs font-semibold text-[#0F2942]">
                  {report.standards_included.join(', ')}
                </p>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <p className="text-[10px] font-semibold uppercase text-slate-500">Sources</p>
                <p className="mt-1 text-xs font-semibold text-[#0F2942]">
                  {report.sources.join(', ')}
                </p>
              </div>
            </div>

            <div className="mt-5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Susceptibility Distribution
              </h4>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {Object.entries(report.susceptibility_distribution || {}).map(([k, v]) => (
                  <div key={k} className="rounded-lg border border-slate-200 px-3 py-2 text-xs">
                    <p className="text-slate-500">{k}</p>
                    <p className="font-mono-data text-base font-bold text-[#0F2942]">{v.toLocaleString()}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5">
            <div>
              <h3 className="text-sm font-bold text-[#0F2942]">Data Quality Limitations</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {report.data_quality_limitations.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-slate-100 pt-4">
              <h3 className="text-sm font-bold text-[#0F2942]">Methodological Limitations</h3>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                {report.methodological_limitations.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F2942]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      )}

      {/* Full Bulk Dataset Downloads */}
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-bold text-[#0F2942]">Full Processed Dataset Downloads</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {downloadFiles.map((fname) => (
            <a
              key={fname}
              href={getDownloadUrl(fname)}
              download={fname}
              className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-[#0F2942] hover:border-teal-400 hover:bg-teal-50/50"
            >
              <span className="truncate font-mono-data">{fname}</span>
              <Download className="h-3.5 w-3.5 shrink-0 text-teal-700" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
