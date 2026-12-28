import React, { useState, useEffect, useCallback } from 'react';
import { Cpu, ShieldCheck, Zap, GitBranch } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import { fetchFeatureImportance, fetchCalibrationCurve, fetchModelInfo, type ApiMeta } from '../services/api';
import { DataStateNotice, DataProvenanceBadge } from '../components/DataStatusState';

export const ModelIntelView: React.FC = () => {
  const [modelMeta, setModelMeta] = useState<{ model_version: string } | null>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [featureImportances, setFeatureImportances] = useState<Array<{ feature: string; importance: number }>>([]);
  const [calibrationCurve, setCalibrationCurve] = useState<Array<{ nominal: number; observed: number; ideal: number }>>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [infoRes, featRes, calibRes] = await Promise.all([
      fetchModelInfo(),
      fetchFeatureImportance(),
      fetchCalibrationCurve(),
    ]);

    setMeta(infoRes.meta);
    if (infoRes.data?.model_version) {
      setModelMeta({ model_version: infoRes.data.model_version });
    } else {
      setModelMeta(null);
    }

    const featMap = featRes.data;
    if (featMap && Object.keys(featMap).length > 0) {
      const sorted = Object.entries(featMap)
        .map(([feature, importance]) => ({ feature, importance: Number(importance) }))
        .sort((a, b) => b.importance - a.importance)
        .slice(0, 9);
      setFeatureImportances(sorted);
    } else {
      setFeatureImportances([]);
    }

    const calib = calibRes.data ?? [];
    if (Array.isArray(calib) && calib.length > 0) {
      setCalibrationCurve(
        calib.map((item: { nominal_confidence?: number; nominal?: number; observed_coverage?: number; observed?: number; ideal?: number }) => ({
          nominal: item.nominal_confidence ?? item.nominal ?? 0,
          observed: item.observed_coverage ?? item.observed ?? 0,
          ideal: item.ideal ?? item.nominal_confidence ?? 0,
        }))
      );
    } else {
      setCalibrationCurve([]);
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isUnavailable = !loading && meta && (meta.status === 'unavailable' || meta.status === 'error');

  return (
    <div className="space-y-6">
      <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
            <Cpu className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">AI Model Registry & Uncertainty Calibration</h2>
              <DataProvenanceBadge meta={meta} />
            </div>
            <p className="text-xs text-gray-400">Model versioning, feature attribution, quantile calibration, and architecture roadmap.</p>
          </div>
        </div>

        <span className="badge-cyan font-mono text-xs font-bold">
          REGISTRY VERSION: {modelMeta?.model_version || 'UNAVAILABLE'}
        </span>
      </div>

      <DataStateNotice loading={loading} meta={meta} title="Model Intelligence" onRetry={loadData} />

      {!loading && (isUnavailable || !modelMeta) && (
        <div className="glass-panel p-8 text-center space-y-3 border border-[#1f293d]">
          <Cpu className="w-10 h-10 text-gray-500 mx-auto" />
          <h3 className="text-base font-bold text-gray-300">
            {meta?.status === 'error' ? 'Model Service Unreachable' : 'Model Intelligence Unavailable'}
          </h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto font-mono">
            {meta?.reason || 'No live prediction model is currently loaded or calibrated for live operations.'}
          </p>
          <div className="pt-2">
            <DataProvenanceBadge meta={meta} />
          </div>
        </div>
      )}

      {!loading && !isUnavailable && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="glass-panel p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400" /> Feature Attribution Importance
              </h3>
              <span className="badge-cyan font-mono text-[10px]">
                {meta?.isDemo ? 'DEMO GBDT VALUES' : 'GBDT VALUES'}
              </span>
            </div>

            {featureImportances.length === 0 ? (
              <p className="text-xs font-mono text-gray-400">No feature importance data available.</p>
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={featureImportances} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
                    <XAxis type="number" stroke="#9ca3af" fontSize={11} />
                    <YAxis dataKey="feature" type="category" stroke="#9ca3af" fontSize={9} width={150} />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1f293d', color: '#fff' }} />
                    <Bar dataKey="importance" fill="#06b6d4" radius={[0, 4, 4, 0]} name="Importance Weight" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="glass-panel p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" /> Uncertainty Calibration Curve
              </h3>
              <span className="badge-emerald font-mono text-[10px]">
                {meta?.isDemo ? 'DEMO CALIBRATION' : 'COVERAGE'}
              </span>
            </div>

            {calibrationCurve.length === 0 ? (
              <p className="text-xs font-mono text-gray-400">No calibration curve points available.</p>
            ) : (
              <div className="h-[280px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={calibrationCurve}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" />
                    <XAxis dataKey="nominal" stroke="#9ca3af" fontSize={11} name="Nominal Confidence (%)" />
                    <YAxis stroke="#9ca3af" fontSize={11} unit="%" />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1f293d', color: '#fff' }} />
                    <Line type="monotone" dataKey="ideal" stroke="#6b7280" strokeDasharray="5 5" name="Ideal Calibration" />
                    <Line type="monotone" dataKey="observed" stroke="#10b981" strokeWidth={3} dot={{ r: 5, fill: '#10b981' }} name="Observed Coverage (%)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Architecture & Roadmap */}
      <div className="glass-panel p-5 border-l-4 border-l-violet-500">
        <h3 className="text-base font-bold text-white flex items-center gap-2 mb-3">
          <GitBranch className="w-5 h-5 text-violet-400" /> AI Architecture & Temporal Graph Neural Network (GNN) Roadmap
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3 rounded-lg bg-[#111827] border border-cyan-500/30 space-y-1">
            <span className="badge-cyan text-[9px]">STAGE 1 (CURRENT)</span>
            <h4 className="font-bold text-white text-sm">GBDT + Quantile Regressors</h4>
            <p className="text-gray-400 font-sans">
              Explainable Scikit-Learn GBDT + Random Forest ensemble with quantile uncertainty regressors.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[#111827] border border-violet-500/30 space-y-1">
            <span className="badge-violet text-[9px]">STAGE 2 ROADMAP</span>
            <h4 className="font-bold text-white text-sm">Spatio-Temporal GNN (ST-GNN)</h4>
            <p className="text-gray-400 font-sans">
              Graph Convolutional Networks (GCN) + Temporal Attention to model network topological interactions.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[#111827] border border-amber-500/30 space-y-1">
            <span className="badge-amber text-[9px]">STAGE 3 ROADMAP</span>
            <h4 className="font-bold text-white text-sm">Temporal Fusion Transformer (TFT)</h4>
            <p className="text-gray-400 font-sans">
              Multi-horizon temporal attention architecture for simultaneous multi-train trajectory prediction.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
