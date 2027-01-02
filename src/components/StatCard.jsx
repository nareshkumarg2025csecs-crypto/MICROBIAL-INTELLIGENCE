import React from 'react';
import SpotlightCard from './reactbits/SpotlightCard';
import CountUpMetric from './reactbits/CountUpMetric';
import { getFlatIconForStat } from './FlatIcons';

export default function StatCard({
  label,
  value,
  numericValue,
  suffix = '',
  prefix = '',
  subtext,
  icon: _Icon,
  flatIcon: ExplicitFlatIcon,
  tone = 'navy',
  tag,
}) {
  const FlatIcon = ExplicitFlatIcon || getFlatIconForStat(label, tone);
  const displayValue =
    typeof numericValue === 'number' ? (
      <CountUpMetric value={numericValue} prefix={prefix} suffix={suffix} />
    ) : (
      value
    );

  return (
    <SpotlightCard className="pitch-chart-card group p-5 shadow-[0_2px_10px_rgba(15,41,66,0.03)]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.09em] text-slate-500">
            {label}
          </p>
          <p className="mt-2 font-display text-2xl font-extrabold tracking-tight text-[#0F2942] tabular-nums sm:text-[28px]">
            {displayValue}
          </p>
        </div>
        <div className="shrink-0 rounded-xl bg-slate-50/80 p-1 ring-1 ring-slate-200/75 transition-transform duration-300 group-hover:scale-110">
          <FlatIcon size={36} />
        </div>
      </div>

      {(subtext || tag) && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          {subtext && <p className="text-xs text-slate-500">{subtext}</p>}
          {tag && (
            <span className="rounded-full bg-[#F2F6FA] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#0F2942] ring-1 ring-[#0F2942]/10">
              {tag}
            </span>
          )}
        </div>
      )}
    </SpotlightCard>
  );
}
