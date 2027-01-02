import { motion } from 'framer-motion';
import { ArrowUpRight, TrainFront } from 'lucide-react';
import { POPULAR_ROUTES, type RouteCorridor } from '../data/railwayData';

interface PopularRoutesProps {
  onSelectRoute: (route: RouteCorridor) => void;
}

export default function PopularRoutes({ onSelectRoute }: PopularRoutesProps) {
  return (
    <section
      id="routes"
      className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {/* Left editorial header */}
        <motion.div
          initial={{ opacity: 0, x: -18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 lg:sticky lg:top-28"
        >
          <span className="text-[11.5px] uppercase tracking-[0.22em] text-gold font-medium">
            Premier Network
          </span>
          <h2 className="font-display text-[36px] sm:text-[44px] uppercase tracking-[0.02em] text-burgundy font-normal leading-[1.06] mt-2">
            Popular Train Routes
          </h2>
          <div className="w-16 h-[1.5px] editorial-rule my-5" aria-hidden="true" />
          <p className="text-[15.5px] text-muted-brown leading-relaxed">
            India’s highest-reliability trunk corridors monitored continuously by RailCast AI.
            Select any route to prefill the journey search panel.
          </p>
        </motion.div>

        {/* Right route rows */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          {POPULAR_ROUTES.map((route, idx) => (
            <motion.button
              key={route.id}
              type="button"
              onClick={() => onSelectRoute(route)}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.65,
                delay: idx * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group w-full text-left rounded-[20px] glass-champagne px-5 sm:px-7 py-5 sm:py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-250 hover:-translate-y-0.5 hover:border-white/90 hover:shadow-[0_20px_44px_-14px_rgba(58,16,20,0.14)] cursor-pointer"
            >
              <div className="flex items-start gap-4 min-w-0">
                <span className="w-10 h-10 rounded-full bg-burgundy/8 border border-burgundy/12 text-burgundy flex items-center justify-center shrink-0 mt-0.5 transition-colors group-hover:bg-burgundy group-hover:text-cream">
                  <TrainFront className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-gold font-medium">
                    {route.name}
                  </span>
                  <h3 className="font-display text-[21px] sm:text-[23px] uppercase tracking-[0.03em] text-burgundy font-normal leading-tight mt-0.5">
                    {route.from} <span className="text-gold/80">→</span> {route.to}
                  </h3>
                  <p className="text-[13px] text-muted-brown mt-1 truncate">
                    Via {route.via} · {route.featuredTrain}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-6 shrink-0 pl-14 sm:pl-0">
                <div className="text-left sm:text-right tabular-nums">
                  <div className="text-[14px] font-medium text-charcoal">{route.duration}</div>
                  <div className="text-[12px] text-muted-brown">{route.distance}</div>
                </div>
                <div className="text-right tabular-nums hidden md:block">
                  <div className="text-[14px] font-medium text-sage-text">{route.avgPunctuality}</div>
                  <div className="text-[11px] text-muted-brown uppercase tracking-wider">On Time</div>
                </div>
                <span className="w-9 h-9 rounded-full bg-cream/90 border border-outline-warm/60 text-burgundy flex items-center justify-center transition-all group-hover:bg-burgundy group-hover:text-cream group-hover:border-burgundy">
                  <ArrowUpRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
