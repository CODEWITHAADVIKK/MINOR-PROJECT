import { motion } from 'framer-motion';
import { Sparkles, CloudSun, Timer, TrafficCone, Activity } from 'lucide-react';

const ETA_FACTORS = [
  { label: 'Track & Signal Clearance', impact: 94, delta: '-2 min', icon: TrafficCone, note: 'Clear green-aspect corridor' },
  { label: 'Station Dwell Efficiency', impact: 86, delta: '+1 min', icon: Timer, note: 'Average 4.2m stop duration' },
  { label: 'Weather & Visibility', impact: 91, delta: '0 min', icon: CloudSun, note: 'Clear skies along route' },
  { label: 'Corridor Traffic Density', impact: 78, delta: '+3 min', icon: Activity, note: 'Moderate freight crossing' },
];

export default function AIEtaSection() {
  return (
    <section
      id="ai-intelligence"
      className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
        {/* Left Editorial Narrative */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-5"
        >
          <div className="inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.22em] text-gold font-medium mb-3">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>RailCast AI Engine</span>
          </div>

          <h2 className="font-display text-[36px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-[1.06]">
            AI-Powered ETA Prediction
          </h2>

          <div className="w-16 h-[1.5px] editorial-rule my-6" aria-hidden="true" />

          <p className="text-[16px] text-muted-brown leading-[1.65]">
            Go beyond static timetables. RailCast AI synthesizes historical punctuality, dwell
            variance, weather windows and section congestion to explain exactly why an arrival time
            shifts before it happens.
          </p>

          <div className="grid grid-cols-2 gap-6 mt-8 pt-6 border-t border-outline-warm/50">
            <div>
              <div className="font-display text-[34px] text-burgundy leading-none tabular-nums">
                96.4%
              </div>
              <div className="text-[12.5px] text-muted-brown mt-1.5">
                Arrival prediction accuracy within ±5 min
              </div>
            </div>
            <div>
              <div className="font-display text-[34px] text-burgundy leading-none tabular-nums">
                15m
              </div>
              <div className="text-[12.5px] text-muted-brown mt-1.5">
                Early disruption alert lead time
              </div>
            </div>
          </div>
        </motion.div>

        {/* Right Explainability Card with animated bars */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-7"
        >
          <div className="glass-champagne rounded-[24px] p-6 sm:p-8 lg:p-9">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-outline-warm/45">
              <div>
                <span className="text-[11px] uppercase tracking-[0.18em] text-muted-brown font-medium">
                  Explainable Forecast Breakdown
                </span>
                <h3 className="font-display text-[24px] uppercase tracking-[0.04em] text-burgundy mt-0.5">
                  12951 Mumbai Rajdhani
                </h3>
              </div>
              <div className="text-right">
                <div className="text-[11px] uppercase tracking-[0.14em] text-muted-brown">
                  Forecast Confidence
                </div>
                <div className="font-display text-[28px] text-sage-text leading-tight tabular-nums">
                  96% High
                </div>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              {ETA_FACTORS.map((factor, i) => {
                const Icon = factor.icon;
                return (
                  <motion.div
                    key={factor.label}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.55, delay: 0.15 + i * 0.08 }}
                  >
                    <div className="flex items-center justify-between gap-3 mb-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-full bg-burgundy/8 text-burgundy flex items-center justify-center shrink-0">
                          <Icon className="w-3.5 h-3.5 stroke-[1.75]" aria-hidden="true" />
                        </span>
                        <div>
                          <div className="text-[14px] font-medium text-charcoal leading-tight">
                            {factor.label}
                          </div>
                          <div className="text-[12px] text-muted-brown">{factor.note}</div>
                        </div>
                      </div>
                      <div className="text-right tabular-nums shrink-0">
                        <span className="text-[13px] font-medium text-burgundy">{factor.impact}%</span>
                        <span className="block text-[11px] text-muted-brown">{factor.delta}</span>
                      </div>
                    </div>

                    <div className="h-2 rounded-full bg-sand/70 overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: factor.impact / 100 }}
                        viewport={{ once: true, amount: 0.3 }}
                        transition={{
                          duration: 0.9,
                          delay: 0.25 + i * 0.1,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{ transformOrigin: 'left center' }}
                        className="h-full w-full rounded-full bg-gradient-to-r from-burgundy via-wine to-gold"
                      />
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
