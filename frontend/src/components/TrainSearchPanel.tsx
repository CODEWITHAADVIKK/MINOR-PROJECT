import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MapPin,
  ArrowLeftRight,
  Calendar,
  Armchair,
  Search,
  Loader2,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  X,
} from 'lucide-react';
import { STATIONS, TRAVEL_CLASSES, DEMO_TRAINS, type TrainResult } from '../data/railwayData';

interface TrainSearchPanelProps {
  prefill?: { from: string; to: string } | null;
  onClearPrefill?: () => void;
  onOpenSearchPage?: (query: { from: string; to: string; date: string; travelClass: string }) => void;
}

export default function TrainSearchPanel({ prefill, onClearPrefill, onOpenSearchPage }: TrainSearchPanelProps) {
  const [from, setFrom] = useState('New Delhi (NDLS)');
  const [to, setTo] = useState('Mumbai Central (MMCT)');
  const [date, setDate] = useState('2027-01-03');
  const [travelClass, setTravelClass] = useState('ALL');
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);
  const [swapped, setSwapped] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<TrainResult[] | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefill) {
      setFrom(prefill.from);
      setTo(prefill.to);
      setError('');
      onClearPrefill?.();
    }
  }, [prefill, onClearPrefill]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (fromRef.current && !fromRef.current.contains(e.target as Node)) setFromOpen(false);
      if (toRef.current && !toRef.current.contains(e.target as Node)) setToOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSwap = () => {
    setSwapped((s) => !s);
    const prevFrom = from;
    setFrom(to);
    setTo(prevFrom);
    setError('');
  };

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

  const extractCode = (value: string) => {
    const match = value.match(/\(([A-Z]{2,5})\)/);
    return match ? match[1] : value.trim().toUpperCase();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from.trim() || !to.trim()) {
      setError('Please select both origin and destination stations.');
      return;
    }
    if (from.trim().toLowerCase() === to.trim().toLowerCase()) {
      setError('Origin and destination stations must be different.');
      return;
    }
    setError('');
    if (onOpenSearchPage) {
      onOpenSearchPage({ from, to, date, travelClass });
      return;
    }
    setLoading(true);
    setHasSearched(true);

    setTimeout(() => {
      const fromCode = extractCode(from);
      const toCode = extractCode(to);
      let matched = DEMO_TRAINS.filter(
        (t) =>
          (t.fromCode === fromCode && t.toCode === toCode) ||
          t.from.toLowerCase().includes(from.split('(')[0].trim().toLowerCase()) &&
            t.to.toLowerCase().includes(to.split('(')[0].trim().toLowerCase())
      );

      if (matched.length === 0) {
        // Show representative corridor options while transparently noting demo mode
        matched = DEMO_TRAINS.slice(0, 3);
      }

      if (travelClass !== 'ALL') {
        const classFiltered = matched.filter((t) => t.classes.includes(travelClass));
        if (classFiltered.length > 0) matched = classFiltered;
      }

      setResults(matched);
      setLoading(false);
    }, 520);
  };

  return (
    <section
      id="train-search"
      aria-label="Train Search"
      className="relative z-20 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8 sm:pt-8"
    >
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 1.28, ease: [0.22, 1, 0.36, 1] }}
        className="glass-champagne rounded-[22px] p-5 sm:p-6 lg:p-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-[22px] sm:text-[26px] uppercase tracking-[0.04em] text-burgundy font-normal leading-tight">
              Plan Your Journey &amp; AI Arrival Forecast
            </h2>
            <p className="text-[13.5px] text-muted-brown mt-0.5">
              Search across Vande Bharat, Rajdhani, Shatabdi and premier Indian Railways corridors.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand/70 border border-outline-warm/60 text-[10.5px] tracking-[0.14em] uppercase font-medium text-charcoal">
            <span className="w-1.5 h-1.5 rounded-full bg-gold" aria-hidden="true" />
            Demo Preview
          </span>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 lg:gap-0 lg:bg-ivory-pure/60 lg:border lg:border-outline-warm/55 lg:rounded-[18px] lg:divide-x divide-outline-warm/50 items-stretch">
            {/* FROM */}
            <div ref={fromRef} className="md:col-span-6 lg:col-span-3 relative">
              <div className="h-full px-4 py-3 rounded-[14px] lg:rounded-none lg:rounded-l-[18px] bg-ivory-pure/70 lg:bg-transparent border border-outline-warm/60 lg:border-0 focus-within:bg-ivory-pure/95 transition-colors">
                <label
                  htmlFor="station-from"
                  className="block text-[10.5px] uppercase tracking-[0.18em] text-muted-brown font-medium mb-1"
                >
                  From
                </label>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-burgundy shrink-0 stroke-[1.75]" aria-hidden="true" />
                  <input
                    id="station-from"
                    type="text"
                    value={from}
                    onFocus={() => {
                      setFromOpen(true);
                      setToOpen(false);
                    }}
                    onChange={(e) => {
                      setFrom(e.target.value);
                      setFromOpen(true);
                      setError('');
                    }}
                    placeholder="Origin station"
                    className="w-full bg-transparent text-[14px] font-medium text-charcoal placeholder:text-outline-soft focus:outline-none truncate"
                  />
                </div>
              </div>

              <AnimatePresence>
                {fromOpen && (
                  <motion.ul
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 right-0 mt-2 rounded-2xl glass-champagne-strong py-1.5 z-40 max-h-60 overflow-y-auto"
                  >
                    {filterStations(from).map((s) => (
                      <li key={s.code}>
                        <button
                          type="button"
                          onClick={() => {
                            setFrom(`${s.name} (${s.code})`);
                            setFromOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left flex items-center justify-between hover:bg-sand/50 transition-colors cursor-pointer"
                        >
                          <div>
                            <div className="text-[13.5px] font-medium text-charcoal">{s.name}</div>
                            <div className="text-[11.5px] text-muted-brown">{s.state}</div>
                          </div>
                          <span className="text-[11px] font-medium tracking-wider text-burgundy bg-burgundy/8 px-2 py-0.5 rounded-full">
                            {s.code}
                          </span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* SWAP */}
            <div className="hidden lg:flex lg:col-span-1 items-center justify-center">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap origin and destination stations"
                className="w-10 h-10 rounded-full bg-cream border border-outline-warm/70 text-burgundy flex items-center justify-center hover:bg-burgundy hover:text-cream hover:border-burgundy active:scale-95 transition-all cursor-pointer shadow-xs"
              >
                <motion.span
                  animate={{ rotate: swapped ? 180 : 0 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex"
                >
                  <ArrowLeftRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </motion.span>
              </button>
            </div>

            {/* TO */}
            <div ref={toRef} className="md:col-span-6 lg:col-span-3 relative">
              <div className="h-full px-4 py-3 rounded-[14px] lg:rounded-none bg-ivory-pure/70 lg:bg-transparent border border-outline-warm/60 lg:border-0 focus-within:bg-ivory-pure/95 transition-colors">
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="station-to"
                    className="block text-[10.5px] uppercase tracking-[0.18em] text-muted-brown font-medium"
                  >
                    To
                  </label>
                  <button
                    type="button"
                    onClick={handleSwap}
                    className="lg:hidden inline-flex items-center gap-1 text-[10.5px] uppercase tracking-wider text-burgundy font-medium"
                  >
                    <ArrowLeftRight className="w-3 h-3" /> Swap
                  </button>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-gold shrink-0 stroke-[1.75]" aria-hidden="true" />
                  <input
                    id="station-to"
                    type="text"
                    value={to}
                    onFocus={() => {
                      setToOpen(true);
                      setFromOpen(false);
                    }}
                    onChange={(e) => {
                      setTo(e.target.value);
                      setToOpen(true);
                      setError('');
                    }}
                    placeholder="Destination station"
                    className="w-full bg-transparent text-[14px] font-medium text-charcoal placeholder:text-outline-soft focus:outline-none truncate"
                  />
                </div>
              </div>

              <AnimatePresence>
                {toOpen && (
                  <motion.ul
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 right-0 mt-2 rounded-2xl glass-champagne-strong py-1.5 z-40 max-h-60 overflow-y-auto"
                  >
                    {filterStations(to).map((s) => (
                      <li key={s.code}>
                        <button
                          type="button"
                          onClick={() => {
                            setTo(`${s.name} (${s.code})`);
                            setToOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left flex items-center justify-between hover:bg-sand/50 transition-colors cursor-pointer"
                        >
                          <div>
                            <div className="text-[13.5px] font-medium text-charcoal">{s.name}</div>
                            <div className="text-[11.5px] text-muted-brown">{s.state}</div>
                          </div>
                          <span className="text-[11px] font-medium tracking-wider text-burgundy bg-burgundy/8 px-2 py-0.5 rounded-full">
                            {s.code}
                          </span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* JOURNEY DATE */}
            <div className="md:col-span-4 lg:col-span-2 px-4 py-3 rounded-[14px] lg:rounded-none bg-ivory-pure/70 lg:bg-transparent border border-outline-warm/60 lg:border-0 focus-within:bg-ivory-pure/95 transition-colors">
              <label
                htmlFor="journey-date"
                className="block text-[10.5px] uppercase tracking-[0.18em] text-muted-brown font-medium mb-1"
              >
                Journey Date
              </label>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-burgundy shrink-0 stroke-[1.75]" aria-hidden="true" />
                <input
                  id="journey-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-transparent text-[13.5px] font-medium text-charcoal focus:outline-none cursor-pointer"
                />
              </div>
            </div>

            {/* TRAVEL CLASS */}
            <div className="md:col-span-4 lg:col-span-1 px-4 lg:px-3 py-3 rounded-[14px] lg:rounded-none bg-ivory-pure/70 lg:bg-transparent border border-outline-warm/60 lg:border-0 focus-within:bg-ivory-pure/95 transition-colors">
              <label
                htmlFor="travel-class"
                className="block text-[10.5px] uppercase tracking-[0.18em] text-muted-brown font-medium mb-1"
              >
                Class
              </label>
              <div className="flex items-center gap-1.5">
                <Armchair className="w-3.5 h-3.5 text-burgundy shrink-0 stroke-[1.75]" aria-hidden="true" />
                <select
                  id="travel-class"
                  value={travelClass}
                  onChange={(e) => setTravelClass(e.target.value)}
                  className="w-full bg-transparent text-[13.5px] font-medium text-charcoal focus:outline-none cursor-pointer"
                >
                  {TRAVEL_CLASSES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* SUBMIT */}
            <div className="md:col-span-4 lg:col-span-2 p-0 lg:p-2 flex items-center">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 lg:h-full min-h-[48px] px-5 rounded-full lg:rounded-[14px] bg-burgundy text-cream font-display text-[14px] tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 hover:bg-wine active:scale-[0.98] shadow-[0_10px_24px_-8px_rgba(58,16,20,0.42)] transition-all disabled:opacity-75 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Searching</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                    <span>Search Trains</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Validation error */}
          <AnimatePresence>
            {error && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                role="alert"
                className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-[#8E2A26]"
              >
                <AlertCircle className="w-4 h-4" aria-hidden="true" />
                {error}
              </motion.p>
            )}
          </AnimatePresence>
        </form>

        {/* Live Search Results Preview */}
        <AnimatePresence>
          {hasSearched && results && !loading && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 pt-5 border-t border-outline-warm/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-gold" aria-hidden="true" />
                  <span className="font-display text-[15px] uppercase tracking-[0.08em] text-burgundy">
                    {results.length} Recommended Services · {date}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setHasSearched(false);
                    setResults(null);
                  }}
                  className="inline-flex items-center gap-1 text-[12px] text-muted-brown hover:text-burgundy transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" /> Close results
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {results.map((train) => (
                  <div
                    key={train.number}
                    className="rounded-2xl bg-ivory-pure/75 border border-outline-warm/55 p-4 flex flex-col justify-between gap-3 hover:border-burgundy/30 transition-colors"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] uppercase tracking-[0.12em] font-medium px-2.5 py-0.5 rounded-full bg-burgundy/8 text-burgundy">
                          {train.type}
                        </span>
                        <span className="text-[11.5px] font-medium text-sage-text bg-sage-bg px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          {train.aiConfidence}% AI
                        </span>
                      </div>
                      <h3 className="font-display text-[17px] tracking-[0.04em] uppercase text-charcoal">
                        {train.number} {train.name}
                      </h3>
                      <p className="text-[12.5px] text-muted-brown mt-0.5">
                        {train.from} ({train.fromCode}) → {train.to} ({train.toCode})
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-outline-warm/40 flex items-center justify-between text-[12.5px]">
                      <span className="inline-flex items-center gap-1 text-charcoal font-medium tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                        {train.departure} – {train.arrival}
                      </span>
                      <span className="text-muted-brown tabular-nums">{train.duration}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  );
}
