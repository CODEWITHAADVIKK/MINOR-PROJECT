import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle2 } from 'lucide-react';
import { fetchAlerts, type ApiMeta, type BackendAlert } from '../../services/api';
import DataStatusBanner from '../DataStatusBanner';

type AlertFilter = 'active' | 'resolved' | 'critical' | 'warning';

const TABS: { id: AlertFilter; label: string }[] = [
  { id: 'active', label: 'Active' },
  { id: 'resolved', label: 'Resolved' },
  { id: 'critical', label: 'Critical' },
  { id: 'warning', label: 'Warning' },
];

export default function TechnicalAlertsView() {
  const [filter, setFilter] = useState<AlertFilter>('active');
  const [alerts, setAlerts] = useState<BackendAlert[]>([]);
  const [resolvedIds, setResolvedIds] = useState<number[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<BackendAlert | null>(null);

  useEffect(() => {
    let active = true;
    fetchAlerts().then((res) => {
      if (!active) return;
      setAlerts(res.data ?? []);
      setMeta(res.meta);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const toggleResolved = (id: number) => {
    setResolvedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
  };

  const visible = alerts.filter((a) => {
    const isResolved = resolvedIds.includes(a.id);
    const level = (a.risk_level || '').toLowerCase();
    if (filter === 'active') return !isResolved;
    if (filter === 'resolved') return isResolved;
    if (filter === 'critical') return !isResolved && (level === 'critical' || level === 'high');
    return !isResolved && (level === 'warning' || level === 'medium' || level === 'moderate');
  });

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <h1 className="font-display text-[38px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none">
          Operational Intelligence Alerts
        </h1>
        <DataStatusBanner meta={meta} compact />
      </div>

      {meta && (meta.status === 'unavailable' || meta.status === 'error') && (
        <DataStatusBanner meta={meta} />
      )}

      {/* Filter Pill Bar */}
      <div
        role="tablist"
        aria-label="Filter operational alerts"
        className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full glass-champagne w-fit"
      >
        {TABS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={`relative px-5 py-1.5 rounded-full font-display text-[12.5px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                active ? 'text-cream' : 'text-muted-brown hover:text-burgundy'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="tech-alerts-tab-pill"
                  className="absolute inset-0 rounded-full bg-burgundy"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="glass-champagne rounded-[22px] p-10 text-center text-[14px] text-muted-brown">
          Loading alerts from backend…
        </div>
      ) : visible.length === 0 ? (
        <div className="glass-champagne rounded-[22px] p-10 text-center">
          <CheckCircle2 className="w-8 h-8 text-sage mx-auto mb-2.5" aria-hidden="true" />
          <p className="text-[14.5px] text-muted-brown">No alerts in this view.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {visible.map((alert) => {
            const isResolved = resolvedIds.includes(alert.id);
            const level = (alert.risk_level || 'INFO').toUpperCase();
            const isCrit = level === 'CRITICAL' || level === 'HIGH';
            const badgeCls = isCrit
              ? 'bg-[#F7E4E3] text-[#6B211E]'
              : 'bg-[#F9EEDB] text-[#6B4810]';

            return (
              <motion.article
                key={alert.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-champagne rounded-[22px] p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className={`px-3 py-0.5 rounded-full text-[11px] tracking-[0.1em] font-medium ${badgeCls}`}>
                      {level}
                    </span>
                    <h2 className="text-[15.5px] font-medium text-charcoal">{alert.title}</h2>
                  </div>
                  <p className="text-[13.5px] text-muted-brown mt-2 leading-relaxed">
                    {alert.message}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setSelected(alert)}
                    className="h-9 px-5 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-charcoal font-display text-[12px] tracking-[0.1em] uppercase hover:bg-sand/50 transition-colors cursor-pointer"
                  >
                    View Details
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleResolved(alert.id)}
                    className="h-9 px-5 rounded-full bg-burgundy text-cream font-display text-[12px] tracking-[0.12em] uppercase hover:bg-wine transition-all cursor-pointer"
                  >
                    {isResolved ? 'Reopen' : 'Mark Resolved'}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-charcoal/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelected(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md rounded-[24px] glass-champagne-strong p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.14em] text-gold font-medium">
                    {selected.alert_type} • {selected.target_id}
                  </span>
                  <h3 className="font-display text-[22px] uppercase text-burgundy mt-0.5 leading-tight">
                    {selected.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="w-8 h-8 rounded-full bg-cream border border-outline-warm/60 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[13.5px] text-muted-brown mt-4 leading-relaxed">
                {selected.message}
              </p>
              <div className="mt-4 pt-3 border-t border-outline-warm/45 flex items-center justify-between text-[12.5px] text-charcoal">
                <span>Probability: {Math.round(selected.probability * 100)}%</span>
                <span>Confidence: {Math.round(selected.confidence * 100)}%</span>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="mt-5 w-full h-10 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-wine cursor-pointer"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
