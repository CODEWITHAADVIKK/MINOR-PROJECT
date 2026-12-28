import React, { useEffect, useState, useCallback } from 'react';
import { fetchAlerts, fetchNetworkState, type ApiMeta } from '../services/api';
import { DataStateNotice, DataProvenanceBadge } from '../components/DataStatusState';
import { AlertTriangle, ShieldAlert, Radio } from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, Tooltip } from 'recharts';

export const AlertsView: React.FC = () => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [netState, setNetState] = useState<any>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [alRes, netRes] = await Promise.all([fetchAlerts(), fetchNetworkState()]);
    setMeta(alRes.meta);
    setAlerts(alRes.data ?? []);
    setNetState(netRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const isUnavailable = !loading && meta && (meta.status === 'unavailable' || meta.status === 'error');

  const riskRadarData = netState
    ? [
        { category: 'Network Pressure', value: Math.min(100, Math.round(netState.network_pressure_index ?? 0)) },
        {
          category: 'Delayed Train Share',
          value: netState.active_trains > 0 ? Math.round((netState.delayed_trains / netState.active_trains) * 100) : 0,
        },
        { category: 'Critical Sections', value: Math.min(100, (netState.critical_sections ?? 0) * 15) },
        { category: 'High Congestion', value: Math.min(100, (netState.high_congestion_sections ?? 0) * 8) },
        { category: 'Avg Delay Index', value: Math.min(100, Math.round((netState.average_delay_min ?? 0) * 3)) },
        { category: 'Active Alerts', value: Math.min(100, alerts.length * 25) },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="glass-panel p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">Operational Risk Radar & Alerts Center</h2>
              <DataProvenanceBadge meta={meta} />
            </div>
            <p className="text-xs text-gray-400">Operational risk spectrum and network delay warnings.</p>
          </div>
        </div>

        <span className="badge-rose font-mono text-xs font-bold">
          {isUnavailable ? 'ALERTS UNAVAILABLE' : `${alerts.length} ${meta?.isDemo ? 'DEMO' : 'ACTIVE'} ALERTS`}
        </span>
      </div>

      <DataStateNotice loading={loading} meta={meta} title="Operational Alerts" onRetry={loadData} />

      {!loading && isUnavailable && (
        <div className="glass-panel p-8 text-center space-y-3 border border-[#1f293d]">
          <ShieldAlert className="w-10 h-10 text-gray-500 mx-auto" />
          <h3 className="text-base font-bold text-gray-300">
            {meta?.status === 'error' ? 'Alerts Feed Unreachable' : 'Operational Alerts Unavailable'}
          </h3>
          <p className="text-xs text-gray-400 max-w-md mx-auto font-mono">
            {meta?.reason || 'No live operational alert feed is connected. Synthetic alerts are only served in demo mode.'}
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
                <Radio className="w-5 h-5 text-amber-400" /> Operational Risk Radar Spectrum
              </h3>
              <span className="badge-amber font-mono text-[10px]">
                {meta?.isDemo ? 'DEMO RISK INDEX' : 'COMPUTED RISK INDEX'}
              </span>
            </div>

            {riskRadarData.length === 0 ? (
              <p className="text-xs font-mono text-gray-400">Network state unavailable to compute risk spectrum.</p>
            ) : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={riskRadarData}>
                    <PolarGrid stroke="#1f293d" />
                    <PolarAngleAxis dataKey="category" stroke="#9ca3af" fontSize={11} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} stroke="#9ca3af" fontSize={10} />
                    <Radar name="Risk Index (0-100)" dataKey="value" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.4} />
                    <Tooltip contentStyle={{ backgroundColor: '#111827', borderColor: '#1f293d', color: '#fff' }} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="glass-panel p-5 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-400" /> Operational Risk Warnings
            </h3>

            {alerts.length === 0 ? (
              <p className="text-xs font-mono text-gray-400">No active alerts reported.</p>
            ) : (
              <div className="space-y-3">
                {alerts.map((al, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-[#111827] border border-amber-500/40 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={al.risk_level === 'CRITICAL' ? 'badge-rose' : 'badge-amber'}>{al.alert_type}</span>
                      <span className="text-xs font-mono text-gray-400">Prob: {(al.probability * 100).toFixed(0)}%</span>
                    </div>
                    <h4 className="text-sm font-bold text-white">{al.title}</h4>
                    <p className="text-xs text-gray-300 leading-relaxed">{al.message}</p>
                    <div className="flex items-center justify-between text-[11px] font-mono text-gray-400 border-t border-[#1f293d] pt-2">
                      <span>Target: <strong className="text-cyan-400">{al.target_name} ({al.target_id})</strong></span>
                      <span>Confidence: {(al.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
