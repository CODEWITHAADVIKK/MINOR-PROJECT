import { Train } from 'lucide-react';

export default function RailyatraFooter() {
  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-outline-warm/50 bg-cream/75 backdrop-blur-md">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-full bg-burgundy text-cream flex items-center justify-center">
              <Train className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
            </span>
            <div>
              <div className="font-display text-[18px] tracking-[0.14em] uppercase text-burgundy leading-none">
                RAILYATRA
              </div>
              <div className="text-[11px] tracking-[0.18em] uppercase text-muted-brown mt-1">
                RailCast AI · Indian Railways Intelligence Platform
              </div>
            </div>
          </div>

          <nav aria-label="Footer Navigation" className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-muted-brown">
            <button type="button" onClick={() => scrollTo('#journeys')} className="hover:text-burgundy transition-colors cursor-pointer">
              Featured Journeys
            </button>
            <button type="button" onClick={() => scrollTo('#live-tracking')} className="hover:text-burgundy transition-colors cursor-pointer">
              Live Tracking
            </button>
            <button type="button" onClick={() => scrollTo('#ai-intelligence')} className="hover:text-burgundy transition-colors cursor-pointer">
              AI ETA Forecasts
            </button>
            <button type="button" onClick={() => scrollTo('#digital-twin')} className="hover:text-burgundy transition-colors cursor-pointer">
              Digital Twin
            </button>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-outline-warm/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[12px] text-outline-soft">
          <span>© 2027 RAILYATRA / RailCast AI. Editorial preview build.</span>
          <span>Sample railway schedules &amp; telemetry shown for demonstration.</span>
        </div>
      </div>
    </footer>
  );
}
