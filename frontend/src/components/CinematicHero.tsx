import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';

interface CinematicHeroProps {
  onExploreJourneys: () => void;
  onDiscoverAI: () => void;
}

const HEADLINE_LINES = ['TAKE THE', 'INTELLIGENT', 'RAIL JOURNEY.'];

export default function CinematicHero({ onExploreJourneys, onDiscoverAI }: CinematicHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end start'],
  });

  // Restrained multi-layer parallax (disabled automatically when reduced motion is preferred)
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', prefersReduced ? '0%' : '12%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1, prefersReduced ? 1 : 0.965]);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', prefersReduced ? '0%' : '-6%']);
  const textOpacity = useTransform(scrollYProgress, [0, 0.72], [1, prefersReduced ? 1 : 0.15]);

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative w-full min-h-[700px] lg:min-h-[790px] xl:min-h-[820px] pt-24 pb-24 sm:pb-28 lg:pb-36 overflow-x-clip flex items-center"
    >
      {/* Full-bleed Hero Photography Canvas */}
      <div className="absolute inset-0 overflow-hidden bg-ivory">
        <motion.div
          initial={{ opacity: 0, scale: prefersReduced ? 1 : 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
          style={{ y: bgY, scale: bgScale }}
          className="absolute inset-0 w-full h-full will-change-transform"
        >
          <img
            src="/images/image_1.png"
            alt="Luxury Indian passenger train crossing a grand stone viaduct at golden hour sunset"
            className="w-full h-full object-cover object-[76%_center] lg:object-[78%_center] hero-photo-grade"
          />
        </motion.div>

        {/* Warm ivory editorial gradient veil on the left for crisp headline legibility */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#FAF5ED]/92 via-[#F8EFE1]/78 to-[#F5EBDD]/40 lg:bg-gradient-to-r lg:from-[#FAF5ED] lg:via-[#F8EFE1]/88 lg:via-[42%] lg:to-transparent"
        />

        {/* Subtle golden-hour vignette & bottom blend into ivory canvas */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#F5EBDD] via-transparent via-[24%] to-[#FAF5ED]/35"
        />

        {/* Soft warm burgundy shadow tint on far edge for filmic depth */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-tr from-[#3A1014]/8 via-transparent to-[#D99A58]/10 pointer-events-none"
        />
      </div>

      {/* Foreground Editorial Content */}
      <motion.div
        style={{ y: textY, opacity: textOpacity }}
        className="relative z-10 w-full max-w-[1380px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-12 lg:pt-14 pb-10"
      >
        <div className="max-w-[620px] flex flex-col items-start">
          {/* Eyebrow */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full glass-subtle border border-white/70 shadow-[0_6px_18px_-8px_rgba(58,16,20,0.12)] mb-6 sm:mb-7"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-amber" aria-hidden="true" />
            <span className="text-[11px] sm:text-[12px] tracking-[0.22em] uppercase text-burgundy font-medium">
              RAILYATRA / RAILCAST AI
            </span>
          </motion.div>

          {/* Line-by-line Headline Reveal */}
          <h1 className="font-display font-normal uppercase text-burgundy text-[46px] sm:text-[60px] lg:text-[72px] leading-[1.0] tracking-[0.015em]">
            {HEADLINE_LINES.map((line, index) => (
              <span key={line} className="block overflow-hidden pb-0.5">
                <motion.span
                  className="block"
                  initial={{ opacity: 0, y: prefersReduced ? 0 : '105%' }}
                  animate={{ opacity: 1, y: '0%' }}
                  transition={{
                    duration: 0.9,
                    delay: 0.45 + index * 0.12,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>

          {/* Decorative burgundy horizontal line */}
          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.82, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left center' }}
            className="w-20 h-[1.5px] editorial-rule my-6 sm:my-7"
            aria-hidden="true"
          />

          {/* Supporting Paragraph */}
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.88, ease: [0.22, 1, 0.36, 1] }}
            className="text-[16px] sm:text-[18px] leading-[1.6] text-muted-brown max-w-[490px] font-normal"
          >
            Experience the future of railway journeys with real-time tracking, intelligent arrival
            predictions and connected railway insights.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 1.05, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-wrap items-center gap-3.5 sm:gap-4 mt-8 sm:mt-9"
          >
            <button
              type="button"
              onClick={onExploreJourneys}
              className="group inline-flex items-center gap-2.5 h-12 sm:h-[52px] px-7 sm:px-8 rounded-full bg-burgundy text-cream font-display text-[14px] tracking-[0.12em] uppercase shadow-[0_14px_30px_-8px_rgba(58,16,20,0.42)] hover:bg-wine active:scale-[0.98] transition-all cursor-pointer"
            >
              <span>Explore Journeys</span>
              <ArrowRight
                className="w-4 h-4 stroke-[1.75] transition-transform duration-200 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onDiscoverAI}
              className="group inline-flex items-center gap-2 h-12 sm:h-[52px] px-7 sm:px-8 rounded-full glass-champagne text-burgundy font-display text-[14px] tracking-[0.12em] uppercase hover:bg-cream/95 hover:border-burgundy/25 active:scale-[0.98] transition-all cursor-pointer"
            >
              <Sparkles
                className="w-3.5 h-3.5 text-gold stroke-[1.75] transition-transform duration-200 group-hover:rotate-12"
                aria-hidden="true"
              />
              <span>Discover AI</span>
            </button>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
