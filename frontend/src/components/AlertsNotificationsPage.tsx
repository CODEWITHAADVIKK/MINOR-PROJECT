import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { fetchAlerts, type ApiMeta, type BackendAlert } from '../services/api';
import DataStatusBanner from './DataStatusBanner';

type Severity = 'all' | 'critical' | 'warning' | 'info';

const FILTERS: { id: Severity; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'critical', label: 'Critical' },
  { id: 'warning', label: 'Warning' },
  { id: 'info', label: 'Information' },
];

export default function AlertsNotificationsPage() {
  const [filter, setFilter] = useState<Severity>('all');
  const [alerts, setAlerts] = useState<BackendAlert[]>([]);
  const [readIds, setReadIds] = useState<number[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);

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

  const markAllRead = () => setReadIds(alerts.map((a) => a.id));

  const visibleAlerts = alerts.filter((a) => {
    if (filter === 'all') return true;
    const lvl = (a.risk_level || '').toLowerCase();
    if (filter === 'critical') return lvl === 'critical' || lvl === 'high';
    if (filter === 'warning') return lvl === 'warning' || lvl === 'medium' || lvl === 'moderate';
    return lvl === 'info' || lvl === 'low' || lvl === 'information';
  });

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-display text-[38px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none"
            >
              Journey Updates
            </motion.h1>
            <p className="text-[14.5px] text-muted-brown mt-2">
              Live advisories from `/api/v1/alerts/`.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <DataStatusBanner meta={meta} compact />
            <button
              type="button"
              onClick={markAllRead}
              className="h-9 px-5 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[12px] uppercase tracking-[0.1em] font-medium text-charcoal hover:bg-sand/50 transition-colors cursor-pointer"
            >
              Mark All Read
            </button>
          </div>
        </div>

        {meta && (meta.status === 'unavailable' || meta.status === 'error') && (
          <div className="mb-6">
            <DataStatusBanner meta={meta} />
          </div>
        )}

        <div
          role="tablist"
          aria-label="Filter notifications by severity"
          className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full glass-champagne mb-7"
        >
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`relative px-5 py-1.5 rounded-full font-display text-[12.5px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                  active ? 'text-cream' : 'text-muted-brown hover:text-burgundy'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="alerts-filter-pill"
                    className="absolute inset-0 rounded-full bg-burgundy"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{f.label}</span>
              </button>
            );
          })}
        </div>

        {loading ? (
          <div className="glass-champagne rounded-[22px] p-10 text-center text-[14px] text-muted-brown">
            Loading alerts from backend…
          </div>
        ) : visibleAlerts.length === 0 ? (
          <div className="glass-champagne rounded-[22px] p-10 text-center text-[14.5px] text-muted-brown">
            No alerts returned for this filter in the current data mode.
          </div>
        ) : (
          <div className="space-y-4">
            {visibleAlerts.map((alert, idx) => {
              const lvl = (alert.risk_level || 'info').toLowerCase();
              const isCrit = lvl === 'critical' || lvl === 'high';
              const isWarn = lvl === 'warning' || lvl === 'medium' || lvl === 'moderate';
              const isRead = readIds.includes(alert.id);
              const Icon = isCrit ? AlertCircle : isWarn ? AlertTriangle : Info;
              const iconWrap = isCrit
                ? 'bg-[#F7E4E3] text-[#B94D48]'
                : isWarn
                  ? 'bg-[#F9EEDB] text-[#B57B1B]'
                  : 'bg-sand/75 text-charcoal';
              const badgeCls = isCrit
                ? 'bg-[#F7E4E3] text-[#6B211E]'
                : isWarn
                  ? 'bg-[#F9EEDB] text-[#6B4810]'
                  : 'bg-sand/70 text-charcoal';

              return (
                <motion.article
                  key={alert.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.04 }}
                  className={`glass-champagne rounded-[22px] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-opacity ${
                    isRead ? 'opacity-70' : 'opacity-100'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <span className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${iconWrap}`}>
                      <Icon className="w-[18px] h-[18px] stroke-[1.8]" aria-hidden="true" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-display text-[19px] uppercase tracking-[0.03em] text-charcoal font-normal">
                          {alert.title}
                        </h2>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] tracking-[0.12em] font-medium uppercase ${badgeCls}`}>
                          {alert.risk_level}
                        </span>
                      </div>
                      <p className="text-[13.5px] text-muted-brown mt-1">{alert.message}</p>
                    </div>
                  </div>

                  <span className="text-[12.5px] text-outline-soft shrink-0 pl-14 sm:pl-0">
                    {isRead ? 'Read' : alert.timestamp ? new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Active'}
                  </span>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
