import React, { useEffect, useState } from 'react';
import { ExternalLink, Image as ImageIcon } from 'lucide-react';

/**
 * Displays verified Wikimedia Commons licenses & attributions from /images/ATTRIBUTIONS.json.
 */
export default function ImageAttribution() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    fetch('/images/ATTRIBUTIONS.json')
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setItems(Array.isArray(data) ? data : []))
      .catch(() => setItems([]));
  }, []);

  if (!items.length) return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0F2942]">
        <ImageIcon className="h-3.5 w-3.5 text-teal-600" />
        Scientific Imagery Attribution (Open-License Wikimedia Commons)
      </h4>
      <ul className="grid gap-1.5 text-[11px] text-slate-600 sm:grid-cols-2">
        {items.map((it) => (
          <li key={it.key} className="flex items-center justify-between gap-2 rounded bg-slate-50 px-2.5 py-1.5">
            <span className="truncate" title={it.title}>
              <strong className="text-[#0F2942]">{it.key.replace('-', ' ')}:</strong> {it.license}
            </span>
            {it.source_url && (
              <a
                href={it.source_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-teal-700 hover:underline"
              >
                Source <ExternalLink className="h-2.5 w-2.5" />
              </a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
