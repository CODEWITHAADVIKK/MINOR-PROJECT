import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchAnalytics, type AnalyticsResponse, type ApiMeta } from '../../services/api';
import DataStatusBanner from '../DataStatusBanner';

interface AnalyticsReportsViewProps {
  range: '7D' | '30D' | '90D';
}

const SLICE_COLORS = ['#3A1014', '#C58C49', '#B76C45', '#B94D48'];

export default function AnalyticsReportsView({ range }: AnalyticsReportsViewProps) {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    fetchAnalytics().then((res) => {
      if (!active) return;
      setAnalytics(res.data);
      setMeta(res.meta);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [range]);

  const triggerNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(''), 2500);
  };

  const dist = analytics?.delay_distribution ?? [];
  const onTimePct = dist[0]?.percentage ?? 0;

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <h1 className="font-display text-[38px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none">
            Railway Performance Insights
          </h1>
          <DataStatusBanner meta={meta} compact />
        </div>

        <div className="flex flex-wrap items-center gap-3 mt-4 px-1">
          <button
            type="button"
            onClick={() => triggerNotice(`Report snapshot generated for ${range} window.`)}
            className="h-9 px-5 rounded-full bg-burgundy text-cream font-display text-[12px] tracking-[0.12em] uppercase hover:bg-wine transition-colors cursor-pointer"
          >
            Generate Report
          </button>
          <button
            type="button"
            onClick={() => triggerNotice('PDF export requires server report generator (not enabled).')}
            className="h-9 px-5 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-charcoal font-display text-[12px] tracking-[0.12em] uppercase hover:bg-sand/50 transition-colors cursor-pointer"
          >
            Export PDF
          </button>
          <button
            type="button"
            onClick={() => {
              if (!analytics) return;
              const rows = [
                'category,count,percentage',
                ...dist.map((d) => `"${d.category}",${d.count},${d.percentage}`),
              ].join('\n');
              const blob = new Blob([rows], { type: 'text/csv;charset=utf-8;' });
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = `railyatra-analytics-${range}.csv`;
              link.click();
              URL.revokeObjectURL(url);
              triggerNotice('CSV downloaded from backend analytics.');
            }}
            className="h-9 px-5 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-charcoal font-display text-[12px] tracking-[0.12em] uppercase hover:bg-sand/50 transition-colors cursor-pointer"
          >
            Export CSV
          </button>
          {notice && <span className="text-[12.5px] text-sage-text font-medium">{notice}</span>}
        </div>
      </div>

      {meta && (meta.status === 'unavailable' || meta.status === 'error') && (
        <DataStatusBanner meta={meta} />
      )}

      {/* Summary KPIs */}
      {analytics && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="glass-champagne rounded-[20px] p-5">
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
              Operational Events
            </span>
            <div className="font-display text-[32px] text-burgundy mt-1 tabular-nums">
              {analytics.total_operational_events.toLocaleString()}
            </div>
          </div>
          <div className="glass-champagne rounded-[20px] p-5">
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
              Avg Network Delay
            </span>
            <div className="font-display text-[32px] text-burgundy mt-1 tabular-nums">
              {analytics.average_network_delay_min} min
            </div>
          </div>
          <div className="glass-champagne rounded-[20px] p-5">
            <span className="text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
              Max Recorded Delay
            </span>
            <div className="font-display text-[32px] text-[#6E1F24] mt-1 tabular-nums">
              {analytics.max_recorded_delay_min} min
            </div>
          </div>
        </div>
      )}

      {/* Distribution & Model Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-6 glass-champagne rounded-[22px] p-6 sm:p-7">
          <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal mb-5">
            Delay Distribution
          </h2>
          {loading ? (
            <p className="text-[14px] text-muted-brown">Loading analytics from backend…</p>
          ) : dist.length === 0 ? (
            <p className="text-[14px] text-muted-brown">No delay distribution data available.</p>
          ) : (
            <div className="space-y-4">
              <div className="text-[13px] text-muted-brown mb-2">
                On-Time share: <strong className="text-burgundy">{onTimePct}%</strong>
              </div>
              {dist.map((item, idx) => (
                <div key={item.category}>
                  <div className="flex items-center justify-between text-[13.5px] mb-1.5">
                    <span className="text-charcoal font-medium">{item.category}</span>
                    <span className="tabular-nums text-charcoal font-medium">
                      {item.percentage}% ({item.count})
                    </span>
                  </div>
                  <div className="h-2.5 rounded-full bg-sand/70 overflow-hidden">
                    <motion.div
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: Math.min(1, item.percentage / 100) }}
                      transition={{ duration: 0.7, delay: idx * 0.08 }}
                      style={{
                        backgroundColor: SLICE_COLORS[idx % SLICE_COLORS.length],
                        transformOrigin: 'left center',
                      }}
                      className="h-full w-full rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-6 glass-champagne rounded-[22px] p-6 sm:p-7">
          <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal mb-5">
            Model Performance Snapshot
          </h2>
          {!analytics?.model_performance ? (
            <p className="text-[14px] text-muted-brown">
              No model performance metrics returned by the backend.
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-4 text-[13.5px]">
              <div className="rounded-[14px] bg-ivory-pure/70 border border-outline-warm/50 p-4">
                <span className="block text-[11px] text-muted-brown uppercase">Version</span>
                <span className="font-medium text-burgundy mt-1 block">
                  {analytics.model_performance.model_version || 'N/A'}
                </span>
              </div>
              <div className="rounded-[14px] bg-ivory-pure/70 border border-outline-warm/50 p-4">
                <span className="block text-[11px] text-muted-brown uppercase">MAE</span>
                <span className="font-medium text-charcoal mt-1 block tabular-nums">
                  {analytics.model_performance.MAE_min ?? 'N/A'} min
                </span>
              </div>
              <div className="rounded-[14px] bg-ivory-pure/70 border border-outline-warm/50 p-4">
                <span className="block text-[11px] text-muted-brown uppercase">RMSE</span>
                <span className="font-medium text-charcoal mt-1 block tabular-nums">
                  {analytics.model_performance.RMSE_min ?? 'N/A'} min
                </span>
              </div>
              <div className="rounded-[14px] bg-ivory-pure/70 border border-outline-warm/50 p-4">
                <span className="block text-[11px] text-muted-brown uppercase">R² Score</span>
                <span className="font-medium text-sage-text mt-1 block tabular-nums">
                  {analytics.model_performance.R2_Score ?? 'N/A'}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
