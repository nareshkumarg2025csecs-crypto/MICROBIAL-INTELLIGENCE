import React from 'react';
import { AlertCircle, Loader2 } from 'lucide-react';

export default function ChartCard({
  title,
  subtitle,
  badge,
  actions,
  loading = false,
  error = null,
  empty = false,
  emptyMessage = 'No data available for the selected filters.',
  footer,
  children,
}) {
  return (
    <section className="pitch-chart-card flex flex-col rounded-2xl border border-slate-200/90 bg-white p-5 shadow-[0_2px_10px_rgba(15,41,66,0.03)]">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-base font-bold tracking-tight text-[#0F2942]">{title}</h3>
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
          {badge && (
            <span className="rounded-full bg-gradient-to-r from-[#F0F7FB] to-[#EFFDFB] px-2.5 py-0.5 text-[11px] font-semibold text-[#0F2942] ring-1 ring-teal-600/15">
              {badge}
            </span>
          )}
        </div>
      </div>

      <div className="flex-1">
        {loading ? (
          <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-teal-600" />
            Loading chart…
          </div>
        ) : error ? (
          <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 text-center text-sm text-rose-800">
            <AlertCircle className="h-5 w-5 text-rose-600" />
            <p>{error}</p>
          </div>
        ) : empty ? (
          <div className="flex h-64 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50/50 px-4 text-center text-sm text-slate-500">
            {emptyMessage}
          </div>
        ) : (
          children
        )}
      </div>

      {footer && (
        <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-slate-500">
          {footer}
        </div>
      )}
    </section>
  );
}
