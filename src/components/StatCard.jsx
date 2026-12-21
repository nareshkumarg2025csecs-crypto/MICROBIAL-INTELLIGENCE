import React from 'react';

const TONE_MAP = {
  navy: 'bg-[#F2F6FA] text-[#0F2942] ring-[#0F2942]/10',
  teal: 'bg-teal-50 text-teal-700 ring-teal-600/15',
  amber: 'bg-amber-50 text-amber-700 ring-amber-600/15',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/15',
};

export default function StatCard({ label, value, subtext, icon: Icon, tone = 'navy', tag }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(15,41,66,0.03)] transition-all hover:border-slate-300 hover:shadow-[0_4px_12px_rgba(15,41,66,0.06)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-500">
            {label}
          </p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-[#0F2942] tabular-nums sm:text-[28px]">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ring-1 ${
              TONE_MAP[tone] || TONE_MAP.navy
            }`}
          >
            <Icon className="h-5 w-5" strokeWidth={1.75} />
          </div>
        )}
      </div>

      {(subtext || tag) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
          {tag && (
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">
              {tag}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
