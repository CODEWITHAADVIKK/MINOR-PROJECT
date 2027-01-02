import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Train,
  LayoutDashboard,
  FlaskConical,
  BarChart3,
  BrainCircuit,
  ShieldCheck,
  Bell,
  ArrowLeft,
  LogOut,
} from 'lucide-react';
import DelayDnaView from './ops/DelayDnaView';
import AnalyticsReportsView from './ops/AnalyticsReportsView';
import DataHealthView from './ops/DataHealthView';
import ModelIntelligenceView from './ops/ModelIntelligenceView';
import TechnicalAlertsView from './ops/TechnicalAlertsView';
import DataStatusBanner from './DataStatusBanner';
import {
  fetchHealth,
  fetchNetworkState,
  fetchBottlenecks,
  fetchAlerts,
  type ApiMeta,
  type HealthResponse,
  type NetworkStateResponse,
  type BottleneckItem,
  type BackendAlert,
} from '../services/api';

type OpsTab = 'dashboard' | 'delay-dna' | 'analytics' | 'models' | 'data-health' | 'alerts';

interface OperationsDashboardPageProps {
  onBackToPublicPortal: () => void;
  onSignOut?: () => void;
  officialId?: string;
}

const SIDEBAR_ITEMS: { id: OpsTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Operations Dashboard', icon: LayoutDashboard },
  { id: 'delay-dna', label: 'Delay DNA', icon: FlaskConical },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'models', label: 'Model Intelligence', icon: BrainCircuit },
  { id: 'data-health', label: 'Data Health', icon: ShieldCheck },
  { id: 'alerts', label: 'Alerts', icon: Bell },
];

const BAR_COLORS = ['#3A1014', '#C58C49', '#D99A58', '#56846A', '#B76C45'];

export default function OperationsDashboardPage({
  onBackToPublicPortal,
  onSignOut,
  officialId,
}: OperationsDashboardPageProps) {
  const [activeTab, setActiveTab] = useState<OpsTab>('dashboard');
  const [analyticsRange, setAnalyticsRange] = useState<'7D' | '30D' | '90D'>('30D');

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthMeta, setHealthMeta] = useState<ApiMeta | null>(null);
  const [networkState, setNetworkState] = useState<NetworkStateResponse | null>(null);
  const [bottlenecks, setBottlenecks] = useState<BottleneckItem[]>([]);
  const [alerts, setAlerts] = useState<BackendAlert[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchHealth(),
      fetchNetworkState(),
      fetchBottlenecks(),
      fetchAlerts(),
    ]).then(([hRes, nRes, bRes, aRes]) => {
      if (!active) return;
      setHealth(hRes.data);
      setHealthMeta(hRes.meta);
      setNetworkState(nRes.data);
      setBottlenecks(bRes.data ?? []);
      setAlerts(aRes.data ?? []);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const pressureIdx =
    typeof networkState?.network_pressure_index === 'number'
      ? Math.round(networkState.network_pressure_index)
      : null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-cream via-ivory to-[#EFE3D2] p-3 sm:p-5 lg:p-6">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 min-h-[calc(100vh-48px)]">
        {/* Left Deep Burgundy Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2 rounded-[26px] bg-gradient-to-b from-[#3A1014] to-[#26090C] text-cream p-5 flex flex-col justify-between shadow-[0_24px_56px_-16px_rgba(38,9,12,0.45)]">
          <div>
            <div className="flex items-center gap-3 pb-7 mb-5 border-b border-cream/10">
              <span className="w-10 h-10 rounded-full bg-cream/12 border border-cream/15 text-amber flex items-center justify-center shrink-0">
                <Train className="w-4 h-4 stroke-[1.8]" aria-hidden="true" />
              </span>
              <div className="leading-none">
                <div className="font-display text-[19px] tracking-[0.14em] uppercase text-cream">
                  RAILYATRA
                </div>
                <div className="text-[9.5px] tracking-[0.2em] uppercase text-sand/70 mt-1">
                  Official Portal
                </div>
              </div>
            </div>

            <nav aria-label="Operations Portal Navigation" className="space-y-1.5">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-full text-[13.5px] font-medium transition-all cursor-pointer text-left ${
                      active
                        ? 'bg-cream text-burgundy shadow-[0_8px_20px_-6px_rgba(0,0,0,0.3)]'
                        : 'text-sand/85 hover:bg-cream/10 hover:text-cream'
                    }`}
                  >
                    <Icon className="w-4 h-4 stroke-[1.75] shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="pt-6 mt-6 border-t border-cream/10 space-y-2">
            {officialId && (
              <div className="px-3 pb-1 text-[11px] text-sand/70 tracking-wider uppercase truncate">
                ID: {officialId}
              </div>
            )}
            <button
              type="button"
              onClick={onBackToPublicPortal}
              className="w-full h-10 px-4 rounded-full bg-cream/10 border border-cream/15 text-cream text-[13px] font-medium inline-flex items-center justify-center gap-2 hover:bg-cream/20 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4 stroke-[1.8]" aria-hidden="true" />
              <span>Public Portal</span>
            </button>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                className="w-full h-9 px-4 rounded-full text-sand/80 text-[12px] font-medium inline-flex items-center justify-center gap-2 hover:bg-cream/10 hover:text-cream transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 stroke-[1.8]" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            )}
          </div>
        </aside>

        {/* Right Operations Workspace */}
        <div className="lg:col-span-9 xl:col-span-10 flex flex-col gap-5">
          {/* Top Status Pill Bar */}
          <header className="glass-champagne rounded-[20px] px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3.5 py-1 rounded-full bg-sand/80 text-[11px] uppercase tracking-[0.12em] font-medium text-charcoal">
                Railway Official
              </span>
              <DataStatusBanner meta={healthMeta} compact />
              {health?.model_version && (
                <span className="px-3 py-1 rounded-full bg-ivory-pure/80 border border-outline-warm/60 text-[11px] font-medium text-charcoal">
                  {health.model_version}
                </span>
              )}
            </div>

            <div className="flex items-center gap-3">
              {activeTab === 'analytics' && (
                <div className="inline-flex items-center gap-1.5 mr-2">
                  {(['7D', '30D', '90D'] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setAnalyticsRange(r)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                        analyticsRange === r
                          ? 'bg-burgundy text-cream'
                          : 'bg-ivory-pure/80 border border-outline-warm/60 text-charcoal'
                      }`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              )}
              <button
                type="button"
                onClick={() => setActiveTab('alerts')}
                aria-label="Open operational alerts"
                className="w-9 h-9 rounded-full bg-ivory-pure/85 border border-outline-warm/60 text-burgundy flex items-center justify-center hover:bg-sand/50 transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
              </button>
            </div>
          </header>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col gap-5"
            >
              {activeTab === 'dashboard' ? (
                <>
                  <h1 className="font-display text-[38px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none px-1">
                    Railway Operations
                  </h1>

                  {healthMeta && (healthMeta.status === 'unavailable' || healthMeta.status === 'error') && (
                    <DataStatusBanner meta={healthMeta} />
                  )}

                  {/* 5-Column KPI Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
                    <div className="glass-champagne rounded-[20px] p-5 flex flex-col justify-between gap-3">
                      <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-brown font-medium">
                        Network Pressure
                      </span>
                      <span className="font-display text-[38px] leading-none tabular-nums text-burgundy">
                        {loading ? '—' : pressureIdx != null ? `${pressureIdx}%` : 'N/A'}
                      </span>
                    </div>

                    <div className="glass-champagne rounded-[20px] p-5 flex flex-col justify-between gap-3">
                      <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-brown font-medium">
                        Avg Delay
                      </span>
                      <span className="font-display text-[38px] leading-none tabular-nums text-[#6E1F24]">
                        {loading
                          ? '—'
                          : typeof networkState?.avg_delay_min === 'number'
                            ? `${networkState.avg_delay_min.toFixed(1)}m`
                            : 'N/A'}
                      </span>
                    </div>

                    <div className="glass-champagne rounded-[20px] p-5 flex flex-col justify-between gap-3">
                      <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-brown font-medium">
                        Backend DB
                      </span>
                      <span className="font-display text-[26px] leading-tight text-sage-text uppercase">
                        {loading ? '—' : health?.database || 'OFFLINE'}
                      </span>
                    </div>

                    <div className="glass-champagne rounded-[20px] p-5 flex flex-col justify-between gap-3">
                      <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-brown font-medium">
                        Bottlenecks
                      </span>
                      <span className="font-display text-[38px] leading-none tabular-nums text-burgundy">
                        {loading ? '—' : bottlenecks.length}
                      </span>
                    </div>

                    <div className="glass-champagne rounded-[20px] p-5 flex flex-col justify-between gap-3">
                      <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-brown font-medium">
                        Active Alerts
                      </span>
                      <span className="font-display text-[38px] leading-none tabular-nums text-[#8C5C1A]">
                        {loading ? '—' : alerts.length}
                      </span>
                    </div>
                  </div>

                  {/* Bottlenecks & System Overview */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <section className="lg:col-span-7 glass-champagne rounded-[22px] p-6">
                      <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal mb-5">
                        Top Network Bottlenecks
                      </h2>
                      {loading ? (
                        <p className="text-[14px] text-muted-brown">Loading bottlenecks from backend…</p>
                      ) : bottlenecks.length === 0 ? (
                        <p className="text-[14px] text-muted-brown">
                          No bottleneck records available in the active backend data mode.
                        </p>
                      ) : (
                        <div className="h-[190px] flex items-end justify-around gap-3 pt-4 px-2">
                          {bottlenecks.slice(0, 5).map((b, idx) => {
                            const val =
                              typeof b.pressure_score === 'number'
                                ? Math.min(100, Math.max(15, b.pressure_score))
                                : typeof b.congestion_index === 'number'
                                  ? Math.min(100, Math.max(15, b.congestion_index * 100))
                                  : 45;
                            const label = b.section_id || b.from_station || `S${idx + 1}`;
                            return (
                              <div
                                key={`${label}-${idx}`}
                                className="flex-1 flex flex-col items-center gap-2 h-full justify-end"
                              >
                                <motion.div
                                  initial={{ scaleY: 0 }}
                                  animate={{ scaleY: 1 }}
                                  transition={{ duration: 0.7, delay: idx * 0.08 }}
                                  style={{
                                    height: `${val}%`,
                                    backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
                                    transformOrigin: 'bottom center',
                                  }}
                                  className="w-full max-w-[46px] rounded-t-[8px] rounded-b-[4px]"
                                />
                                <span className="text-[10.5px] font-medium text-muted-brown uppercase truncate max-w-[80px]">
                                  {label.replace('SEC_', '')}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>

                    <section className="lg:col-span-5 glass-champagne rounded-[22px] p-6">
                      <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal mb-4">
                        System Overview
                      </h2>
                      <div className="grid grid-cols-2 gap-y-4 gap-x-4 text-[13.5px]">
                        <div>
                          <span className="block text-[11.5px] text-muted-brown">Backend API</span>
                          <span className="font-medium text-charcoal">
                            {health ? 'Connected' : 'Unreachable'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11.5px] text-muted-brown">Data Mode</span>
                          <span className="font-medium text-charcoal uppercase">
                            {health?.data_mode || 'unknown'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11.5px] text-muted-brown">Model Loaded</span>
                          <span className="font-medium text-charcoal">
                            {health?.model_loaded ? 'Yes' : 'No'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11.5px] text-muted-brown">Digital Twin</span>
                          <span className="font-medium text-sage-text">
                            {health?.digital_twin_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11.5px] text-muted-brown">Live Feed</span>
                          <span className="font-medium text-charcoal">
                            {health?.live_feed_configured ? 'Configured' : 'Not Configured'}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[11.5px] text-muted-brown">Version</span>
                          <span className="font-medium text-charcoal">
                            {health?.version || '—'}
                          </span>
                        </div>
                      </div>
                    </section>
                  </div>

                  {/* Recent Alerts */}
                  <section className="glass-champagne rounded-[22px] p-6">
                    <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal mb-4">
                      Recent Operational Alerts
                    </h2>
                    {alerts.length === 0 ? (
                      <p className="text-[14px] text-muted-brown">
                        No active alerts returned by `/api/v1/alerts/`.
                      </p>
                    ) : (
                      <div className="divide-y divide-outline-warm/45">
                        {alerts.slice(0, 4).map((alert) => (
                          <div
                            key={alert.id}
                            className="py-3.5 flex items-center justify-between gap-4"
                          >
                            <span className="text-[14.5px] font-medium text-charcoal">
                              {alert.title}
                            </span>
                            <span
                              className={`px-3 py-1 rounded-full text-[11px] tracking-[0.12em] uppercase font-medium shrink-0 ${
                                (alert.risk_level || '').toLowerCase() === 'critical' ||
                                (alert.risk_level || '').toLowerCase() === 'high'
                                  ? 'bg-[#F7E4E3] text-[#6B211E]'
                                  : 'bg-[#F9EEDB] text-[#6B4810]'
                              }`}
                            >
                              {alert.risk_level}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              ) : activeTab === 'delay-dna' ? (
                <DelayDnaView />
              ) : activeTab === 'analytics' ? (
                <AnalyticsReportsView range={analyticsRange} />
              ) : activeTab === 'models' ? (
                <ModelIntelligenceView />
              ) : activeTab === 'data-health' ? (
                <DataHealthView />
              ) : (
                <TechnicalAlertsView />
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
