import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  MapPin,
  Clock,
  Utensils,
  Wifi,
  PlugZap,
  Sparkles,
  BedDouble,
  ShieldCheck,
  Radio,
} from 'lucide-react';
import { DEMO_TRAINS, type TrainResult } from '../data/railwayData';

type DetailTab = 'overview' | 'route' | 'schedule' | 'facilities' | 'live';

interface TrainDetailsPageProps {
  trainNumber?: string;
  onBackToSearch: () => void;
  onTrackTrain: (trainNumber: string) => void;
  onViewRouteMap: () => void;
}

const TABS: { id: DetailTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'route', label: 'Route' },
  { id: 'schedule', label: 'Schedule' },
  { id: 'facilities', label: 'Facilities' },
  { id: 'live', label: 'Live Status' },
];

const FACILITIES = [
  { icon: Utensils, label: 'Onboard Pantry & Dining', note: 'Complimentary meals included in fare' },
  { icon: BedDouble, label: 'Linen & Bedding', note: 'Sanitized blankets, pillows & sheets' },
  { icon: PlugZap, label: 'In-Seat Power Outlets', note: '230V sockets at every berth' },
  { icon: Wifi, label: 'Onboard Infotainment', note: 'Local corridor entertainment hub' },
  { icon: ShieldCheck, label: 'CCTV & RPF Security', note: 'Enhanced vestibule monitoring' },
  { icon: Sparkles, label: 'Bio-Vacuum Restrooms', note: 'Maintained at every major halt' },
];

export default function TrainDetailsPage({
  trainNumber,
  onBackToSearch,
  onTrackTrain,
  onViewRouteMap,
}: TrainDetailsPageProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const train: TrainResult =
    DEMO_TRAINS.find((t) => t.number === trainNumber) || DEMO_TRAINS[0];

  const isRajdhani = train.type === 'Rajdhani Express';
  const distanceLabel =
    train.fromCode === 'NDLS' && train.toCode === 'MMCT'
      ? '1,384 km'
      : train.fromCode === 'NZM' && train.toCode === 'MMCT'
        ? '1,378 km'
        : train.toCode === 'BSB'
          ? '759 km'
          : train.toCode === 'HWH'
            ? '1,451 km'
            : train.toCode === 'SBC'
              ? '362 km'
              : '702 km';

  const operatingDays =
    train.runsLabel === 'Runs Daily'
      ? 'Mon, Tue, Wed, Thu, Fri, Sat, Sun'
      : train.runsLabel;

  const fullStops = [
    { name: train.from, code: train.fromCode, arr: 'Source', dep: train.departure, halt: '—', pf: '3' },
    ...train.intermediateStops.map((stop, idx) => ({
      name: stop,
      code: stop.slice(0, 3).toUpperCase(),
      arr: `${String((18 + idx * 2) % 24).padStart(2, '0')}:30`,
      dep: `${String((18 + idx * 2) % 24).padStart(2, '0')}:38`,
      halt: '8 min',
      pf: String((idx % 5) + 1),
    })),
    { name: train.to, code: train.toCode, arr: train.arrival, dep: 'Dest', halt: '—', pf: '5' },
  ];

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Utility Row */}
        <div className="flex items-center justify-between gap-4 mb-3">
          <button
            type="button"
            onClick={onBackToSearch}
            className="inline-flex items-center gap-1.5 text-[12px] uppercase tracking-[0.14em] font-medium text-charcoal hover:text-burgundy transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
            <span>Back to Search</span>
          </button>

          <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-sand/80 border border-outline-warm/60 text-[11px] tracking-[0.12em] uppercase font-medium text-charcoal">
            DEMO DATA
          </span>
        </div>

        {/* Display Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[40px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none mb-6"
        >
          Your Train, In Detail
        </motion.h1>

        {/* Train Hero Card */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          className="glass-champagne rounded-[24px] p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
            <div className="w-28 h-20 sm:w-32 sm:h-22 rounded-[14px] overflow-hidden bg-sand/60 border border-white/60 shrink-0">
              <img
                src={train.image}
                alt={train.name}
                className="w-full h-full object-cover hero-photo-grade"
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="px-3 py-0.5 rounded-full bg-sand/75 border border-outline-warm/60 text-[11.5px] font-medium text-charcoal">
                  {train.type}
                </span>
                <span
                  className={`px-3 py-0.5 rounded-full text-[11.5px] font-medium ${
                    train.status === 'On Time' || train.status === 'Early Arrival'
                      ? 'bg-sage-bg text-sage-text'
                      : 'bg-[#F9EEDB] text-[#6B4810]'
                  }`}
                >
                  {train.status}
                </span>
              </div>

              <h2 className="font-display text-[26px] sm:text-[32px] uppercase tracking-[0.025em] text-burgundy font-normal leading-tight truncate">
                {train.number} {train.name}
              </h2>
              <p className="text-[14px] text-muted-brown mt-1">
                {train.from} ({train.fromCode}) → {train.to} ({train.toCode}) • {train.duration}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onTrackTrain(train.number)}
              className="h-10 px-6 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_10px_22px_-8px_rgba(58,16,20,0.4)] transition-all cursor-pointer"
            >
              Track Train
            </button>
            <button
              type="button"
              onClick={onViewRouteMap}
              className="h-10 px-6 rounded-full bg-sand/65 border border-outline-warm/60 text-burgundy font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-sand transition-colors cursor-pointer"
            >
              View Route Map
            </button>
          </div>
        </motion.section>

        {/* Pill Tab Bar */}
        <div
          role="tablist"
          aria-label="Train Detail Sections"
          className="inline-flex flex-wrap items-center gap-1 p-1.5 rounded-full glass-champagne mb-6"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-5 py-2 rounded-full font-display text-[12.5px] tracking-[0.1em] uppercase transition-colors cursor-pointer ${
                  active ? 'text-cream' : 'text-muted-brown hover:text-burgundy'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="train-details-tab-pill"
                    className="absolute inset-0 rounded-full bg-burgundy shadow-[0_6px_16px_-4px_rgba(58,16,20,0.42)]"
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Content Panel */}
        <AnimatePresence mode="wait">
          <motion.section
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="glass-champagne rounded-[24px] p-6 sm:p-8 lg:p-9"
          >
            {activeTab === 'overview' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-7">
                <div>
                  <span className="block text-[12px] text-muted-brown mb-1">Train Number</span>
                  <div className="font-display text-[32px] text-burgundy leading-none tabular-nums">
                    {train.number}
                  </div>
                </div>
                <div>
                  <span className="block text-[12px] text-muted-brown mb-1">Origin</span>
                  <div className="text-[16px] font-medium text-charcoal">
                    {train.from} ({train.fromCode})
                  </div>
                </div>
                <div>
                  <span className="block text-[12px] text-muted-brown mb-1">Destination</span>
                  <div className="text-[16px] font-medium text-charcoal">
                    {train.to} ({train.toCode})
                  </div>
                </div>

                <div>
                  <span className="block text-[12px] text-muted-brown mb-1">Train Type</span>
                  <div className="text-[16px] font-medium text-charcoal">
                    {isRajdhani ? 'Rajdhani Superfast' : train.type}
                  </div>
                </div>
                <div>
                  <span className="block text-[12px] text-muted-brown mb-1">Journey Duration</span>
                  <div className="text-[16px] font-medium text-charcoal tabular-nums">
                    {train.duration} ({distanceLabel})
                  </div>
                </div>
                <div>
                  <span className="block text-[12px] text-muted-brown mb-1">Operating Days</span>
                  <div className="text-[16px] font-medium text-charcoal">{operatingDays}</div>
                </div>
              </div>
            )}

            {activeTab === 'route' && (
              <div>
                <h3 className="font-display text-[22px] uppercase text-burgundy mb-4">
                  Corridor Stops ({fullStops.length})
                </h3>
                <div className="flex flex-wrap gap-2.5">
                  {fullStops.map((stop, idx) => (
                    <span
                      key={`${stop.name}-${idx}`}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[13px] border ${
                        idx === 0 || idx === fullStops.length - 1
                          ? 'bg-burgundy text-cream border-burgundy font-medium'
                          : 'bg-ivory-pure/80 text-charcoal border-outline-warm/60'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5 opacity-80" />
                      {stop.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'schedule' && (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[540px]">
                  <thead>
                    <tr className="border-b border-outline-warm/50 text-[11px] uppercase tracking-[0.16em] text-muted-brown">
                      <th className="py-3 pr-4 font-medium">Station</th>
                      <th className="py-3 px-4 font-medium">Arrival</th>
                      <th className="py-3 px-4 font-medium">Departure</th>
                      <th className="py-3 px-4 font-medium">Halt</th>
                      <th className="py-3 pl-4 font-medium text-right">Platform</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-outline-warm/35 text-[14px]">
                    {fullStops.map((stop, idx) => (
                      <tr key={`${stop.name}-${idx}`} className="hover:bg-ivory-pure/45 transition-colors">
                        <td className="py-3.5 pr-4 font-medium text-charcoal">
                          {stop.name}{' '}
                          <span className="text-[11.5px] text-muted-brown font-normal ml-1">
                            ({stop.code})
                          </span>
                        </td>
                        <td className="py-3.5 px-4 tabular-nums text-charcoal">{stop.arr}</td>
                        <td className="py-3.5 px-4 tabular-nums text-charcoal">{stop.dep}</td>
                        <td className="py-3.5 px-4 text-muted-brown">{stop.halt}</td>
                        <td className="py-3.5 pl-4 text-right tabular-nums text-burgundy font-medium">
                          PF {stop.pf}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'facilities' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {FACILITIES.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.label}
                      className="rounded-[18px] bg-ivory-pure/70 border border-outline-warm/50 p-4 flex items-start gap-3.5"
                    >
                      <span className="w-10 h-10 rounded-full bg-burgundy/10 text-burgundy flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4 stroke-[1.75]" />
                      </span>
                      <div>
                        <div className="text-[14px] font-medium text-charcoal">{item.label}</div>
                        <div className="text-[12.5px] text-muted-brown mt-0.5">{item.note}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === 'live' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[12px] font-medium text-sage-text bg-sage-bg px-3 py-1 rounded-full mb-3">
                    <Radio className="w-3.5 h-3.5" />
                    {train.status} • AI Confidence {train.aiConfidence}%
                  </div>
                  <h3 className="font-display text-[26px] uppercase text-burgundy leading-tight">
                    Real-Time Tracking Ready
                  </h3>
                  <p className="text-[14px] text-muted-brown mt-1.5 flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-gold" />
                    Forecast variance: {train.etaDelta}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onTrackTrain(train.number)}
                  className="h-11 px-7 rounded-full bg-burgundy text-cream font-display text-[13px] tracking-[0.12em] uppercase hover:bg-wine transition-colors cursor-pointer shrink-0"
                >
                  Open Live Tracker
                </button>
              </div>
            )}
          </motion.section>
        </AnimatePresence>
      </div>
    </div>
  );
}
