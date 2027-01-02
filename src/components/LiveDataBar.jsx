import React, { useState } from 'react';
import { RefreshCw, Radio, Clock, AlertCircle } from 'lucide-react';
import { refreshAllDatasets } from '../services/realDataApi';

function formatTimestamp(iso) {
  if (!iso) return 'Unknown';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function LiveDataBar({
  lastUpdated,
  sourceLabel = 'BV-BRC · CARD v4.0.2 · WHO GLASS · CDC',
  categoryLabel = 'Actual laboratory AST phenotype',
  recordCount,
  onRefreshed,
  error = null,
}) {
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState(null);

  const handleRefresh = async () => {
    setRefreshing(true);
    setRefreshMsg(null);
    try {
      const res = await refreshAllDatasets();
      setRefreshMsg('Sources checked & updated');
      onRefreshed?.(res);
      setTimeout(() => setRefreshMsg(null), 3000);
    } catch (err) {
      setRefreshMsg(`Refresh warning: ${err.message}`);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3 text-xs shadow-[0_2px_10px_rgba(15,41,66,0.03)] transition-shadow hover:shadow-[0_6px_18px_rgba(15,41,66,0.05)]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <span className="inline-flex items-center gap-2 font-semibold text-teal-800">
          <span className="pitch-live-dot inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          <Radio className="h-3.5 w-3.5 text-teal-600" />
          Live Data Connected
        </span>

        {recordCount !== undefined && (
          <span className="font-mono-data font-semibold text-[#0F2942]">
            {Number(recordCount).toLocaleString()} records
          </span>
        )}

        <span className="rounded bg-[#F2F6FA] px-2 py-0.5 font-medium text-[#0F2942]">
          {categoryLabel}
        </span>

        <span className="hidden text-slate-500 xl:inline">Source: {sourceLabel}</span>

        <span className="inline-flex items-center gap-1 text-slate-500">
          <Clock className="h-3.5 w-3.5 text-slate-400" />
          Updated: {formatTimestamp(lastUpdated)}
        </span>
      </div>

      <div className="flex items-center gap-2.5">
        {refreshMsg && <span className="font-medium text-teal-700">{refreshMsg}</span>}
        {error && (
          <span className="inline-flex items-center gap-1 text-rose-600">
            <AlertCircle className="h-3.5 w-3.5" />
            {error}
          </span>
        )}
        <button
          type="button"
          onClick={handleRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-gradient-to-b from-white to-slate-50 px-3.5 py-1.5 text-xs font-semibold text-[#0F2942] shadow-sm transition-all hover:-translate-y-0.5 hover:border-teal-400 hover:from-teal-50 hover:to-white disabled:opacity-55"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-teal-700 ${refreshing ? 'animate-spin' : ''}`} />
          {refreshing ? 'Refreshing…' : 'Refresh Data'}
        </button>
      </div>
    </div>
  );
}
