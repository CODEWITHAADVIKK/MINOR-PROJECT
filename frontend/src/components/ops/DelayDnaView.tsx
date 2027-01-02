import { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

interface DnaDataset {
  id: string;
  label: string;
  defaultStation: string;
  factors: { name: string; pct: number; mins: string; color: string }[];
  propagation: { station: string; delay: string; cls: string }[];
}

const DNA_DATASETS: DnaDataset[] = [
  {
    id: '12302',
    label: '12302 Howrah Rajdhani',
    defaultStation: 'Kanpur Central (CNB)',
    factors: [
      { name: 'Corridor Congestion (CNB–PRYJ)', pct: 48, mins: '+21 min', color: '#3A1014' },
      { name: 'Preceding Freight Train Crossing', pct: 28, mins: '+12 min', color: '#C58C49' },
      { name: 'Station Dwell Time Overrun', pct: 16, mins: '+7 min', color: '#B76C45' },
      { name: 'Weather / Fog Speed Restriction', pct: 8, mins: '+4 min', color: '#D99A58' },
    ],
    propagation: [
      { station: 'Kanpur Central (CNB)', delay: '+44 min', cls: 'bg-[#F7E4E3] text-[#6B211E]' },
      { station: 'Prayagraj Jn (PRYJ)', delay: '+36 min', cls: 'bg-[#F9EEDB] text-[#6B4810]' },
      { station: 'Dd Upadhyaya Jn (DDU)', delay: '+24 min', cls: 'bg-sand/65 text-charcoal' },
    ],
  },
  {
    id: '12951',
    label: '12951 Mumbai Rajdhani',
    defaultStation: 'Kota Jn (KOTA)',
    factors: [
      { name: 'Signal Clearance (BRC–ST)', pct: 42, mins: '+5 min', color: '#3A1014' },
      { name: 'Station Dwell Variance (KOTA)', pct: 26, mins: '+3 min', color: '#C58C49' },
      { name: 'Weather / Mist Advisory', pct: 22, mins: '+3 min', color: '#B76C45' },
      { name: 'Approach Speed Restriction', pct: 10, mins: '+1 min', color: '#D99A58' },
    ],
    propagation: [
      { station: 'Kota Jn (KOTA)', delay: '+12 min', cls: 'bg-[#F7E4E3] text-[#6B211E]' },
      { station: 'Vadodara Jn (BRC)', delay: '+8 min', cls: 'bg-[#F9EEDB] text-[#6B4810]' },
      { station: 'Mumbai Central (MMCT)', delay: '+4 min', cls: 'bg-sand/65 text-charcoal' },
    ],
  },
];

const STATIONS = ['Kanpur Central (CNB)', 'Kota Jn (KOTA)', 'Prayagraj Jn (PRYJ)', 'Vadodara Jn (BRC)'];

export default function DelayDnaView() {
  const [trainId, setTrainId] = useState('12302');
  const [station, setStation] = useState('Kanpur Central (CNB)');
  const [date, setDate] = useState('2027-01-02');
  const [active, setActive] = useState<DnaDataset>(DNA_DATASETS[0]);

  const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    setActive(DNA_DATASETS.find((d) => d.id === trainId) || DNA_DATASETS[0]);
  };

  return (
    <div className="flex flex-col gap-5">
      <h1 className="font-display text-[38px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none px-1">
        The Anatomy of Delays
      </h1>

      {/* Selector Bar */}
      <form
        onSubmit={handleAnalyze}
        className="glass-champagne rounded-[22px] p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
      >
        <div className="md:col-span-3">
          <label
            htmlFor="dna-train"
            className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
          >
            Train
          </label>
          <div className="relative">
            <select
              id="dna-train"
              value={trainId}
              onChange={(e) => {
                setTrainId(e.target.value);
                const found = DNA_DATASETS.find((d) => d.id === e.target.value);
                if (found) setStation(found.defaultStation);
              }}
              className="w-full h-11 pl-4 pr-9 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal appearance-none focus:border-burgundy/60 focus:outline-none cursor-pointer"
            >
              {DNA_DATASETS.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-muted-brown absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="dna-station"
            className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
          >
            Station
          </label>
          <div className="relative">
            <select
              id="dna-station"
              value={station}
              onChange={(e) => setStation(e.target.value)}
              className="w-full h-11 pl-4 pr-9 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal appearance-none focus:border-burgundy/60 focus:outline-none cursor-pointer"
            >
              {STATIONS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-muted-brown absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>

        <div className="md:col-span-3">
          <label
            htmlFor="dna-date"
            className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
          >
            Date
          </label>
          <input
            id="dna-date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full h-11 px-4 rounded-full bg-ivory-pure/85 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal focus:border-burgundy/60 focus:outline-none cursor-pointer"
          />
        </div>

        <div className="md:col-span-3">
          <button
            type="submit"
            className="w-full h-11 px-5 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_10px_20px_-8px_rgba(58,16,20,0.4)] transition-all cursor-pointer"
          >
            Analyze Delay DNA
          </button>
        </div>
      </form>

      {/* Main Analysis Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-8 glass-champagne rounded-[22px] p-6 sm:p-7">
          <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal mb-6">
            Delay Contribution Analysis
          </h2>

          <div className="space-y-5">
            {active.factors.map((factor, idx) => (
              <div key={`${active.id}-${factor.name}`}>
                <div className="flex items-center justify-between gap-4 text-[14px] mb-1.5">
                  <span className="text-charcoal font-medium">{factor.name}</span>
                  <span className="text-burgundy font-medium tabular-nums shrink-0">
                    {factor.pct}% ({factor.mins})
                  </span>
                </div>
                <div className="h-2.5 rounded-full bg-sand/70 overflow-hidden">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: factor.pct / 100 }}
                    transition={{
                      duration: 0.75,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    style={{ backgroundColor: factor.color, transformOrigin: 'left center' }}
                    className="h-full w-full rounded-full"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-4 glass-champagne rounded-[22px] p-6 sm:p-7 flex flex-col">
          <h2 className="font-display text-[26px] uppercase tracking-[0.02em] text-burgundy font-normal leading-tight mb-5">
            Downstream
            <br />
            Propagation
          </h2>

          <div className="space-y-3 flex-1">
            {active.propagation.map((item) => (
              <div
                key={item.station}
                className={`rounded-[14px] px-4 py-3.5 flex items-center justify-between gap-3 ${item.cls}`}
              >
                <span className="text-[13.5px] font-medium">{item.station}</span>
                <span className="text-[13.5px] font-semibold tabular-nums shrink-0">
                  {item.delay}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
