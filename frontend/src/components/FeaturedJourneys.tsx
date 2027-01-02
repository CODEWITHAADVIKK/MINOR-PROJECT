import { motion } from 'framer-motion';
import { ArrowRight, Clock, Route } from 'lucide-react';
import { FEATURED_JOURNEYS, type Journey } from '../data/railwayData';

interface FeaturedJourneysProps {
  onSelectJourney: (journey: Journey) => void;
}

export default function FeaturedJourneys({ onSelectJourney }: FeaturedJourneysProps) {
  return (
    <section
      id="journeys"
      className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 lg:py-24"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 mb-10 sm:mb-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="text-[11.5px] uppercase tracking-[0.22em] text-gold font-medium">
            Curated Corridors
          </span>
          <h2 className="font-display text-[36px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-[1.06] mt-2">
            Featured Railway Journeys
          </h2>
        </motion.div>

        <motion.a
          href="#routes"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="group inline-flex items-center gap-2 font-display text-[13.5px] uppercase tracking-[0.14em] text-burgundy hover:text-gold transition-colors"
        >
          <span>Explore All Routes</span>
          <ArrowRight
            className="w-4 h-4 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-1"
            aria-hidden="true"
          />
        </motion.a>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        {FEATURED_JOURNEYS.map((journey, index) => (
          <motion.article
            key={journey.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{
              duration: 0.75,
              delay: index * 0.1,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={() => onSelectJourney(journey)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelectJourney(journey);
              }
            }}
            className="group rounded-[24px] overflow-hidden glass-champagne flex flex-col cursor-pointer transition-all duration-300 hover:-translate-y-1 hover:border-white/90 hover:shadow-[0_28px_64px_-16px_rgba(58,16,20,0.18)] focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy/40"
          >
            {/* Image */}
            <div className="relative h-60 sm:h-64 overflow-hidden bg-sand/40">
              <img
                src={journey.image}
                alt={journey.imageAlt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] hero-photo-grade"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-charcoal/45 via-transparent to-transparent"
              />
              <span className="absolute bottom-3.5 left-4 px-3 py-1 rounded-full bg-cream/85 backdrop-blur-md border border-white/60 text-[10.5px] uppercase tracking-[0.16em] font-medium text-burgundy">
                {journey.corridor}
              </span>
            </div>

            {/* Body */}
            <div className="p-6 flex-1 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-display text-[22px] uppercase tracking-[0.03em] text-burgundy font-normal leading-tight transition-transform duration-250 group-hover:translate-x-0.5">
                    {journey.from} → {journey.to}
                  </h3>
                  <ArrowRight
                    className="w-5 h-5 text-burgundy shrink-0 mt-0.5 stroke-[1.6] transition-transform duration-250 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-[14px] text-muted-brown leading-relaxed mt-2.5">
                  {journey.highlights}
                </p>
                <p className="text-[12px] text-gold font-medium mt-3 tracking-wide">
                  {journey.trains}
                </p>
              </div>

              <div className="pt-4 border-t border-outline-warm/45 flex items-center justify-between text-[13px] text-charcoal tabular-nums">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-burgundy/75" aria-hidden="true" />
                  {journey.duration}
                </span>
                <span className="inline-flex items-center gap-1.5 text-muted-brown">
                  <Route className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                  {journey.distance}
                </span>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
