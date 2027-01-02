import { motion, useReducedMotion } from 'framer-motion';
import { Sparkles, MapPin, Network, Bell, ArrowUpRight } from 'lucide-react';

interface Feature {
  index: string;
  label: string;
  subtitle: string;
  target: string;
  icon: typeof Sparkles;
}

const FEATURES: Feature[] = [
  {
    index: '01',
    label: 'AI Powered ETA',
    subtitle: 'Confidence forecasts',
    target: '#ai-intelligence',
    icon: Sparkles,
  },
  {
    index: '02',
    label: 'Real-Time Tracking',
    subtitle: 'Live corridor status',
    target: '#live-tracking',
    icon: MapPin,
  },
  {
    index: '03',
    label: 'Railway Digital Twin',
    subtitle: 'India rail topology',
    target: '#digital-twin',
    icon: Network,
  },
  {
    index: '04',
    label: 'Smart Alerts',
    subtitle: 'Proactive advisories',
    target: '#why-railyatra',
    icon: Bell,
  },
];

export default function FloatingFeatureBar() {
  const prefersReduced = useReducedMotion();

  const handleNavigate = (selector: string) => {
    const el = document.querySelector(selector);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative z-30 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 -mt-20 sm:-mt-24 lg:-mt-24">
      <motion.div
        initial={{ opacity: 0, y: prefersReduced ? 0 : 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 1.15, ease: [0.22, 1, 0.36, 1] }}
        className={prefersReduced ? '' : 'animate-float-gentle'}
      >
        <div className="glass-champagne rounded-[20px] p-2 sm:p-2.5 lg:p-3 overflow-x-auto no-scrollbar">
          <div className="flex lg:grid lg:grid-cols-4 gap-1.5 lg:gap-0 min-w-max lg:min-w-0 lg:divide-x divide-outline-warm/45">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.index}
                  type="button"
                  onClick={() => handleNavigate(item.target)}
                  className="group relative flex items-center gap-3.5 px-4 sm:px-5 py-3.5 rounded-[14px] text-left transition-all duration-250 hover:bg-ivory-pure/60 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_-12px_rgba(58,16,20,0.18)] cursor-pointer shrink-0 lg:shrink focus:outline-none focus-visible:ring-2 focus-visible:ring-burgundy/40"
                >
                  <span className="w-10 h-10 rounded-full bg-burgundy/8 border border-burgundy/10 text-burgundy flex items-center justify-center shrink-0 transition-all duration-250 group-hover:bg-burgundy group-hover:text-cream group-hover:border-burgundy">
                    <Icon className="w-[18px] h-[18px] stroke-[1.6]" aria-hidden="true" />
                  </span>
                  <div className="flex flex-col min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] tracking-[0.18em] text-gold font-medium">
                        {item.index}
                      </span>
                      <span className="font-display text-[14px] tracking-[0.06em] uppercase text-charcoal whitespace-nowrap group-hover:text-burgundy transition-colors">
                        {item.label}
                      </span>
                    </div>
                    <span className="text-[12.5px] text-muted-brown whitespace-nowrap mt-0.5">
                      {item.subtitle}
                    </span>
                  </div>
                  <ArrowUpRight
                    className="w-4 h-4 text-burgundy/40 shrink-0 opacity-0 -translate-x-1 translate-y-1 transition-all duration-250 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 group-hover:text-burgundy"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
