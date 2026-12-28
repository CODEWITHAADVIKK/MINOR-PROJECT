import React, { useEffect, useState, useCallback } from 'react';
import { KPICard } from '../components/KPICard';
import { NetworkMapCanvas } from '../components/NetworkMapCanvas';
import { DataStateNotice, DataProvenanceBadge } from '../components/DataStatusState';
import {
  fetchNetworkState,
  fetchBottlenecks,
  fetchAlerts,
  fetchTrains,
  fetchModelMetrics,
  type ApiMeta,
} from '../services/api';
import { Activity, Train, AlertTriangle, ShieldCheck, Cpu, ArrowRight, Zap, RefreshCcw } from 'lucide-react';

interface DashboardViewProps {
  onNavigateToTrain: (trainId: string) => void;
  onNavigateToTab: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigateToTrain, onNavigateToTab }) => {
  const [networkState, setNetworkState] = useState<any>(null);
  const [netMeta, setNetMeta] = useState<ApiMeta | null>(null);
  const [bottlenecks, setBottlenecks] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [trains, setTrains] = useState<any[]>([]);
  const [modelMetrics, setModelMetrics] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshIndex, setRefreshIndex] = useState<number>(0);

  const handleRefresh = useCallback(() => {
    setRefreshIndex((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchData = async () => {
      setLoading(true);
      const [netRes, botRes, alRes, trRes, modRes] = await Promise.all([
        fetchNetworkState(),
        fetchBottlenecks(),
        fetchAlerts(),
        fetchTrains(),
        fetchModelMetrics(),
      ]);
      if (!active) return;
      setNetMeta(netRes.meta);
      setNetworkState(netRes.data);
      setBottlenecks(botRes.data ?? []);
      setAlerts(alRes.data ?? []);
      setTrains(trRes.data ?? []);
      setModelMetrics(modRes.data);
      setLoading(false);
    };
    fetchData();
    return () => {
      active = false;
    };
  }, [refreshIndex]);

  const isUnavailable = !loading && netMeta && (netMeta.status === 'unavailable' || netMeta.status === 'error');
  const statusLabel = netMeta?.isDemo
    ? 'DEMO DATA'
    : netMeta?.status === 'stale'
    ? 'STALE'
    : netMeta?.status === 'available'
    ? 'LIVE'
    : 'UNAVAILABLE';

  const delayedPct =
    networkState && networkState.active_trains > 0
      ? `${((networkState.delayed_trains / networkState.active_trains) * 100).toFixed(0)}%`
      : '—';

  return (
    <div className="space-y-6">
      <DataStateNotice
        loading={loading}
        meta={netMeta}
        title="Command Center Network State"
        onRetry={handleRefresh}
      />

      {!loading && !isUnavailable && networkState && (
        <>
          {/* Top KPI Cards Row */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <KPICard
              title="Active Trains"
              value={networkState.active_trains ?? '—'}
              subtext={netMeta?.isDemo ? 'Synthetic simulator' : 'Observed coaching & express'}
              icon={Train}
              badge={statusLabel}
              badgeType={netMeta?.isDemo ? 'amber' : netMeta?.status === 'available' ? 'emerald' : 'amber'}
            />
            <KPICard
              title="Delayed Trains"
              value={networkState.delayed_trains ?? '—'}
              subtext="Arrival Delay > 5 min"
              icon={AlertTriangle}
              badge={delayedPct}
              badgeType="amber"
            />
            <KPICard
              title="Critical Sections"
              value={networkState.critical_sections ?? '—'}
              subtext="Congestion >= 78% or severe weather"
              icon={Activity}
              badge={networkState.critical_sections > 0 ? 'HIGH RISK' : 'NORMAL'}
              badgeType={networkState.critical_sections > 0 ? 'rose' : 'emerald'}
            />
            <KPICard
              title="Network Pressure"
              value={typeof networkState.network_pressure_index === 'number' ? `${networkState.network_pressure_index.toFixed(1)}/100` : '—'}
              subtext={networkState.pressure_status || 'UNKNOWN'}
              icon={Zap}
              badge={networkState.pressure_status || 'UNKNOWN'}
              badgeType="amber"
            />
            <KPICard
              title="Model MAE"
              value={typeof modelMetrics?.MAE === 'number' ? `${modelMetrics.MAE} min` : '—'}
              subtext={netMeta?.isDemo ? 'Synthetic validation split' : 'Held-out evaluation'}
              icon={Cpu}
              badge={netMeta?.isDemo ? 'DEMO METRIC' : 'MODEL'}
              badgeType="cyan"
            />
            <KPICard
              title="95% Coverage"
              value={typeof modelMetrics?.Coverage95 === 'number' ? `${modelMetrics.Coverage95}%` : '—'}
              subtext="95% Nominal Interval"
              icon={ShieldCheck}
              badge={netMeta?.isDemo ? 'DEMO METRIC' : 'INTERVAL'}
              badgeType="emerald"
            />
          </div>

          {/* Main Command Center Grid: Map on Left, Feed on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              <NetworkMapCanvas onSelectTrain={onNavigateToTrain} meta={netMeta} />

              {/* Active Bottlenecks Quick Bar */}
              <div className="glass-panel p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-400" /> Critical Network Bottleneck Sections
                  </h3>
                  <div className="flex items-center gap-2">
                    <DataProvenanceBadge meta={netMeta} />
                    <button onClick={() => onNavigateToTab('network')} className="text-xs text-cyan-400 hover:underline flex items-center gap-1">
                      View Full Topology <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                {bottlenecks.length === 0 ? (
                  <p className="text-xs font-mono text-gray-400">No bottleneck sections reported.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {bottlenecks.slice(0, 3).map((bot, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-[#111827] border border-[#1f293d] space-y-2">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-mono font-bold text-gray-200">{bot.from_station_name} → {bot.to_station_name}</span>
                          <span className="badge-rose text-[10px]">Score {bot.criticality_score}</span>
                        </div>
                        <div className="flex justify-between text-xs text-gray-400 font-mono">
                          <span>Congestion: <strong className="text-rose-400">{(bot.current_congestion * 100).toFixed(0)}%</strong></span>
                          <span>Active: <strong className="text-cyan-400">{bot.active_trains_count}</strong></span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right 1 Column: AI Operations Feed & Trains List */}
            <div className="space-y-6">
              <div className="glass-panel p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Activity className="w-5 h-5 text-amber-400" /> Operations Risk Feed
                  </h3>
                  <button onClick={handleRefresh} className="p-1 rounded bg-[#111827] text-gray-400 hover:text-white" aria-label="Refresh operational feed">
                    <RefreshCcw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {alerts.length === 0 ? (
                  <p className="text-xs font-mono text-gray-400">No active alerts.</p>
                ) : (
                  <div className="space-y-3">
                    {alerts.map((al, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-[#111827] border border-amber-500/30 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="badge-amber text-[10px]">{al.alert_type}</span>
                          <span className="text-[10px] font-mono text-gray-400">Conf: {(al.confidence * 100).toFixed(0)}%</span>
                        </div>
                        <h4 className="text-xs font-bold text-white">{al.title}</h4>
                        <p className="text-[11px] text-gray-300 leading-snug">{al.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="glass-panel p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    <Train className="w-5 h-5 text-cyan-400" /> Trains Directory
                  </h3>
                  <span className="text-xs font-mono text-gray-400">{trains.length} {netMeta?.isDemo ? 'Demo' : 'Active'}</span>
                </div>

                {trains.length === 0 ? (
                  <p className="text-xs font-mono text-gray-400">No trains available.</p>
                ) : (
                  <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                    {trains.map((t, idx) => (
                      <div
                        key={idx}
                        onClick={() => onNavigateToTrain(t.train_id)}
                        className="p-3 rounded-lg bg-[#111827] hover:bg-[#162032] border border-[#1f293d] cursor-pointer transition-all flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold text-cyan-400">{t.train_id}</span>
                            <span className="text-xs font-medium text-white">{t.train_name.split(' ')[0]}</span>
                          </div>
                          <p className="text-[10px] text-gray-400 font-mono mt-0.5">{t.train_type} • Priority {t.priority}</p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-gray-500 hover:text-cyan-400" />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
