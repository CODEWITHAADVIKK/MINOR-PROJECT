import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrainFront, RefreshCw, X, Sparkles, Clock, MapPin } from 'lucide-react';
import { LIVE_STATUS_TRAINS, type LiveStatusTrain } from '../data/runningStatusData';

interface TrainRunningStatusPageProps {
  initialTrainNumber?: string;
  onExplainEta: () => void;
}

export default function TrainRunningStatusPage({
  initialTrainNumber,
  onExplainEta,
}: TrainRunningStatusPageProps) {
  const defaultTrain =
    LIVE_STATUS_TRAINS.find((t) => t.number === initialTrainNumber) || LIVE_STATUS_TRAINS[0];

  const [selected, setSelected] = useState<LiveStatusTrain>(defaultTrain);
  const [query, setQuery] = useState(`${defaultTrain.number} ${defaultTrain.name}`);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdatedLabel, setLastUpdatedLabel] = useState(defaultTrain.lastUpdated);
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [etaModalOpen, setEtaModalOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialTrainNumber) {
      const found = LIVE_STATUS_TRAINS.find((t) => t.number === initialTrainNumber);
      if (found) {
        setSelected(found);
        setQuery(`${found.number} ${found.name}`);
        setLastUpdatedLabel(found.lastUpdated);
      }
    }
  }, [initialTrainNumber]);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const suggestions = LIVE_STATUS_TRAINS.filter(
    (t) =>
      t.number.includes(query.trim()) ||
      t.name.toLowerCase().includes(query.trim().toLowerCase()) ||
      t.fromCode.toLowerCase().includes(query.trim().toLowerCase()) ||
      t.toCode.toLowerCase().includes(query.trim().toLowerCase())
  );

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const match = suggestions[0] || LIVE_STATUS_TRAINS[0];
    setSelected(match);
    setQuery(`${match.number} ${match.name}`);
    setLastUpdatedLabel('Just now');
    setDropdownOpen(false);
  };

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setRefreshing(false);
      setLastUpdatedLabel('Just now');
    }, 550);
  };

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-stretch">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* Header Row */}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <motion.h1
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="font-display text-[40px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none"
                >
                  Follow Your Journey
                </motion.h1>
                <p className="text-[14.5px] text-muted-brown mt-2">
                  Track train movement, station progress, and AI arrival estimates.
                </p>
              </div>
              <span className="inline-flex items-center px-3.5 py-1.5 rounded-full bg-sand/80 border border-outline-warm/60 text-[11px] tracking-[0.12em] uppercase font-medium text-charcoal mt-1">
                DEMO DATA
              </span>
            </div>

            {/* Train Track Search Bar */}
            <div ref={searchRef} className="relative z-30">
              <form
                onSubmit={handleTrackSubmit}
                className="glass-champagne rounded-[20px] p-2.5 pl-4 flex items-center gap-3"
              >
                <TrainFront className="w-4 h-4 text-burgundy shrink-0 stroke-[1.75]" aria-hidden="true" />
                <input
                  type="text"
                  aria-label="Enter train number or name"
                  value={query}
                  onFocus={() => setDropdownOpen(true)}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setDropdownOpen(true);
                  }}
                  placeholder="Enter train number or name (e.g. 12951)"
                  className="w-full bg-transparent text-[14px] font-medium text-charcoal placeholder:text-outline-soft focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 px-6 rounded-full bg-burgundy text-cream font-display text-[13px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] transition-all cursor-pointer shrink-0"
                >
                  Track
                </button>
              </form>

              <AnimatePresence>
                {dropdownOpen && (
                  <motion.ul
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.16 }}
                    className="absolute left-0 right-0 mt-2 rounded-2xl glass-champagne-strong py-1.5 overflow-hidden z-40"
                  >
                    {(suggestions.length > 0 ? suggestions : LIVE_STATUS_TRAINS).map((train) => (
                      <li key={train.number}>
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(train);
                            setQuery(`${train.number} ${train.name}`);
                            setLastUpdatedLabel(train.lastUpdated);
                            setDropdownOpen(false);
                          }}
                          className="w-full px-4 py-2.5 text-left flex items-center justify-between hover:bg-sand/50 transition-colors cursor-pointer"
                        >
                          <div>
                            <span className="text-[13px] font-semibold text-gold mr-2 tabular-nums">
                              {train.number}
                            </span>
                            <span className="text-[13.5px] font-medium text-charcoal">
                              {train.name}
                            </span>
                          </div>
                          <span className="text-[11.5px] text-muted-brown">
                            {train.fromCode} → {train.toCode}
                          </span>
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {/* Active Train Status Card */}
            <motion.div
              key={selected.number}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="glass-champagne rounded-[24px] p-5 sm:p-6 flex-1 flex flex-col justify-between gap-5"
            >
              {/* Card Top Identity Row */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-12 sm:w-20 sm:h-14 rounded-[12px] overflow-hidden bg-sand/60 border border-white/60 shrink-0">
                    <img
                      src={selected.image}
                      alt={selected.name}
                      className="w-full h-full object-cover hero-photo-grade"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-[20px] sm:text-[22px] uppercase tracking-[0.03em] text-burgundy font-normal leading-tight truncate">
                      {selected.number} {selected.name}
                    </h2>
                    <p className="text-[13px] text-muted-brown mt-0.5 truncate">
                      {selected.from} ({selected.fromCode}) → {selected.to} ({selected.toCode})
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[12px] font-medium shrink-0 ${
                    selected.delayMinutes === 0
                      ? 'bg-sage-bg text-sage-text'
                      : 'bg-[#F9EEDB] text-[#6B4810]'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      selected.delayMinutes === 0 ? 'bg-sage' : 'bg-amber'
                    }`}
                  />
                  {selected.statusLabel}
                </span>
              </div>

              {/* Warm Summary Strip */}
              <div className="rounded-[16px] bg-sand/55 border border-outline-warm/40 px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <span className="block text-[11.5px] text-muted-brown">Scheduled Departure</span>
                  <span className="block font-display text-[20px] text-charcoal mt-0.5 tabular-nums">
                    {selected.scheduledDeparture} • {selected.fromCode}
                  </span>
                </div>
                <div>
                  <span className="block text-[11.5px] text-muted-brown">Estimated Arrival</span>
                  <span className="block font-display text-[20px] text-charcoal mt-0.5 tabular-nums">
                    {selected.estimatedArrival} • {selected.toCode}
                  </span>
                </div>
                <div>
                  <span className="block text-[11.5px] text-muted-brown">Expected Delay</span>
                  <span className="block font-display text-[20px] text-charcoal mt-0.5 tabular-nums">
                    {selected.delayMinutes} min
                  </span>
                </div>
              </div>

              {/* 3 Small Status Metric Tiles */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-[14px] bg-ivory-pure/70 border border-outline-warm/50 px-4 py-3">
                  <span className="block text-[11.5px] text-muted-brown">Current Station</span>
                  <span className="block text-[13.5px] font-medium text-charcoal mt-0.5 truncate">
                    {selected.currentStation}
                  </span>
                </div>

                <div className="rounded-[14px] bg-ivory-pure/70 border border-outline-warm/50 px-4 py-3">
                  <span className="block text-[11.5px] text-muted-brown">Next Halt</span>
                  <span className="block text-[13.5px] font-medium text-charcoal mt-0.5 truncate">
                    {selected.nextHalt}
                  </span>
                </div>

                <div className="rounded-[14px] bg-ivory-pure/70 border border-outline-warm/50 px-4 py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="block text-[11.5px] text-muted-brown">Last Updated</span>
                    <span className="block text-[13.5px] font-medium text-charcoal mt-0.5 truncate">
                      {lastUpdatedLabel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleRefresh}
                    aria-label="Refresh live status"
                    className="w-8 h-8 rounded-full bg-sand/70 text-burgundy flex items-center justify-center hover:bg-burgundy hover:text-cream transition-colors shrink-0 cursor-pointer"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                      aria-hidden="true"
                    />
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setEtaModalOpen(true)}
                  className="h-10 px-6 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_10px_22px_-8px_rgba(58,16,20,0.4)] transition-all cursor-pointer"
                >
                  Explain This ETA
                </button>
                <button
                  type="button"
                  onClick={() => setScheduleOpen(true)}
                  className="h-10 px-6 rounded-full bg-sand/65 border border-outline-warm/60 text-burgundy font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-sand transition-colors cursor-pointer"
                >
                  View Full Schedule
                </button>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Live Corridor Position Map */}
          <motion.aside
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 glass-champagne rounded-[24px] p-5 sm:p-6 flex flex-col gap-5"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-[28px] sm:text-[32px] uppercase tracking-[0.02em] text-burgundy font-normal leading-[1.05]">
                Live Corridor
                <br />
                Position
              </h2>
              <span className="px-3.5 py-1.5 rounded-full bg-sand/75 border border-outline-warm/60 text-[11.5px] font-medium text-charcoal leading-tight text-center">
                {selected.corridor}
              </span>
            </div>

            <div className="flex-1 min-h-[300px] rounded-[18px] bg-ivory-pure/55 border border-outline-warm/45 flex items-center justify-center p-4">
              <svg
                viewBox="0 0 360 360"
                className="w-full h-full max-h-[330px]"
                role="img"
                aria-label={`Live corridor position map for ${selected.name}`}
              >
                {/* Stylized warm corridor polygon */}
                <path
                  d="M175,38 L250,120 L225,220 L175,322 L115,245 L95,155 Z"
                  fill="#EFE3D2"
                  fillOpacity="0.82"
                  stroke="#D9C7B2"
                  strokeWidth="1.5"
                />

                {/* Route line (remaining in amber) */}
                <line
                  x1={selected.mapNodes[0].x}
                  y1={selected.mapNodes[0].y}
                  x2={selected.mapNodes[3].x}
                  y2={selected.mapNodes[3].y}
                  stroke="#C58C49"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeOpacity="0.8"
                />

                {/* Completed segment (burgundy) */}
                <motion.line
                  key={`done-${selected.number}`}
                  x1={selected.mapNodes[0].x}
                  y1={selected.mapNodes[0].y}
                  x2={selected.mapNodes[1].x}
                  y2={selected.mapNodes[1].y}
                  stroke="#3A1014"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                />

                {/* Map nodes */}
                {selected.mapNodes.map((node) => (
                  <g key={node.label}>
                    {node.state === 'current' && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r="11"
                        fill="#D99A58"
                        fillOpacity="0.35"
                        className="animate-pulse-ring"
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={node.state === 'current' ? 7 : 5}
                      fill={
                        node.state === 'current'
                          ? '#3A1014'
                          : node.state === 'departed'
                            ? '#C58C49'
                            : node.state === 'destination'
                              ? '#521C20'
                              : '#8A766E'
                      }
                      stroke={node.state === 'current' ? '#D99A58' : '#FAF5ED'}
                      strokeWidth={node.state === 'current' ? 2.5 : 1.5}
                    />
                    <text
                      x={node.x + 14}
                      y={node.y + 4}
                      fill={node.state === 'current' ? '#3A1014' : '#5C4A45'}
                      fontSize={node.state === 'current' ? '11.5' : '10.5'}
                      fontWeight={node.state === 'current' ? '600' : '400'}
                      fontFamily="Inter, sans-serif"
                    >
                      {node.label}
                    </text>
                  </g>
                ))}
              </svg>
            </div>
          </motion.aside>
        </div>

        {/* Bottom Journey Station Timeline */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="mt-7 glass-champagne rounded-[24px] p-5 sm:p-7"
          aria-label="Journey Station Timeline"
        >
          <h2 className="font-display text-[26px] sm:text-[28px] uppercase tracking-[0.03em] text-burgundy font-normal mb-5">
            Journey Station Timeline
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
            {selected.timeline.map((stop) => {
              const isCurrent = stop.status === 'current';
              const isDeparted = stop.status === 'departed';
              return (
                <div
                  key={stop.code}
                  className={`rounded-[16px] px-4 py-4 border transition-all ${
                    isCurrent
                      ? 'bg-burgundy border-burgundy text-cream shadow-[0_14px_28px_-10px_rgba(58,16,20,0.48)]'
                      : isDeparted
                        ? 'bg-sand/65 border-outline-warm/60 text-charcoal'
                        : 'bg-ivory-pure/75 border-outline-warm/50 text-charcoal'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[11.5px] font-medium">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        isCurrent
                          ? 'bg-amber'
                          : isDeparted
                            ? 'bg-gold'
                            : 'bg-outline-soft/70'
                      }`}
                    />
                    <span className={isCurrent ? 'text-amber' : 'text-muted-brown'}>
                      {stop.statusLabel}
                    </span>
                  </div>
                  <div
                    className={`text-[14.5px] font-medium mt-2 leading-snug ${
                      isCurrent ? 'text-cream' : 'text-charcoal'
                    }`}
                  >
                    {stop.station} ({stop.code})
                  </div>
                  <div
                    className={`text-[12.5px] mt-1 tabular-nums ${
                      isCurrent ? 'text-sand/90' : 'text-muted-brown'
                    }`}
                  >
                    {stop.timeText}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.section>
      </div>

      {/* Explain ETA Modal */}
      <AnimatePresence>
        {etaModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-charcoal/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setEtaModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-md rounded-[24px] glass-champagne-strong p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex items-center gap-1 text-[11px] uppercase tracking-[0.16em] text-gold font-medium">
                    <Sparkles className="w-3.5 h-3.5" /> RailCast AI
                  </span>
                  <h3 className="font-display text-[24px] uppercase text-burgundy mt-0.5">
                    ETA Forecast Explanation
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEtaModalOpen(false)}
                  className="w-8 h-8 rounded-full bg-cream border border-outline-warm/60 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[13.5px] text-muted-brown mt-3 leading-relaxed">
                <strong className="text-charcoal">
                  {selected.number} {selected.name}
                </strong>{' '}
                shows a <strong className="text-sage-text">{selected.aiConfidence}%</strong> confidence
                estimate for {selected.estimatedArrival} arrival based on clear signal aspects,
                on-time dwell at {selected.currentStation}, and low weather variance.
              </p>
              <div className="flex gap-2.5 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setEtaModalOpen(false);
                    onExplainEta();
                  }}
                  className="flex-1 h-10 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-wine cursor-pointer"
                >
                  Open AI Insights
                </button>
                <button
                  type="button"
                  onClick={() => setEtaModalOpen(false)}
                  className="h-10 px-5 rounded-full bg-sand/70 text-burgundy font-display text-[12.5px] tracking-[0.12em] uppercase cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full Schedule Modal */}
      <AnimatePresence>
        {scheduleOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-charcoal/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setScheduleOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 6 }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              className="w-full max-w-lg rounded-[24px] glass-champagne-strong p-6"
            >
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-outline-warm/45">
                <div>
                  <span className="text-[11px] uppercase tracking-[0.16em] text-gold font-medium">
                    Full Schedule Preview
                  </span>
                  <h3 className="font-display text-[24px] uppercase text-burgundy mt-0.5">
                    {selected.number} {selected.name}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setScheduleOpen(false)}
                  className="w-8 h-8 rounded-full bg-cream border border-outline-warm/60 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-4 divide-y divide-outline-warm/40">
                {selected.timeline.map((stop) => (
                  <div key={stop.code} className="py-3 flex items-center justify-between text-[13.5px]">
                    <div className="flex items-center gap-2.5">
                      <MapPin className="w-4 h-4 text-burgundy/70 shrink-0" />
                      <div>
                        <div className="font-medium text-charcoal">
                          {stop.station} ({stop.code})
                        </div>
                        <div className="text-[11.5px] text-muted-brown">
                          Platform {stop.platform} · {stop.statusLabel}
                        </div>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-charcoal font-medium tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-gold" />
                      {stop.timeText}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
