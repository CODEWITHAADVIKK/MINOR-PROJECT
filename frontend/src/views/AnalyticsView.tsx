import React, { useEffect, useState, useCallback } from 'react';
import { fetchAnalytics, type ApiMeta } from '../services/api';
import { DataStateNotice, DataProvenanceBadge } from '../components/DataStatusState';
import { BarChart3, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts';

export const AnalyticsView: React.FC = () => {
  const [analytics, setAnalytics] = useState<any>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    const res = await fetchAnalytics();
    setMeta(res.meta);
    setAnalytics(res.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const baselineData = analytics?.baseline_comparison
    ? Object.keys(analytics.baseline_comparison).map((key) => ({
        name: key,
        MAE: analytics.baseline_comparison[key].MAE,
        RMSE: analytics.baseline_comparison[key].RMSE,
      }))
    : [];

  const isUnavailable = !loading && meta && (meta.status === 'unavailable' || meta.status === 'error');

  return (
    <div className="space-y-6">
      <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">Model Performance & Baseline Benchmarking</h2>
              <DataProvenanceBadge meta={meta} />
            </div>
            <p className="text-xs text-gray-400">
              {meta?.isDemo
                ? 'Benchmarking RAILCAST GBDT against 5 baseline models on synthetic simulator data.'
                : 'Validation comparing RAILCAST GBDT against baseline models.'}
            </p>
          </div>
        </div>

        {analytics?.model_performance?.MAE_min !== undefined && (
          <span className="badge-emerald font-mono text-xs font-bold">
            MAE: {analytics.model_performance.MAE_min} MIN {meta?.isDemo ? '(DEMO)' : ''}
          </span>
        )}
      </div>

      <DataStateNotice loading={loading} meta={meta} title="Analytics Engine" onRetry={loadData} />

      {!loading && (isUnavailable || !analytics) && (
        <div className="glass-panel p-8 text-center space-y-3 border border-[#1f293d]">
          <BarChart3 className="w-10 h-10 text-gray-500 mx-auto" />
          <h3 className="text-base font-bold text-gray-300">
            {meta?.status === 'error' ? 'Analytics Service Unreachable' : 'Operational Analytics Unavailable'}
          </h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto font-mono">
            {meta?.reason || 'No live operational event history is available to compute network delay analytics.'}
          </p>
          <div className="pt-2">
            <DataProvenanceBadge meta={meta} />
          </div>
        </div>
      )}

      {!loading && analytics && (
        <>
          {baselineData.length > 0 && (
            <div className="glass-panel p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-cyan-400" /> Model Accuracy Benchmarking (MAE vs Baselines)
                </h3>
                <span className="badge-cyan font-mono text-[10px]">LOWER IS BETTER</span>
              </div>

              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={baselineData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
                    <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
                    <YAxis stroke="#9ca3af" fontSize={11} unit="m" />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1f293d', color: '#fff' }} />
                    <Legend wrapperStyle={{ paddingTop: '10px' }} />
                    <Bar dataKey="MAE" fill="#06b6d4" name="Mean Absolute Error (min)" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="RMSE" fill="#8b5cf6" name="Root Mean Squared Error (min)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-panel p-5">
              <h3 className="text-base font-bold text-white mb-4">Network Delay Distribution</h3>
              <div className="space-y-3">
                {(analytics.delay_distribution ?? []).map((dist: any, idx: number) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-mono">
                      <span className="text-gray-300">{dist.category}</span>
                      <span className="text-cyan-400 font-bold">{dist.percentage}% ({dist.count} events)</span>
                    </div>
                    <div className="h-2 w-full bg-[#162032] rounded-full overflow-hidden">
                      <div className="h-full bg-cyan-500 rounded-full" style={{ width: `${dist.percentage}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {analytics.model_performance ? (
              <div className="glass-panel p-5 space-y-3 font-mono text-xs">
                <h3 className="text-base font-sans font-bold text-white mb-2">Model Evaluation Summary</h3>

                <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
                  <span className="text-gray-400">Model Version:</span>
                  <span className="text-cyan-400 font-bold">{analytics.model_performance.model_version}</span>
                </div>

                <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
                  <span className="text-gray-400">Mean Absolute Error (MAE):</span>
                  <span className="text-emerald-400 font-bold">{analytics.model_performance.MAE_min ?? '—'} min</span>
                </div>

                <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
                  <span className="text-gray-400">R² Coefficient of Determination:</span>
                  <span className="text-cyan-400 font-bold">{analytics.model_performance.R2_Score ?? '—'}</span>
                </div>

                <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
                  <span className="text-gray-400">80% Nominal Coverage Observed:</span>
                  <span className="text-emerald-400 font-bold">{analytics.model_performance.Coverage80 ?? '—'}%</span>
                </div>

                <div className="p-3 rounded bg-[#111827] border border-[#1f293d] flex justify-between">
                  <span className="text-gray-400">Single Inference Latency:</span>
                  <span className="text-violet-400 font-bold">{analytics.model_performance.InferenceLatencyMs ?? '—'} ms</span>
                </div>
              </div>
            ) : (
              <div className="glass-panel p-5 font-mono text-xs text-gray-400">
                No model evaluation metrics available.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};
