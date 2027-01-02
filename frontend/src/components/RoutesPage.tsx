import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { STATIONS } from '../data/railwayData';

interface CorridorCard {
  id: string;
  from: string;
  to: string;
  fromCode: string;
  toCode: string;
  distance: string;
  summary: string;
  corridorType: 'Western Trunk' | 'Grand Eastern' | 'Southern Express' | 'Northern Heritage';
  image: string;
  imageAlt: string;
}

const CORRIDOR_CARDS: CorridorCard[] = [
  {
    id: 'ndls-mmct',
    from: 'New Delhi',
    to: 'Mumbai Central',
    fromCode: 'NDLS',
    toCode: 'MMCT',
    distance: '1,384 km',
    summary: '15h 40m • 14 Express Options • via Kota & Vadodara',
    corridorType: 'Western Trunk',
    image: '/images/image_2.png',
    imageAlt: 'Express train crossing coastal stone arch viaduct at sunset',
  },
  {
    id: 'ndls-hwh',
    from: 'New Delhi',
    to: 'Howrah Jn',
    fromCode: 'NDLS',
    toCode: 'HWH',
    distance: '1,452 km',
    summary: '17h 15m • 18 Express Options • via Kanpur & Prayagraj',
    corridorType: 'Grand Eastern',
    image: '/images/image_3.png',
    imageAlt: 'Passenger train crossing misty mountain steel arch bridge at golden hour',
  },
  {
    id: 'mas-sbc',
    from: 'Chennai Central',
    to: 'Bengaluru',
    fromCode: 'MAS',
    toCode: 'SBC',
    distance: '362 km',
    summary: '04h 25m • 12 Express Options • via Katpadi Jn',
    corridorType: 'Southern Express',
    image: '/images/image_4.png',
    imageAlt: 'Vande Bharat Express awaiting departure at railway station platform',
  },
];

const CORRIDOR_TYPES = [
  'All Corridors',
  'Western Trunk',
  'Grand Eastern',
  'Southern Express',
  'Northern Heritage',
];

interface RoutesPageProps {
  onOpenDigitalTwin: () => void;
  onViewRoute: (from: string, to: string) => void;
}

export default function RoutesPage({ onOpenDigitalTwin, onViewRoute }: RoutesPageProps) {
  const [source, setSource] = useState('New Delhi (NDLS)');
  const [destination, setDestination] = useState('Howrah Jn (HWH)');
  const [corridorType, setCorridorType] = useState('All Corridors');
  const [appliedType, setAppliedType] = useState('All Corridors');
  const [sourceOpen, setSourceOpen] = useState(false);
  const [destOpen, setDestOpen] = useState(false);

  const sourceRef = useRef<HTMLDivElement>(null);
  const destRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (sourceRef.current && !sourceRef.current.contains(e.target as Node)) setSourceOpen(false);
      if (destRef.current && !destRef.current.contains(e.target as Node)) setDestOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const filterStations = (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return STATIONS.slice(0, 6);
    return STATIONS.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q) ||
        s.city.toLowerCase().includes(q)
    ).slice(0, 6);
  };

  const visibleCorridors = useMemo(() => {
    if (appliedType === 'All Corridors') return CORRIDOR_CARDS;
    const filtered = CORRIDOR_CARDS.filter((c) => c.corridorType === appliedType);
    return filtered.length > 0 ? filtered : CORRIDOR_CARDS;
  }, [appliedType]);

  const handleSearchRoute = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedType(corridorType);
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-[38px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none"
            >
              Explore The Railway Network
            </motion.h1>
            <p className="text-[14.5px] text-muted-brown mt-2">
              Discover major trunk corridors, journey durations, and station connections across India.
            </p>
          </div>

          <button
            type="button"
            onClick={onOpenDigitalTwin}
            className="h-10 px-6 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_10px_22px_-8px_rgba(58,16,20,0.4)] transition-all cursor-pointer shrink-0"
          >
            Open Digital Twin Map
          </button>
        </div>

        {/* Search Route Bar */}
        <motion.form
          onSubmit={handleSearchRoute}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="glass-champagne rounded-[22px] p-4 sm:p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
            {/* Source Station */}
            <div ref={sourceRef} className="md:col-span-3 relative">
              <label
                htmlFor="route-source"
                className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
              >
                Source Station
              </label>
              <input
                id="route-source"
                type="text"
                value={source}
                onFocus={() => {
                  setSourceOpen(true);
                  setDestOpen(false);
                }}
                onChange={(e) => {
                  setSource(e.target.value);
                  setSourceOpen(true);
                }}
                className="w-full h-11 px-4 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal focus:border-burgundy/60 focus:outline-none focus:ring-2 focus:ring-burgundy/15"
              />
              <AnimatePresence>
                {sourceOpen && (
                  <motion.ul
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 mt-2 rounded-2xl glass-champagne-strong py-1.5 z-40 max-h-56 overflow-y-auto"
                  >
                    {filterStations(source).map((s) => (
                      <li key={s.code}>
                        <button
                          type="button"
                          onClick={() => {
                            setSource(`${s.name} (${s.code})`);
                            setSourceOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left flex items-center justify-between hover:bg-sand/50 text-[13px] cursor-pointer"
                        >
                          <span className="text-charcoal font-medium">{s.name}</span>
                          <span className="text-[11px] text-burgundy font-medium">{s.code}</span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* Destination Station */}
            <div ref={destRef} className="md:col-span-3 relative">
              <label
                htmlFor="route-dest"
                className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
              >
                Destination Station
              </label>
              <input
                id="route-dest"
                type="text"
                value={destination}
                onFocus={() => {
                  setDestOpen(true);
                  setSourceOpen(false);
                }}
                onChange={(e) => {
                  setDestination(e.target.value);
                  setDestOpen(true);
                }}
                className="w-full h-11 px-4 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal focus:border-burgundy/60 focus:outline-none focus:ring-2 focus:ring-burgundy/15"
              />
              <AnimatePresence>
                {destOpen && (
                  <motion.ul
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 mt-2 rounded-2xl glass-champagne-strong py-1.5 z-40 max-h-56 overflow-y-auto"
                  >
                    {filterStations(destination).map((s) => (
                      <li key={s.code}>
                        <button
                          type="button"
                          onClick={() => {
                            setDestination(`${s.name} (${s.code})`);
                            setDestOpen(false);
                          }}
                          className="w-full px-4 py-2 text-left flex items-center justify-between hover:bg-sand/50 text-[13px] cursor-pointer"
                        >
                          <span className="text-charcoal font-medium">{s.name}</span>
                          <span className="text-[11px] text-burgundy font-medium">{s.code}</span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* Corridor Type */}
            <div className="md:col-span-3">
              <label
                htmlFor="corridor-type"
                className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
              >
                Corridor Type
              </label>
              <div className="relative">
                <select
                  id="corridor-type"
                  value={corridorType}
                  onChange={(e) => setCorridorType(e.target.value)}
                  className="w-full h-11 pl-4 pr-9 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal appearance-none focus:border-burgundy/60 focus:outline-none cursor-pointer"
                >
                  {CORRIDOR_TYPES.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-muted-brown absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Search Route CTA */}
            <div className="md:col-span-3">
              <button
                type="submit"
                className="w-full h-11 px-6 rounded-full bg-burgundy text-cream font-display text-[13px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_10px_22px_-8px_rgba(58,16,20,0.4)] transition-all cursor-pointer"
              >
                Search Route
              </button>
            </div>
          </div>
        </motion.form>

        {/* 3-Column Corridor Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-7">
          {visibleCorridors.map((card, index) => (
            <motion.article
              key={card.id}
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.5,
                delay: 0.08 + index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="group glass-champagne rounded-[24px] overflow-hidden flex flex-col transition-all duration-250 hover:-translate-y-1 hover:border-white/90 hover:shadow-[0_26px_56px_-16px_rgba(58,16,20,0.18)]"
            >
              {/* Image Area with Distance Pill */}
              <div className="relative h-56 overflow-hidden bg-sand/50">
                <img
                  src={card.image}
                  alt={card.imageAlt}
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04] hero-photo-grade"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-burgundy/55 via-burgundy/10 to-transparent"
                />
                <span className="absolute bottom-4 left-4 px-3.5 py-1 rounded-full bg-cream/92 backdrop-blur-md border border-white/70 text-[12px] font-medium text-charcoal tabular-nums">
                  {card.distance}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-6 flex-1 flex flex-col justify-between gap-6">
                <div>
                  <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal leading-[1.08]">
                    {card.from} → {card.to}
                  </h2>
                  <p className="text-[13.5px] text-muted-brown leading-relaxed mt-2.5">
                    {card.summary}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onViewRoute(`${card.from} (${card.fromCode})`, `${card.to} (${card.toCode})`)
                  }
                  className="w-full h-11 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.14em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_10px_20px_-8px_rgba(58,16,20,0.4)] transition-all cursor-pointer"
                >
                  View Route
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  );
}
