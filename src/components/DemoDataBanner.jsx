import React from 'react';
import { Info } from 'lucide-react';

export default function DemoDataBanner({ compact = false, message }) {
  const text =
    message ||
    'All record counts, susceptibility percentages, laboratory names, and trends shown below are synthetic demonstration data for frontend development and do not represent real laboratory findings.';

  return (
    <div
      role="note"
      className={`flex items-start gap-2.5 rounded-lg border border-teal-200/90 bg-teal-50/70 text-teal-950 ${
        compact ? 'px-3.5 py-2.5 text-xs' : 'px-4 py-3 text-xs sm:text-[13px]'
      }`}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" strokeWidth={2} />
      <p className="leading-relaxed">
        <span className="font-semibold text-teal-900">Demonstration Data Notice: </span>
        {text}
      </p>
    </div>
  );
}
