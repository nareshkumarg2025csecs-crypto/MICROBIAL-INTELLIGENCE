import React from 'react';
import { ChevronRight } from 'lucide-react';

/**
 * Interactive visual taxonomic hierarchy tree for organism detail pages.
 * Strictly renders source-reported values and marks missing ranks as NULL.
 */
export default function TaxonomyTree({ organism }) {
  const ranks = [
    { key: 'domain', label: 'Domain' },
    { key: 'kingdom', label: 'Kingdom' },
    { key: 'phylum', label: 'Phylum' },
    { key: 'class_name', label: 'Class' },
    { key: 'order_name', label: 'Order' },
    { key: 'family', label: 'Family' },
    { key: 'genus', label: 'Genus', italic: true },
    { key: 'species', label: 'Species', italic: true },
    { key: 'subspecies', label: 'Subspecies', italic: true },
  ];

  const present = ranks.filter((r) => organism?.[r.key]);
  const missing = ranks.filter((r) => !organism?.[r.key]);

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        {present.map((r, idx) => (
          <div
            key={r.key}
            className="animate-fade-in flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 transition-colors hover:border-teal-300"
            style={{ marginLeft: `${Math.min(idx * 18, 126)}px` }}
          >
            {idx > 0 && <ChevronRight className="h-3.5 w-3.5 shrink-0 text-teal-500" />}
            <span className="rounded bg-[#F2F6FA] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
              {r.label}
            </span>
            <span className={`text-sm font-semibold text-[#0F2942] ${r.italic ? 'italic' : ''}`}>
              {organism[r.key]}
            </span>
          </div>
        ))}
      </div>

      {missing.length > 0 && (
        <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3.5">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Unreported Ranks (Preserved as NULL)
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {missing.map((m) => (
              <span
                key={m.key}
                className="rounded bg-white px-2 py-0.5 text-[11px] text-slate-400 ring-1 ring-slate-200"
              >
                {m.label}: NULL
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
