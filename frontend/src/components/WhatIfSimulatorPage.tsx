import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown, Loader2 } from 'lucide-react';
import {
  fetchTrains,
  runWhatIfSimulation,
  type ApiMeta,
  type BackendTrain,
  type WhatIfResponse,
} from '../services/api';
import DataStatusBanner from './DataStatusBanner';

const CONGESTION_OPTIONS = [
  { id: '0.2', label: 'Low Congestion (0.20)', value: 0.2 },
  { id: '0.45', label: 'Moderate Congestion (0.45)', value: 0.45 },
  { id: '0.75', label: 'High Congestion (0.75)', value: 0.75 },
];

export default function WhatIfSimulatorPage() {
  const [trains, setTrains] = useState<BackendTrain[]>([]);
  const [trainId, setTrainId] = useState('');
  const [dwellReductionMin, setDwellReductionMin] = useState(3);
  const [congestionValue, setCongestionValue] = useState(0.45);
  const [clearConflict, setClearConflict] = useState(true);
  const [priorityBoost, setPriorityBoost] = useState(1);

  const [meta, setMeta] = useState<ApiMeta | null>(null);
  const [result, setResult] = useState<WhatIfResponse | null>(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    let active = true;
    fetchTrains().then((res) => {
      if (!active) return;
      const list = res.data ?? [];
      setTrains(list);
      setMeta(res.meta);
      if (list[0]) setTrainId(list[0].train_id);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleRun = async () => {
    if (!trainId) return;
    setRunning(true);
    const res = await runWhatIfSimulation({
      train_id: trainId,
      priority_boost: priorityBoost,
      dwell_reduction_min: dwellReductionMin,
      congestion_override: congestionValue,
      clear_preceding_conflict: clearConflict,
    });
    setMeta(res.meta);
    setResult(res.data);
    setRunning(false);
  };

  const handleReset = () => {
    setDwellReductionMin(3);
    setCongestionValue(0.45);
    setPriorityBoost(1);
    setClearConflict(true);
    setResult(null);
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-display text-[38px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none"
            >
              Explore What Could Be
            </motion.h1>
            <p className="text-[14.5px] text-muted-brown mt-2">
              Connected to backend counterfactual simulation engine (`POST /api/v1/what-if/`).
            </p>
          </div>
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-[#F9EEDB] border border-amber/40 text-[11px] tracking-[0.1em] uppercase font-medium text-[#6B4810]">
            Simulated Output — Not a Live Operational Change
          </span>
        </div>

        {meta && (meta.status === 'unavailable' || meta.status === 'error') && (
          <div className="mb-6">
            <DataStatusBanner meta={meta} />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Controls */}
          <section className="lg:col-span-6 glass-champagne rounded-[24px] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="sim-train"
                  className="block text-[11px] uppercase tracking-[0.16em] text-muted-brown font-medium mb-2"
                >
                  Target Train
                </label>
                <div className="relative">
                  <select
                    id="sim-train"
                    value={trainId}
                    onChange={(e) => setTrainId(e.target.value)}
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

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="dwell-slider"
                    className="text-[11px] uppercase tracking-[0.16em] text-muted-brown font-medium"
                  >
                    Dwell Reduction (min)
                  </label>
                  <span className="text-[13px] font-medium text-burgundy tabular-nums">
                    {dwellReductionMin} min
                  </span>
                </div>
                <input
                  id="dwell-slider"
                  type="range"
                  min={0}
                  max={10}
                  step={1}
                  value={dwellReductionMin}
                  onChange={(e) => setDwellReductionMin(Number(e.target.value))}
                  className="w-full accent-[#3A1014] cursor-pointer"
                />
              </div>

              <div>
                <label
                  htmlFor="sim-congestion"
                  className="block text-[11px] uppercase tracking-[0.16em] text-muted-brown font-medium mb-2"
                >
                  Corridor Congestion Override
                </label>
                <div className="relative">
                  <select
                    id="sim-congestion"
                    value={String(congestionValue)}
                    onChange={(e) => setCongestionValue(Number(e.target.value))}
                    className="w-full h-11 pl-4 pr-10 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal appearance-none focus:border-burgundy/60 focus:outline-none cursor-pointer"
                  >
                    {CONGESTION_OPTIONS.map((c) => (
                      <option key={c.id} value={c.value}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-muted-brown absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-[13.5px] text-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={clearConflict}
                  onChange={(e) => setClearConflict(e.target.checked)}
                  className="accent-[#3A1014] w-4 h-4"
                />
                <span>Clear preceding train conflict</span>
              </label>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleReset}
                className="h-11 px-6 rounded-full bg-sand/70 border border-outline-warm/60 text-burgundy font-display text-[13px] tracking-[0.12em] uppercase hover:bg-sand transition-colors cursor-pointer"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={handleRun}
                disabled={running || !trainId}
                className="flex-1 h-11 rounded-full bg-burgundy text-cream font-display text-[13px] tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 hover:bg-wine active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              >
                {running && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Run Simulation</span>
              </button>
            </div>
          </section>

          {/* Results */}
          <section className="lg:col-span-6 glass-champagne rounded-[24px] p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                <h2 className="font-display text-[28px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none">
                  Simulation Results
                </h2>
                <DataStatusBanner meta={meta} compact />
              </div>

              {!result ? (
                <p className="text-[14px] text-muted-brown leading-relaxed">
                  Select a train and run the simulation to fetch counterfactual arrival predictions
                  from the FastAPI ML backend.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-[18px] bg-ivory-pure/75 border border-outline-warm/50 p-5">
                    <span className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown">
                      Baseline ETA
                    </span>
                    <div className="font-display text-[36px] text-charcoal leading-none mt-2 tabular-nums">
                      {result.base_eta}
                    </div>
                    <div className="text-[12.5px] text-muted-brown mt-2 tabular-nums">
                      Delay: +{result.base_predicted_delay_min.toFixed(1)} min
                    </div>
                  </div>

                  <div className="rounded-[18px] bg-sage-bg/70 border border-sage/25 p-5">
                    <span className="block text-[11px] uppercase tracking-[0.14em] text-sage-text font-medium">
                      Simulated ETA
                    </span>
                    <div className="font-display text-[36px] text-sage-text leading-none mt-2 tabular-nums">
                      {result.simulated_eta}
                    </div>
                    <div className="text-[12.5px] text-sage-text/90 mt-2 tabular-nums">
                      Delay: +{result.simulated_predicted_delay_min.toFixed(1)} min
                    </div>
                  </div>
                </div>
              )}
            </div>

            {result && (
              <p className="text-[13.5px] text-muted-brown leading-relaxed pt-4 border-t border-outline-warm/45">
                {result.counterfactual_narrative}
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
