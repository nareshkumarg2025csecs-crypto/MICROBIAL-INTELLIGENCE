import React from 'react';

const BADGE_STYLES = {
  'Gram-negative': 'bg-rose-50 text-rose-700 ring-rose-200',
  'Gram-positive': 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  Access: 'bg-teal-50 text-teal-800 ring-teal-200',
  Watch: 'bg-amber-50 text-amber-800 ring-amber-200',
  Reserve: 'bg-rose-50 text-rose-800 ring-rose-200',
  Synced: 'bg-teal-50 text-teal-700 ring-teal-200',
  Validated: 'bg-teal-50 text-teal-700 ring-teal-200',
  Available: 'bg-teal-50 text-teal-700 ring-teal-200',
  Partial: 'bg-amber-50 text-amber-800 ring-amber-200',
  'Pending QC': 'bg-amber-50 text-amber-800 ring-amber-200',
  navy: 'bg-[#F2F6FA] text-[#0F2942] ring-[#0F2942]/15',
  teal: 'bg-teal-50 text-teal-800 ring-teal-200',
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
};

export default function StatusBadge({ label, variant, className = '' }) {
  const style = BADGE_STYLES[variant || label] || BADGE_STYLES.neutral;
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${style} ${className}`}
    >
      {label}
    </span>
  );
}
