import React from 'react';

export default function SusceptibilityBar({ s, i, r, showLabels = false, heightClass = 'h-2.5' }) {
  const safeS = Math.max(0, Math.min(100, Number(s) || 0));
  const safeI = Math.max(0, Math.min(100, Number(i) || 0));
  const safeR = Math.max(0, Math.min(100, Number(r) || 0));

  return (
    <div className="w-full min-w-[120px]">
      <div
        className={`flex w-full overflow-hidden rounded-full bg-slate-100 ${heightClass}`}
        role="img"
        aria-label={`Susceptible ${safeS}%, Intermediate ${safeI}%, Resistant ${safeR}%`}
      >
        {safeS > 0 && (
          <div
            className="bg-teal-600 transition-all duration-300"
            style={{ width: `${safeS}%` }}
            title={`Susceptible: ${safeS.toFixed(1)}%`}
          />
        )}
        {safeI > 0 && (
          <div
            className="bg-amber-400 transition-all duration-300"
            style={{ width: `${safeI}%` }}
            title={`Intermediate: ${safeI.toFixed(1)}%`}
          />
        )}
        {safeR > 0 && (
          <div
            className="bg-rose-600 transition-all duration-300"
            style={{ width: `${safeR}%` }}
            title={`Resistant: ${safeR.toFixed(1)}%`}
          />
        )}
      </div>

      {showLabels && (
        <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] font-medium tabular-nums">
          <span className="text-teal-700">S {safeS.toFixed(1)}%</span>
          <span className="text-amber-700">I {safeI.toFixed(1)}%</span>
          <span className="text-rose-700">R {safeR.toFixed(1)}%</span>
        </div>
      )}
    </div>
  );
}
