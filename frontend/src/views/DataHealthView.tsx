import React, { useEffect, useState, useCallback } from 'react';
import { fetchDataHealth, type ApiMeta } from '../services/api';
import { DataStateNotice, DataProvenanceBadge } from '../components/DataStatusState';
import { ShieldCheck, CheckCircle2, AlertTriangle, Activity } from 'lucide-react';

export const DataHealthView: React.FC = () => {
  const [dataHealth, setDataHealth] = useState<any>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    const res = await fetchDataHealth();
    setMeta(res.meta);
    setDataHealth(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  return (
    <div className="space-y-6">
      <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">Automated Data Quality & Health Engine</h2>
              <DataProvenanceBadge meta={meta} />
            </div>
            <p className="text-xs text-gray-400">Evaluation of completeness, consistency, timeliness, duplicates, and outliers.</p>
          </div>
        </div>

        {dataHealth && (
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gray-400">Quality Score:</span>
            <span className="badge-emerald font-mono text-base font-bold">
              {dataHealth.quality_score} / 100 ({dataHealth.quality_status || 'OK'})
            </span>
          </div>
        )}
      </div>

      <DataStateNotice loading={loading} meta={meta} title="Data Quality Engine" onRetry={loadData} />

      {!loading && !dataHealth && (
        <div className="glass-panel p-8 text-center space-y-3 border border-[#1f293d]">
          <ShieldCheck className="w-10 h-10 text-gray-500 mx-auto" />
          <h3 className="text-base font-bold text-gray-300">
            {meta?.status === 'error' ? 'Data Quality Service Unreachable' : 'Data Health Metrics Unavailable'}
          </h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto font-mono">
            {meta?.reason || 'No data quality reports available for the current operational data mode.'}
          </p>
          <div className="pt-2">
            <DataProvenanceBadge meta={meta} />
          </div>
        </div>
      )}

      {!loading && dataHealth && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="glass-panel p-5 space-y-3 font-mono text-xs">
            <h3 className="font-sans font-bold text-white text-sm mb-2 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Ingestion Quality Metrics
            </h3>

            <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
              <span className="text-gray-400">Completeness Rate:</span>
              <span className="text-emerald-400 font-bold">{dataHealth.metrics?.completeness_pct ?? '—'}%</span>
            </div>

            <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
              <span className="text-gray-400">Consistency Index:</span>
              <span className="text-emerald-400 font-bold">{dataHealth.metrics?.consistency_pct ?? '—'}%</span>
            </div>

            <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
              <span className="text-gray-400">Timeliness Ratio:</span>
              <span className="text-emerald-400 font-bold">{dataHealth.metrics?.timeliness_pct ?? '—'}%</span>
            </div>

            <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
              <span className="text-gray-400">Duplicate Rate:</span>
              <span className="text-cyan-400 font-bold">{dataHealth.metrics?.duplicate_rate_pct ?? '—'}%</span>
            </div>
          </div>

          <div className="glass-panel p-5 space-y-3 font-mono text-xs">
            <h3 className="font-sans font-bold text-white text-sm mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Detected Data Anomalies
            </h3>

            <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
              <span className="text-gray-400">Missing Mandatory Fields:</span>
              <span className="text-gray-200 font-bold">{dataHealth.anomalies_detected?.missing_values ?? 0}</span>
            </div>

            <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
              <span className="text-gray-400">Duplicate Records Filtered:</span>
              <span className="text-gray-200 font-bold">{dataHealth.anomalies_detected?.duplicate_records ?? 0}</span>
            </div>

            <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
              <span className="text-gray-400">Impossible Timestamps:</span>
              <span className="text-emerald-400 font-bold">{dataHealth.anomalies_detected?.impossible_timestamps ?? 0}</span>
            </div>

            <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
              <span className="text-gray-400">Extreme Outliers (&gt;180m):</span>
              <span className="text-amber-400 font-bold">{dataHealth.anomalies_detected?.extreme_outliers ?? 0}</span>
            </div>
          </div>

          <div className="glass-panel p-5 space-y-3 font-sans text-xs">
            <h3 className="font-bold text-white text-sm mb-2 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" /> Operational Ingestion Status
            </h3>
            <p className="text-gray-300 leading-relaxed">
              The Data Quality Engine evaluates {meta?.isDemo ? 'synthetic simulator' : 'live ingested'} operational events for missing fields, duplicate records, timestamp ordering, and extreme delay outliers.
            </p>
            <div className="p-3 rounded bg-cyan-950/30 border border-cyan-500/20 font-mono text-[11px] text-cyan-300">
              Total Records Evaluated: <strong>{(dataHealth.total_rows_ingested ?? 0).toLocaleString()}</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
