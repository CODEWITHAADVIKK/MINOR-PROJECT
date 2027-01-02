import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Loader2 } from 'lucide-react';
import {
  fetchTrains,
  fetchTrainPrediction,
  type ApiMeta,
  type BackendTrain,
  type TrainPredictionResponse,
} from '../services/api';
import DataStatusBanner from './DataStatusBanner';

interface AIEtaPredictionPageProps {
  onWhyThisEta: () => void;
}

export default function AIEtaPredictionPage({ onWhyThisEta }: AIEtaPredictionPageProps) {
  const [trains, setTrains] = useState<BackendTrain[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [prediction, setPrediction] = useState<TrainPredictionResponse | null>(null);
  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetchTrains().then((res) => {
      if (!active) return;
      const list = res.data ?? [];
      setTrains(list);
      setMeta(res.meta);
      if (list[0]) {
        setSelectedId(list[0].train_id);
        fetchTrainPrediction(list[0].train_id).then((predRes) => {
          if (!active) return;
          setPrediction(predRes.data);
          setMeta(predRes.meta);
        });
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handlePredict = async () => {
    if (!selectedId) return;
    setLoading(true);
    const res = await fetchTrainPrediction(selectedId);
    setPrediction(res.data);
    setMeta(res.meta);
    setLoading(false);
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-display text-[38px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none"
            >
              Precision In Every Prediction
            </motion.h1>
            <p className="text-[14.5px] text-muted-brown mt-2">
              Live AI arrival predictions and uncertainty intervals from `/api/v1/predictions/`.
            </p>
          </div>
          <DataStatusBanner meta={meta} compact />
        </div>

        {meta && (meta.status === 'unavailable' || meta.status === 'error') && (
          <div className="mb-6">
            <DataStatusBanner meta={meta} />
          </div>
        )}

        <div className="glass-champagne rounded-[22px] p-4 sm:p-5 mb-7 flex flex-col md:flex-row md:items-end gap-4">
          <div className="flex-1">
            <label
              htmlFor="eta-train-select"
              className="block text-[11px] uppercase tracking-[0.16em] text-muted-brown font-medium mb-1.5"
            >
              Select Train
            </label>
            <div className="relative">
              <select
                id="eta-train-select"
                value={selectedId}
                onChange={(e) => setSelectedId(e.target.value)}
                disabled={trains.length === 0}
                className="w-full h-11 pl-4 pr-10 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal appearance-none focus:border-burgundy/60 focus:outline-none disabled:opacity-60 cursor-pointer"
              >
                {trains.length === 0 ? (
                  <option value="">No trains available</option>
                ) : (
                  trains.map((t) => (
                    <option key={t.train_id} value={t.train_id}>
                      {t.train_id} {t.train_name}
                    </option>
                  ))
                )}
              </select>
              <ChevronDown className="w-4 h-4 text-muted-brown absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handlePredict}
              disabled={loading || !selectedId}
              className="h-11 px-7 rounded-full bg-burgundy text-cream font-display text-[13px] tracking-[0.12em] uppercase inline-flex items-center gap-2 hover:bg-wine disabled:opacity-60 cursor-pointer"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Predict ETA</span>
            </button>
            <button
              type="button"
              onClick={onWhyThisEta}
              className="h-11 px-6 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-burgundy font-display text-[13px] tracking-[0.12em] uppercase hover:bg-sand/50 cursor-pointer"
            >
              Why This ETA?
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <section className="lg:col-span-5 glass-champagne rounded-[24px] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <span className="text-[11px] uppercase tracking-[0.16em] text-gold font-medium">
                Forecast Output
              </span>
              <div className="font-display text-[48px] text-burgundy leading-none mt-2 tabular-nums">
                {prediction ? `${prediction.ai_predicted_destination_eta} IST` : '—'}
              </div>
              <p className="text-[13.5px] text-muted-brown mt-2">
                {prediction
                  ? `Predicted Delay: +${prediction.ai_predicted_delay_min.toFixed(1)} min • Current: ${prediction.current_station}`
                  : 'Waiting for backend prediction response.'}
              </p>
            </div>

            {prediction && (
              <div className="pt-5 border-t border-outline-warm/45 space-y-3 text-[14px]">
                <div className="flex items-center justify-between">
                  <span className="text-muted-brown">Confidence</span>
                  <span className="font-medium text-charcoal tabular-nums">
                    {prediction.confidence_score.toFixed(0)}%
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-brown">80% Interval</span>
                  <span className="font-medium text-charcoal tabular-nums">
                    {prediction.lower_bound_80_eta} – {prediction.upper_bound_80_eta}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-brown">95% Interval</span>
                  <span className="font-medium text-charcoal tabular-nums">
                    {prediction.lower_bound_95_eta} – {prediction.upper_bound_95_eta}
                  </span>
                </div>
              </div>
            )}
          </section>

          <section className="lg:col-span-7 glass-champagne rounded-[24px] p-6 sm:p-7">
            <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal mb-4">
              Explainability &amp; Narrative
            </h2>
            {!prediction ? (
              <p className="text-[14px] text-muted-brown">
                Select a train in demo or live mode to load its AI arrival narrative and feature
                attributions.
              </p>
            ) : (
              <div className="space-y-5">
                <p className="text-[14px] text-charcoal leading-relaxed">
                  {prediction.ai_story_narrative}
                </p>
                <div className="space-y-3 pt-3 border-t border-outline-warm/45">
                  {prediction.explainability.slice(0, 5).map((item) => (
                    <div key={item.feature} className="flex items-center justify-between text-[13.5px]">
                      <span className="text-muted-brown">{item.feature}</span>
                      <span
                        className={`font-medium tabular-nums ${
                          item.impact_min > 0 ? 'text-[#8E4B16]' : 'text-sage-text'
                        }`}
                      >
                        {item.impact_min > 0 ? '+' : ''}
                        {item.impact_min.toFixed(1)} min
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
