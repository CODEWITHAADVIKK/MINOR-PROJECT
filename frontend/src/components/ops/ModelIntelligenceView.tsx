import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  fetchModelInfo,
  fetchModelMetrics,
  fetchFeatureImportance,
  fetchCalibrationCurve,
  type ApiMeta,
  type ModelInfoResponse,
  type ModelMetricsResponse,
  type CalibrationPoint,
} from '../../services/api';
import DataStatusBanner from '../DataStatusBanner';

const BAR_COLORS = ['#3A1014', '#C58C49', '#B76C45', '#D99A58', '#56846A', '#8A766E'];

export default function ModelIntelligenceView() {
  const [info, setInfo] = useState<ModelInfoResponse | null>(null);
  const [metrics, setMetrics] = useState<ModelMetricsResponse | null>(null);
  const [importances, setImportances] = useState<Record<string, number>>({});
  const [calibration, setCalibration] = useState<CalibrationPoint[]>([]);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.all([
      fetchModelInfo(),
      fetchModelMetrics(),
      fetchFeatureImportance(),
      fetchCalibrationCurve(),
    ]).then(([infoRes, metRes, impRes, calRes]) => {
      if (!active) return;
      setInfo(infoRes.data);
      setMetrics(metRes.data);
      setImportances(impRes.data ?? {});
      setCalibration(calRes.data ?? []);
      setMeta(infoRes.meta);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const topFeatures = Object.entries(importances)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3 px-1">
        <h1 className="font-display text-[38px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none">
          Inside The Intelligence Engine
        </h1>
        <DataStatusBanner meta={meta} compact />
      </div>

      {meta && (meta.status === 'unavailable' || meta.status === 'error') && (
        <DataStatusBanner meta={meta} />
      )}

      {/* 4-Column Model Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            Model Version
          </span>
          <div className="font-display text-[26px] sm:text-[28px] leading-tight mt-2 text-burgundy break-words">
            {loading ? '—' : info?.model_version || metrics?.model_version || 'Unavailable'}
          </div>
        </div>

        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            MAE
          </span>
          <div className="font-display text-[32px] leading-tight mt-2 tabular-nums text-burgundy">
            {loading ? '—' : metrics?.MAE != null ? `${metrics.MAE.toFixed(1)} MIN` : 'N/A'}
          </div>
        </div>

        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            RMSE
          </span>
          <div className="font-display text-[32px] leading-tight mt-2 tabular-nums text-burgundy">
            {loading ? '—' : metrics?.RMSE != null ? `${metrics.RMSE.toFixed(1)} MIN` : 'N/A'}
          </div>
        </div>

        <div className="glass-champagne rounded-[20px] p-5 sm:p-6">
          <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium">
            R² Score
          </span>
          <div className="font-display text-[32px] leading-tight mt-2 tabular-nums text-sage-text">
            {loading ? '—' : metrics?.R2_Score != null ? metrics.R2_Score.toFixed(2) : 'N/A'}
          </div>
        </div>
      </div>

      {/* Feature Importance Card */}
      <section className="glass-champagne rounded-[22px] p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal">
            Feature Importance
          </h2>
          {info?.features_count != null && (
            <span className="text-[12px] text-muted-brown">{info.features_count} features</span>
          )}
        </div>

        {loading ? (
          <p className="text-[14px] text-muted-brown">Loading model feature importances…</p>
        ) : topFeatures.length === 0 ? (
          <p className="text-[14px] text-muted-brown">
            No feature importances available for the current backend data mode.
          </p>
        ) : (
          <div className="space-y-5">
            {topFeatures.map(([name, weight], idx) => (
              <div key={name}>
                <div className="flex items-center justify-between gap-4 text-[14px] mb-1.5">
                  <span className="text-charcoal font-medium">{name.replace(/_/g, ' ')}</span>
                  <span className="text-charcoal font-medium tabular-nums shrink-0">
                    {weight.toFixed(2)}
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-sand/70 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: Math.min(1, weight) }}
                    transition={{
                      duration: 0.75,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{
                      backgroundColor: BAR_COLORS[idx % BAR_COLORS.length],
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

      {/* Calibration Summary */}
      {calibration.length > 0 && (
        <section className="glass-champagne rounded-[22px] p-6 sm:p-7">
          <h2 className="font-display text-[22px] uppercase tracking-[0.02em] text-burgundy font-normal mb-4">
            Interval Calibration Curve
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {calibration.map((pt) => (
              <div
                key={pt.nominal_confidence}
                className="rounded-[14px] bg-ivory-pure/70 border border-outline-warm/50 p-3.5 text-center"
              >
                <div className="text-[11px] uppercase tracking-wider text-muted-brown">
                  Nominal {pt.nominal_confidence}%
                </div>
                <div className="font-display text-[22px] text-burgundy mt-1 tabular-nums">
                  {pt.observed_coverage.toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
