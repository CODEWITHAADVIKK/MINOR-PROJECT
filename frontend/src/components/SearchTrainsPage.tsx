import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ChevronRight,
  ArrowLeftRight,
  ChevronDown,
  Check,
  X,
  Clock,
  MapPin,
  Sparkles,
  TrainFront,
  Radio,
} from 'lucide-react';
import { STATIONS, DEMO_TRAINS, type TrainResult } from '../data/railwayData';

export interface SearchQuery {
  from: string;
  to: string;
  date: string;
  travelClass: string;
}

interface SearchTrainsPageProps {
  initialQuery: SearchQuery;
  onGoHome: () => void;
  onTrackTrain: (trainNumber: string) => void;
  onViewRoute: () => void;
  onViewDetails?: (trainNumber: string) => void;
}

const TRAIN_TYPES = ['Rajdhani Express', 'Duronto Express', 'Superfast Express', 'Vande Bharat', 'Shatabdi'];

const DEPARTURE_WINDOWS: { id: 'morning' | 'evening' | 'night'; label: string }[] = [
  { id: 'morning', label: 'Morning (06:00–12:00)' },
  { id: 'evening', label: 'Evening (16:00–22:00)' },
  { id: 'night', label: 'Night (22:00–06:00)' },
];

const CLASS_OPTIONS = ['1A', '2A', '3A', 'SL', 'CC', 'EC'];

type SortOption = 'fastest' | 'earliest' | 'confidence' | 'latest';

function parseMinutes(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
}

export default function SearchTrainsPage({
  initialQuery,
  onGoHome,
  onTrackTrain,
  onViewRoute,
  onViewDetails,
}: SearchTrainsPageProps) {
  // Editable search form fields
  const [draftFrom, setDraftFrom] = useState(initialQuery.from || 'New Delhi (NDLS)');
  const [draftTo, setDraftTo] = useState(initialQuery.to || 'Mumbai Central (MMCT)');
  const [draftDate, setDraftDate] = useState(initialQuery.date || '2027-01-03');
  const [draftClass, setDraftClass] = useState(initialQuery.travelClass || 'ALL');

  // Committed query used for results display
  const [appliedQuery, setAppliedQuery] = useState<SearchQuery>({
    from: initialQuery.from || 'New Delhi (NDLS)',
    to: initialQuery.to || 'Mumbai Central (MMCT)',
    date: initialQuery.date || '2027-01-03',
    travelClass: initialQuery.travelClass || 'ALL',
  });

  const [swapped, setSwapped] = useState(false);
  const [fromOpen, setFromOpen] = useState(false);
  const [toOpen, setToOpen] = useState(false);

  // Filters
  const [selectedTypes, setSelectedTypes] = useState<string[]>([
    'Rajdhani Express',
    'Duronto Express',
    'Superfast Express',
  ]);
  const [selectedWindows, setSelectedWindows] = useState<string[]>(['evening', 'morning', 'night']);
  const [selectedClasses, setSelectedClasses] = useState<string[]>(
    initialQuery.travelClass && initialQuery.travelClass !== 'ALL'
      ? [initialQuery.travelClass]
      : ['2A']
  );
  const [sortBy, setSortBy] = useState<SortOption>('fastest');
  const [activeTrain, setActiveTrain] = useState<TrainResult | null>(null);

  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (fromRef.current && !fromRef.current.contains(e.target as Node)) setFromOpen(false);
      if (toRef.current && !toRef.current.contains(e.target as Node)) setToOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const toggleItem = (list: string[], item: string, setter: (v: string[]) => void) => {
    setter(list.includes(item) ? list.filter((i) => i !== item) : [...list, item]);
  };

  const resetFilters = () => {
    setSelectedTypes(TRAIN_TYPES);
    setSelectedWindows(DEPARTURE_WINDOWS.map((w) => w.id));
    setSelectedClasses([]);
    setDraftClass('ALL');
    setAppliedQuery((q) => ({ ...q, travelClass: 'ALL' }));
  };

  const handleSwap = () => {
    setSwapped((s) => !s);
    const prev = draftFrom;
    setDraftFrom(draftTo);
    setDraftTo(prev);
  };

  const handleModifySearch = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedQuery({
      from: draftFrom,
      to: draftTo,
      date: draftDate,
      travelClass: draftClass,
    });
    if (draftClass !== 'ALL') {
      setSelectedClasses([draftClass]);
    }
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

  const filteredTrains = useMemo(() => {
    const fromCodeMatch = appliedQuery.from.match(/\(([A-Z]{2,5})\)/)?.[1];
    const toCodeMatch = appliedQuery.to.match(/\(([A-Z]{2,5})\)/)?.[1];

    // Match route first; fall back to full demo list if custom corridor isn't seeded
    let base = DEMO_TRAINS.filter((t) => {
      if (!fromCodeMatch || !toCodeMatch) return true;
      const isSameOrigin =
        t.fromCode === fromCodeMatch || (fromCodeMatch === 'NDLS' && t.fromCode === 'NZM');
      return isSameOrigin && t.toCode === toCodeMatch;
    });

    if (base.length === 0) {
      base = [...DEMO_TRAINS];
    }

    const filtered = base.filter((train) => {
      const typeOk = selectedTypes.length === 0 || selectedTypes.includes(train.type);
      const windowOk =
        selectedWindows.length === 0 || selectedWindows.includes(train.departureWindow);
      const classOk =
        selectedClasses.length === 0 ||
        selectedClasses.some((cls) => train.classes.includes(cls));
      return typeOk && windowOk && classOk;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'fastest') return a.durationMinutes - b.durationMinutes;
      if (sortBy === 'earliest') return parseMinutes(a.departure) - parseMinutes(b.departure);
      if (sortBy === 'latest') return parseMinutes(b.departure) - parseMinutes(a.departure);
      return b.aiConfidence - a.aiConfidence;
    });
  }, [appliedQuery, selectedTypes, selectedWindows, selectedClasses, sortBy]);

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-muted-brown mb-2">
          <button
            type="button"
            onClick={onGoHome}
            className="hover:text-burgundy transition-colors cursor-pointer"
          >
            Home
          </button>
          <ChevronRight className="w-3.5 h-3.5 text-outline-soft" aria-hidden="true" />
          <span className="text-charcoal font-medium">Search Trains</span>
        </nav>

        {/* Page Title Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-[40px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none"
          >
            Find Your Journey
          </motion.h1>

          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-sand/80 border border-outline-warm/60 text-[12px] tracking-[0.06em] font-medium text-charcoal tabular-nums">
            DEMO DATA <span className="text-outline-soft">•</span> {filteredTrains.length} Trains Found
          </span>
        </div>

        {/* Modify Search Glass Bar */}
        <motion.form
          onSubmit={handleModifySearch}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="glass-champagne rounded-[22px] p-4 sm:p-6 mb-8"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end">
            {/* From Station */}
            <div ref={fromRef} className="md:col-span-3 relative">
              <label
                htmlFor="st-from"
                className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
              >
                From Station
              </label>
              <input
                id="st-from"
                type="text"
                value={draftFrom}
                onFocus={() => {
                  setFromOpen(true);
                  setToOpen(false);
                }}
                onChange={(e) => {
                  setDraftFrom(e.target.value);
                  setFromOpen(true);
                }}
                className="w-full h-11 px-4 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal focus:border-burgundy/60 focus:outline-none focus:ring-2 focus:ring-burgundy/15 transition-all"
              />
              <AnimatePresence>
                {fromOpen && (
                  <motion.ul
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 mt-2 rounded-2xl glass-champagne-strong py-1.5 z-40 max-h-56 overflow-y-auto"
                  >
                    {filterStations(draftFrom).map((s) => (
                      <li key={s.code}>
                        <button
                          type="button"
                          onClick={() => {
                            setDraftFrom(`${s.name} (${s.code})`);
                            setFromOpen(false);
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

            {/* Swap Button */}
            <div className="hidden md:flex md:col-span-1 justify-center pb-0.5">
              <button
                type="button"
                onClick={handleSwap}
                aria-label="Swap stations"
                className="w-10 h-10 rounded-full bg-sand/70 border border-outline-warm/70 text-burgundy flex items-center justify-center hover:bg-burgundy hover:text-cream transition-colors cursor-pointer"
              >
                <motion.span
                  animate={{ rotate: swapped ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                  className="inline-flex"
                >
                  <ArrowLeftRight className="w-4 h-4 stroke-[1.75]" aria-hidden="true" />
                </motion.span>
              </button>
            </div>

            {/* To Station */}
            <div ref={toRef} className="md:col-span-3 relative">
              <label
                htmlFor="st-to"
                className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
              >
                To Station
              </label>
              <input
                id="st-to"
                type="text"
                value={draftTo}
                onFocus={() => {
                  setToOpen(true);
                  setFromOpen(false);
                }}
                onChange={(e) => {
                  setDraftTo(e.target.value);
                  setToOpen(true);
                }}
                className="w-full h-11 px-4 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal focus:border-burgundy/60 focus:outline-none focus:ring-2 focus:ring-burgundy/15 transition-all"
              />
              <AnimatePresence>
                {toOpen && (
                  <motion.ul
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 right-0 mt-2 rounded-2xl glass-champagne-strong py-1.5 z-40 max-h-56 overflow-y-auto"
                  >
                    {filterStations(draftTo).map((s) => (
                      <li key={s.code}>
                        <button
                          type="button"
                          onClick={() => {
                            setDraftTo(`${s.name} (${s.code})`);
                            setToOpen(false);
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

            {/* Date */}
            <div className="md:col-span-2">
              <label
                htmlFor="st-date"
                className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
              >
                Date
              </label>
              <input
                id="st-date"
                type="date"
                value={draftDate}
                onChange={(e) => setDraftDate(e.target.value)}
                className="w-full h-11 px-4 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13px] font-medium text-charcoal focus:border-burgundy/60 focus:outline-none focus:ring-2 focus:ring-burgundy/15 cursor-pointer"
              />
            </div>

            {/* Class */}
            <div className="md:col-span-1">
              <label
                htmlFor="st-class"
                className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
              >
                Class
              </label>
              <div className="relative">
                <select
                  id="st-class"
                  value={draftClass}
                  onChange={(e) => setDraftClass(e.target.value)}
                  className="w-full h-11 pl-3.5 pr-7 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13px] font-medium text-charcoal appearance-none focus:border-burgundy/60 focus:outline-none cursor-pointer"
                >
                  <option value="ALL">All</option>
                  {CLASS_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="w-3.5 h-3.5 text-muted-brown absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Submit */}
            <div className="md:col-span-2">
              <button
                type="submit"
                className="w-full h-11 px-5 rounded-full bg-burgundy text-cream font-display text-[13px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_10px_22px_-8px_rgba(58,16,20,0.4)] transition-all cursor-pointer"
              >
                Modify Search
              </button>
            </div>
          </div>
        </motion.form>

        {/* Main 2-Column Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left Filters Sidebar */}
          <motion.aside
            initial={{ opacity: 0, x: -14 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-3 glass-champagne rounded-[22px] p-6 lg:sticky lg:top-28"
            aria-label="Search Filters"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-[26px] uppercase tracking-[0.03em] text-burgundy font-normal leading-none">
                Filters
              </h2>
              <button
                type="button"
                onClick={resetFilters}
                className="text-[12.5px] font-medium text-charcoal hover:text-burgundy underline-offset-2 hover:underline transition-colors cursor-pointer"
              >
                Reset
              </button>
            </div>

            {/* Train Type */}
            <div className="pb-5 border-b border-outline-warm/45">
              <h3 className="text-[11px] uppercase tracking-[0.16em] text-muted-brown font-medium mb-3">
                Train Type
              </h3>
              <ul className="space-y-2.5">
                {TRAIN_TYPES.map((type) => {
                  const checked = selectedTypes.includes(type);
                  return (
                    <li key={type}>
                      <button
                        type="button"
                        onClick={() => toggleItem(selectedTypes, type, setSelectedTypes)}
                        className="w-full flex items-center gap-2.5 text-left text-[13.5px] text-charcoal hover:text-burgundy transition-colors cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                            checked
                              ? 'bg-burgundy border-burgundy text-cream'
                              : 'bg-ivory-pure border-outline-warm'
                          }`}
                        >
                          {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                        <span>{type}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Departure Window */}
            <div className="py-5 border-b border-outline-warm/45">
              <h3 className="text-[11px] uppercase tracking-[0.16em] text-muted-brown font-medium mb-3">
                Departure Window
              </h3>
              <ul className="space-y-2.5">
                {DEPARTURE_WINDOWS.map((win) => {
                  const checked = selectedWindows.includes(win.id);
                  return (
                    <li key={win.id}>
                      <button
                        type="button"
                        onClick={() => toggleItem(selectedWindows, win.id, setSelectedWindows)}
                        className="w-full flex items-center gap-2.5 text-left text-[13px] text-charcoal hover:text-burgundy transition-colors cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                            checked
                              ? 'bg-burgundy border-burgundy text-cream'
                              : 'bg-ivory-pure border-outline-warm'
                          }`}
                        >
                          {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                        </span>
                        <span>{win.label}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Available Classes */}
            <div className="pt-5">
              <h3 className="text-[11px] uppercase tracking-[0.16em] text-muted-brown font-medium mb-3">
                Available Classes
              </h3>
              <div className="flex flex-wrap gap-2">
                {CLASS_OPTIONS.map((cls) => {
                  const active = selectedClasses.includes(cls);
                  return (
                    <button
                      key={cls}
                      type="button"
                      onClick={() => toggleItem(selectedClasses, cls, setSelectedClasses)}
                      className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-medium border transition-all cursor-pointer ${
                        active
                          ? 'bg-sand/85 border-burgundy/35 text-burgundy'
                          : 'bg-ivory-pure/80 border-outline-warm/70 text-charcoal hover:border-burgundy/30'
                      }`}
                    >
                      {cls}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.aside>

          {/* Right Results Column */}
          <div className="lg:col-span-9 flex flex-col gap-5">
            {/* Meta + Sort Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-[13.5px] text-muted-brown">
                Showing trains from <span className="text-charcoal font-medium">{appliedQuery.from}</span> to{' '}
                <span className="text-charcoal font-medium">{appliedQuery.to}</span>
              </p>

              <div className="relative">
                <select
                  aria-label="Sort trains"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="h-9 pl-4 pr-8 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[12.5px] font-medium text-charcoal appearance-none focus:border-burgundy/50 focus:outline-none cursor-pointer"
                >
                  <option value="fastest">Sort by: Fastest Duration</option>
                  <option value="earliest">Sort by: Earliest Departure</option>
                  <option value="latest">Sort by: Latest Departure</option>
                  <option value="confidence">Sort by: AI Confidence</option>
                </select>
                <ChevronDown
                  className="w-3.5 h-3.5 text-muted-brown absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Train Cards */}
            {filteredTrains.length === 0 ? (
              <div className="glass-champagne rounded-[22px] p-12 text-center">
                <TrainFront className="w-8 h-8 text-burgundy/40 mx-auto mb-3" aria-hidden="true" />
                <h3 className="font-display text-[22px] uppercase text-burgundy">
                  No matching trains for selected filters
                </h3>
                <p className="text-[14px] text-muted-brown mt-1">
                  Try clearing one or more filters to view available corridor services.
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-5 px-6 py-2 rounded-full bg-burgundy text-cream font-display text-[13px] tracking-[0.12em] uppercase cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {filteredTrains.map((train, index) => (
                  <motion.article
                    key={train.number}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.45,
                      delay: index * 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="group glass-champagne rounded-[22px] p-5 sm:p-6 transition-all duration-250 hover:-translate-y-0.5 hover:border-white/90 hover:shadow-[0_24px_52px_-16px_rgba(58,16,20,0.16)]"
                  >
                    {/* Top Row */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
                      {/* Thumbnail + Identity */}
                      <div className="flex items-center gap-4 sm:gap-5 min-w-0">
                        <div className="w-20 h-14 sm:w-24 sm:h-16 rounded-[12px] overflow-hidden bg-sand/60 border border-white/60 shrink-0">
                          <img
                            src={train.image}
                            alt={train.name}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 hero-photo-grade"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                            <span className="font-body text-[13.5px] font-semibold text-gold tabular-nums">
                              {train.number}
                            </span>
                            <h3 className="font-display text-[20px] sm:text-[22px] uppercase tracking-[0.03em] text-burgundy font-normal leading-tight truncate">
                              {train.name}
                            </h3>
                          </div>
                          <p className="text-[13px] text-muted-brown mt-1">
                            {train.runsLabel} • {train.stopsCount} intermediate stops •{' '}
                            {train.classes.join(', ')}
                          </p>
                        </div>
                      </div>

                      {/* Schedule Block */}
                      <div className="flex items-center justify-between md:justify-end gap-5 sm:gap-6 shrink-0 pt-2 md:pt-0">
                        <div className="text-left md:text-right tabular-nums">
                          <div className="font-display text-[28px] sm:text-[32px] text-charcoal leading-none font-normal">
                            {train.departure}
                          </div>
                          <div className="text-[11.5px] uppercase tracking-[0.08em] text-muted-brown mt-1">
                            {train.fromCode}
                          </div>
                        </div>

                        <div className="flex flex-col items-center min-w-[72px]">
                          <span className="text-[12px] text-muted-brown tabular-nums mb-1">
                            {train.duration}
                          </span>
                          <div className="w-full h-[1.5px] bg-gradient-to-r from-outline-warm via-gold to-outline-warm rounded-full" />
                        </div>

                        <div className="text-right tabular-nums">
                          <div className="font-display text-[28px] sm:text-[32px] text-charcoal leading-none font-normal">
                            {train.arrival}
                          </div>
                          <div className="text-[11.5px] uppercase tracking-[0.08em] text-muted-brown mt-1">
                            {train.toCode}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Divider */}
                    <div className="my-4 h-px bg-outline-warm/45" />

                    {/* Bottom Row */}
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="inline-flex items-center gap-2 text-[13px] text-muted-brown">
                        <Sparkles className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
                        <span>
                          AI Historical On-Time Confidence:{' '}
                          <strong className="text-charcoal font-medium tabular-nums">
                            {train.aiConfidence}%
                          </strong>
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            onViewDetails ? onViewDetails(train.number) : setActiveTrain(train)
                          }
                          className="h-9 px-4 sm:px-5 rounded-full bg-sand/65 border border-outline-warm/60 text-burgundy font-display text-[12px] tracking-[0.1em] uppercase hover:bg-sand transition-colors cursor-pointer"
                        >
                          View Details
                        </button>
                        <button
                          type="button"
                          onClick={onViewRoute}
                          className="h-9 px-4 sm:px-5 rounded-full bg-sand/65 border border-outline-warm/60 text-burgundy font-display text-[12px] tracking-[0.1em] uppercase hover:bg-sand transition-colors cursor-pointer"
                        >
                          View Route
                        </button>
                        <button
                          type="button"
                          onClick={() => onTrackTrain(train.number)}
                          className="h-9 px-5 sm:px-6 rounded-full bg-burgundy text-cream font-display text-[12px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_8px_18px_-6px_rgba(58,16,20,0.4)] transition-all cursor-pointer"
                        >
                          Track Train
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Train Details Modal */}
      <AnimatePresence>
        {activeTrain && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-charcoal/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveTrain(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-lg rounded-[24px] glass-champagne-strong overflow-hidden"
            >
              <div className="relative h-40">
                <img
                  src={activeTrain.image}
                  alt={activeTrain.name}
                  className="w-full h-full object-cover hero-photo-grade"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal/70 via-charcoal/20 to-transparent" />
                <button
                  type="button"
                  onClick={() => setActiveTrain(null)}
                  aria-label="Close train details"
                  className="absolute top-4 right-4 w-8 h-8 rounded-full bg-cream/90 text-charcoal flex items-center justify-center hover:bg-cream cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
                <div className="absolute bottom-4 left-6 right-6">
                  <span className="text-[11px] uppercase tracking-[0.18em] text-amber font-medium">
                    {activeTrain.number} · {activeTrain.type}
                  </span>
                  <h2 className="font-display text-[26px] uppercase text-cream leading-tight">
                    {activeTrain.name}
                  </h2>
                </div>
              </div>

              <div className="p-6 space-y-5">
                <div className="flex items-center justify-between text-[13.5px] pb-4 border-b border-outline-warm/45">
                  <div className="inline-flex items-center gap-1.5 text-charcoal font-medium">
                    <Clock className="w-4 h-4 text-gold" />
                    {activeTrain.departure} ({activeTrain.fromCode}) → {activeTrain.arrival} ({activeTrain.toCode})
                  </div>
                  <span className="text-muted-brown tabular-nums">{activeTrain.duration}</span>
                </div>

                <div>
                  <span className="block text-[11px] uppercase tracking-[0.16em] text-muted-brown font-medium mb-2.5">
                    Intermediate Stops ({activeTrain.intermediateStops.length})
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {activeTrain.intermediateStops.map((stop) => (
                      <span
                        key={stop}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-ivory-pure/80 border border-outline-warm/60 text-[12px] text-charcoal"
                      >
                        <MapPin className="w-3 h-3 text-burgundy/70" />
                        {stop}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-outline-warm/45">
                  <span className="text-[13px] text-muted-brown">
                    AI Confidence: <strong className="text-sage-text">{activeTrain.aiConfidence}%</strong> · {activeTrain.etaDelta}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const num = activeTrain.number;
                      setActiveTrain(null);
                      onTrackTrain(num);
                    }}
                    className="inline-flex items-center gap-1.5 h-9 px-5 rounded-full bg-burgundy text-cream font-display text-[12px] tracking-[0.12em] uppercase hover:bg-wine cursor-pointer"
                  >
                    <Radio className="w-3.5 h-3.5" />
                    Track Live
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
