import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { fetchDataHealth, type ApiMeta, type DataHealthResponse } from '../../services/api';
import DataStatusBanner from '../DataStatusBanner';

export default function DataHealthView() {
  const [health, setHealth] = useState<DataHealthResponse | null>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchDataHealth().then((res) => {
      if (!active) return;
      setHealth(res.data);
      setMeta(res.meta);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const m = health?.metrics ?? {};
  const a = health?.anomalies_detected ?? {};
  const totalAnomalies = Object.values(a).reduce((sum, v) => sum + (Number(v) || 0), 0);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <h1 className="font-display text-[38px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none">
          Data Integrity &amp; Health
        </h1>
        <DataStatusBanner meta={meta} compact />
      </div>

      {meta && (meta.status === 'unavailable' || meta.status === 'error') && (
        <DataStatusBanner meta={meta} />
      )}

      {/* 3x2 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            Quality Score
          </span>
          <div className="font-display text-[34px] leading-tight mt-2 tabular-nums text-sage-text">
            {loading ? '—' : health?.quality_score != null ? `${health.quality_score.toFixed(1)}%` : 'N/A'}
          </div>
        </div>

        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            Rows Ingested
          </span>
          <div className="font-display text-[34px] leading-tight mt-2 tabular-nums text-burgundy">
            {loading ? '—' : health?.total_rows_ingested != null ? health.total_rows_ingested.toLocaleString() : '0'}
          </div>
        </div>

        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            Data Completeness
          </span>
          <div className="font-display text-[34px] leading-tight mt-2 tabular-nums text-sage-text">
            {loading
              ? '—'
              : m.completeness != null
                ? `${m.completeness.toFixed(1)}%`
                : m.completeness_pct != null
                  ? `${m.completeness_pct.toFixed(1)}%`
                  : 'N/A'}
          </div>
        </div>

        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            Quality Status
          </span>
          <div className="font-display text-[30px] leading-tight mt-2 uppercase text-burgundy">
            {loading ? '—' : health?.quality_status || 'UNAVAILABLE'}
          </div>
        </div>

        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            Data Age
          </span>
          <div className="font-display text-[34px] leading-tight mt-2 tabular-nums text-charcoal">
            {loading ? '—' : meta?.ageSeconds != null ? `${Math.round(meta.ageSeconds)}s` : 'N/A'}
          </div>
        </div>

        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            Anomalies Detected
          </span>
          <div className="font-display text-[34px] leading-tight mt-2 tabular-nums text-[#8C5C1A]">
            {loading ? '—' : totalAnomalies}
          </div>
        </div>
      </div>

      {/* Data Quality Breakdown */}
      <section className="glass-champagne rounded-[22px] p-6 sm:p-7">
        <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal mb-5">
          Data Quality Metrics
        </h2>
        {loading ? (
          <p className="text-[14px] text-muted-brown">Evaluating data quality from backend…</p>
        ) : Object.keys(m).length === 0 ? (
          <p className="text-[14px] text-muted-brown">
            No backend quality metrics available in current data mode.
          </p>
        ) : (
          <div className="space-y-4">
            {Object.entries(m).map(([key, val], idx) => (
              <div key={key}>
                <div className="flex items-center justify-between text-[13.5px] mb-1.5">
                  <span className="text-charcoal font-medium capitalize">
                    {key.replace(/_/g, ' ')}
                  </span>
                  <span className="font-medium tabular-nums text-sage-text">
                    {typeof val === 'number' ? val.toFixed(1) : String(val)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-sand/70 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: Math.min(1, Math.max(0, Number(val) / 100)) }}
                    transition={{ duration: 0.7, delay: idx * 0.06 }}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full w-full rounded-full bg-sage"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
