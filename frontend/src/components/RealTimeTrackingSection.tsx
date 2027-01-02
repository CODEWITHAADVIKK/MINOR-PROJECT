import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Radio, Gauge, MapPin, Clock, CheckCircle2 } from 'lucide-react';
import { LIVE_TRACKING_FEEDS } from '../data/railwayData';

const TRAIN_KEYS = Object.keys(LIVE_TRACKING_FEEDS);

export default function RealTimeTrackingSection() {
  const [selectedTrain, setSelectedTrain] = useState('22436');
  const feed = LIVE_TRACKING_FEEDS[selectedTrain];

  return (
    <section
      id="live-tracking"
      className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      <div className="rounded-[28px] bg-gradient-to-br from-cream/90 via-champagne/80 to-sand/55 border border-white/70 shadow-[0_24px_60px_-18px_rgba(37,26,24,0.12)] p-6 sm:p-10 lg:p-12 overflow-hidden relative">
        {/* Subtle decorative ambient glow */}
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber/12 blur-3xl pointer-events-none"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center relative z-10">
          {/* Left Copy & Train Selector */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sage-bg text-sage-text text-[11px] uppercase tracking-[0.16em] font-medium mb-4">
              <Radio className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Live Telemetry Preview</span>
            </div>

            <h2 className="font-display text-[36px] sm:text-[44px] uppercase tracking-[0.02em] text-burgundy font-normal leading-[1.06]">
              Real-Time Corridor Tracking
            </h2>

            <p className="text-[15.5px] text-muted-brown leading-relaxed mt-4">
              Follow every departure, platform update and section speed across India’s premier
              corridors with synchronized live-status feeds and predictive recovery estimates.
            </p>

            {/* Train Selector Pills */}
            <div className="mt-7">
              <span className="block text-[11px] uppercase tracking-[0.18em] text-muted-brown font-medium mb-2.5">
                Inspect Sample Service
              </span>
              <div className="flex flex-wrap gap-2">
                {TRAIN_KEYS.map((key) => {
                  const t = LIVE_TRACKING_FEEDS[key];
                  const active = key === selectedTrain;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedTrain(key)}
                      className={`px-4 py-2 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                        active
                          ? 'bg-burgundy text-cream shadow-[0_8px_20px_-6px_rgba(58,16,20,0.4)]'
                          : 'bg-ivory-pure/80 border border-outline-warm/70 text-charcoal hover:border-burgundy/40'
                      }`}
                    >
                      {t.number} · {t.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Key live metrics */}
            <div className="grid grid-cols-3 gap-3 mt-8 pt-6 border-t border-outline-warm/50">
              <div>
                <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-brown inline-flex items-center gap-1">
                  <Gauge className="w-3 h-3 text-gold" aria-hidden="true" /> Speed
                </span>
                <div className="font-display text-[22px] text-burgundy mt-0.5 tabular-nums">
                  {feed.speed}
                </div>
              </div>
              <div>
                <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-brown inline-flex items-center gap-1">
                  <Clock className="w-3 h-3 text-gold" aria-hidden="true" /> Next ETA
                </span>
                <div className="font-display text-[22px] text-burgundy mt-0.5 tabular-nums">
                  {feed.eta.split(' ')[0]}
                </div>
              </div>
              <div>
                <span className="text-[10.5px] uppercase tracking-[0.14em] text-muted-brown inline-flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-sage" aria-hidden="true" /> Confidence
                </span>
                <div className="font-display text-[22px] text-sage-text mt-0.5 tabular-nums">
                  {feed.confidence}%
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right Live Timeline Card */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7"
          >
            <div className="glass-champagne-strong rounded-[22px] p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-outline-warm/45">
                <div>
                  <div className="text-[11px] uppercase tracking-[0.18em] text-gold font-medium">
                    Active Journey Timeline
                  </div>
                  <h3 className="font-display text-[22px] uppercase tracking-[0.04em] text-burgundy mt-0.5">
                    {feed.number} {feed.name}
                  </h3>
                </div>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium px-3 py-1 rounded-full bg-cream border border-outline-warm/60 text-charcoal">
                  <MapPin className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
                  Next: {feed.nextStop}
                </span>
              </div>

              <AnimatePresence mode="wait">
                <motion.ol
                  key={selectedTrain}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25 }}
                  className="mt-5 relative space-y-5"
                >
                  <span
                    aria-hidden="true"
                    className="absolute left-[13px] top-2 bottom-2 w-[2px] bg-outline-warm/65"
                  />
                  {feed.stops.map((stop) => {
                    const isCurrent = stop.status === 'current';
                    const isDeparted = stop.status === 'departed';
                    return (
                      <li key={stop.code} className="relative pl-10 flex items-center justify-between gap-4">
                        <span
                          aria-hidden="true"
                          className={`absolute left-0 w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${
                            isCurrent
                              ? 'bg-burgundy border-amber shadow-[0_0_0_4px_rgba(217,154,88,0.25)]'
                              : isDeparted
                                ? 'bg-burgundy border-burgundy'
                                : 'bg-ivory-pure border-outline-warm'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isCurrent ? 'bg-amber' : isDeparted ? 'bg-cream' : 'bg-outline-warm'
                            }`}
                          />
                        </span>

                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[15px] font-medium ${
                                isCurrent ? 'text-burgundy' : 'text-charcoal'
                              }`}
                            >
                              {stop.station}
                            </span>
                            <span className="text-[11px] uppercase tracking-wider text-muted-brown bg-sand/50 px-2 py-0.5 rounded-full">
                              {stop.code}
                            </span>
                            <span className="text-[11px] text-muted-brown hidden sm:inline">
                              PF {stop.platform}
                            </span>
                          </div>
                          <div className="text-[12px] text-muted-brown capitalize mt-0.5">
                            {isCurrent ? 'Approaching station' : stop.status}
                          </div>
                        </div>

                        <div className="text-right tabular-nums shrink-0">
                          <div className="text-[14.5px] font-medium text-charcoal">
                            {stop.estimated}
                          </div>
                          <div
                            className={`text-[11.5px] ${
                              stop.delayMin > 0
                                ? 'text-[#8E4B16]'
                                : stop.delayMin < 0
                                  ? 'text-sage-text'
                                  : 'text-muted-brown'
                            }`}
                          >
                            {stop.delayMin === 0
                              ? 'On Time'
                              : stop.delayMin > 0
                                ? `+${stop.delayMin}m`
                                : `${stop.delayMin}m early`}
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </motion.ol>
              </AnimatePresence>

              <p className="mt-5 pt-3 border-t border-outline-warm/40 text-[11.5px] text-outline-soft">
                Illustrative demo telemetry displayed for interface preview. Live API feeds connect
                automatically when configured.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
