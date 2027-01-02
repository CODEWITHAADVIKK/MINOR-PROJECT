import { motion } from 'framer-motion';
import { Clock } from 'lucide-react';

interface ETAExplanationPageProps {
  onTestWhatIf: () => void;
}

const FACTORS = [
  {
    label: 'Network Congestion (Vadodara–Surat Corridor)',
    delta: '+6 min',
    pct: 52,
    barClass: 'bg-burgundy',
  },
  {
    label: 'Weather Impact (Morning Fog Advisory)',
    delta: '+3 min',
    pct: 28,
    barClass: 'bg-amber',
  },
  {
    label: 'Station Dwell Time Variance (Kota Jn)',
    delta: '+3 min',
    pct: 28,
    barClass: 'bg-terracotta',
  },
];

export default function ETAExplanationPage({ onTestWhatIf }: ETAExplanationPageProps) {
  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-display text-[38px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none"
            >
              Understand The Journey Ahead
            </motion.h1>
            <p className="text-[14.5px] text-muted-brown mt-2">
              Explainable AI breakdown for 12951 Mumbai Rajdhani Express.
            </p>
          </div>
          <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-sand/80 border border-outline-warm/60 text-[11px] tracking-[0.12em] uppercase font-medium text-charcoal">
            DEMO DATA
          </span>
        </div>

        {/* Predicted Arrival Summary Card */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06 }}
          className="glass-champagne rounded-[24px] p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6 mb-6"
        >
          <div className="flex items-center gap-5">
            <span className="w-16 h-16 rounded-full bg-sand/70 border border-outline-warm/60 text-burgundy flex items-center justify-center shrink-0">
              <Clock className="w-7 h-7 stroke-[1.6]" aria-hidden="true" />
            </span>
            <div>
              <span className="block text-[11.5px] uppercase tracking-[0.16em] text-muted-brown font-medium">
                Predicted Arrival • Mumbai Central (MMCT)
              </span>
              <div className="flex items-baseline gap-2.5 mt-1">
                <span className="font-display text-[48px] text-burgundy leading-none tabular-nums">
                  08:47
                </span>
                <span className="font-display text-[18px] text-gold uppercase">(+12 MIN)</span>
              </div>
              <p className="text-[12.5px] text-muted-brown mt-1.5">
                Last updated: 14:02 IST • 80% CI: ±4 min • 95% CI: ±7 min
              </p>
            </div>
          </div>

          <span className="px-5 py-2 rounded-full bg-sage-bg text-sage-text text-[12px] tracking-[0.12em] uppercase font-medium">
            92% Confidence
          </span>
        </motion.section>

        {/* Why This ETA Card */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.12 }}
          className="glass-champagne rounded-[24px] p-6 sm:p-8"
        >
          <h2 className="font-display text-[28px] uppercase tracking-[0.03em] text-burgundy font-normal mb-6">
            Why This ETA?
          </h2>

          <div className="space-y-6">
            {FACTORS.map((f, idx) => (
              <div key={f.label}>
                <div className="flex items-center justify-between gap-4 text-[14px] mb-2">
                  <span className="text-charcoal font-medium">{f.label}</span>
                  <span className="text-burgundy font-medium tabular-nums shrink-0">{f.delta}</span>
                </div>
                <div className="h-3 rounded-full bg-sand/70 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: f.pct / 100 }}
                    transition={{ duration: 0.85, delay: 0.2 + idx * 0.12, ease: [0.22, 1, 0.36, 1] }}
                    style={{ transformOrigin: 'left center' }}
                    className={`h-full w-full rounded-full ${f.barClass}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-outline-warm/45 flex flex-wrap items-center justify-between gap-4">
            <p className="text-[12.5px] text-muted-brown">
              AI predictions are estimates and may change as new operational information becomes available.
            </p>
            <button
              type="button"
              onClick={onTestWhatIf}
              className="h-10 px-6 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_10px_22px_-8px_rgba(58,16,20,0.4)] transition-all cursor-pointer shrink-0"
            >
              Test What-If Scenario
            </button>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
