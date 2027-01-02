import { motion } from 'framer-motion';
import { Brain, BellRing, Compass } from 'lucide-react';

const PILLARS = [
  {
    icon: Brain,
    title: 'Explainable AI Forecasts',
    description:
      'Every predicted arrival includes clear reasoning across track clearance, dwell variance and seasonal weather patterns.',
  },
  {
    icon: BellRing,
    title: 'Proactive Smart Alerts',
    description:
      'Receive quiet, timely advisories for platform changes, early arrivals and emerging corridor slowdowns before reaching the station.',
  },
  {
    icon: Compass,
    title: 'Unified Journey Clarity',
    description:
      'Designed around effortless calm—combining live tracking, route discovery and arrival confidence in one refined interface.',
  },
];

export default function WhyRailyatra() {
  return (
    <section
      id="why-railyatra"
      className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-14">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          className="text-[11.5px] uppercase tracking-[0.22em] text-gold font-medium"
        >
          Designed for Calm Precision
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.06 }}
          className="font-display text-[36px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-[1.06] mt-2"
        >
          Why RAILYATRA
        </motion.h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {PILLARS.map((pillar, idx) => {
          const Icon = pillar.icon;
          return (
            <motion.div
              key={pillar.title}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.7, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="group glass-champagne rounded-[24px] p-7 sm:p-8 transition-all duration-250 hover:-translate-y-1 hover:border-white/90"
            >
              <span className="w-12 h-12 rounded-full bg-burgundy text-cream flex items-center justify-center shadow-[0_10px_24px_-8px_rgba(58,16,20,0.45)] mb-6 transition-transform duration-300 group-hover:scale-105">
                <Icon className="w-5 h-5 stroke-[1.6]" aria-hidden="true" />
              </span>
              <h3 className="font-display text-[22px] uppercase tracking-[0.03em] text-burgundy font-normal">
                {pillar.title}
              </h3>
              <p className="text-[15px] text-muted-brown leading-[1.65] mt-3">
                {pillar.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
