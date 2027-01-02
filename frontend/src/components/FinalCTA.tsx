import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

interface FinalCTAProps {
  onExplore: () => void;
}

export default function FinalCTA({ onExplore }: FinalCTAProps) {
  return (
    <section
      id="about"
      className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 sm:pb-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
        className="relative rounded-[28px] overflow-hidden bg-gradient-to-br from-burgundy via-wine to-[#2B0C0F] px-6 sm:px-12 lg:px-16 py-16 sm:py-24 text-center shadow-[0_32px_72px_-20px_rgba(58,16,20,0.42)]"
      >
        {/* Subtle cinematic background photograph */}
        <img
          src="/images/image_3.png"
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover opacity-[0.14] mix-blend-luminosity pointer-events-none"
        />
        {/* Warm golden horizon accent */}
        <div
          aria-hidden="true"
          className="absolute -bottom-28 left-1/2 -translate-x-1/2 w-[540px] h-[220px] rounded-full bg-amber/20 blur-3xl pointer-events-none"
        />

        <div className="relative z-10 max-w-2xl mx-auto">
          <span className="inline-block text-[11.5px] uppercase tracking-[0.26em] text-amber/90 font-medium mb-5">
            RAILYATRA · RAILCAST AI
          </span>
          <h2 className="font-display text-[42px] sm:text-[56px] lg:text-[64px] uppercase tracking-[0.02em] text-cream font-normal leading-[1.02]">
            Your Journey.
            <br />
            Our Intelligence.
          </h2>
          <p className="text-[16px] sm:text-[17px] text-sand/85 leading-relaxed mt-5 max-w-lg mx-auto">
            Step into a calmer, smarter way to travel across India’s iconic railway corridors.
          </p>

          <button
            type="button"
            onClick={onExplore}
            className="group mt-9 inline-flex items-center gap-2.5 h-[52px] px-9 rounded-full bg-cream text-burgundy font-display text-[14px] tracking-[0.14em] uppercase shadow-[0_14px_30px_-10px_rgba(0,0,0,0.3)] hover:bg-champagne active:scale-[0.98] transition-all cursor-pointer"
          >
            <span>Explore Railyatra</span>
            <ArrowRight
              className="w-4 h-4 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </button>
        </div>
      </motion.div>
    </section>
  );
}
