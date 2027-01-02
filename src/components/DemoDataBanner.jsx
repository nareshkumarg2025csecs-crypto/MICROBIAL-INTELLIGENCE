import React from 'react';
import { Info } from 'lucide-react';

export default function DemoDataBanner({ compact = false, message }) {
  const defaultMsg =
    'Note: The summary widgets on this legacy overview card use preview data. All live datasets across Microorganisms, Global Explorer, AST Comparison, AMR Analytics, Reports, Real Data & ML, and Data Center are REAL laboratory & scientific records from international platforms (BV-BRC, NCBI, EMBL-EBI, CARD v4.0.2, WHO GLASS, CDC, UniProt, GBIF, Europe PMC). Only the ML comparison/prediction model outputs are synthetic/model-generated.';

  return (
    <div
      role="status"
      className={`flex items-start gap-2.5 rounded-lg border border-teal-200 bg-teal-50/85 text-teal-950 ${
        compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs sm:text-[13px]'
      }`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" strokeWidth={2} />
      <p className="leading-relaxed">
        <span className="font-semibold text-teal-900">Real Lab Data vs. ML Model Notice: </span>
        {message || defaultMsg}
      </p>
    </div>
  );
}
