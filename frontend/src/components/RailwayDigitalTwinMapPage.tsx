import { useState } from 'react';
import { motion } from 'framer-motion';

interface StationNode {
  code: string;
  name: string;
  x: number;
  y: number;
  status: 'normal' | 'warning' | 'bottleneck';
  pressure: string;
  corridors: string;
  description: string;
}

const MAP_STATIONS: StationNode[] = [
  {
    code: 'NDLS',
    name: 'New Delhi',
    x: 245,
    y: 120,
    status: 'normal',
    pressure: 'Normal (42%)',
    corridors: 'Mumbai, Howrah, Chennai, Varanasi',
    description: 'Primary northern trunk hub with balanced platform allocation.',
  },
  {
    code: 'CNB',
    name: 'Kanpur Central',
    x: 335,
    y: 175,
    status: 'bottleneck',
    pressure: 'High (86%)',
    corridors: 'New Delhi, Howrah, Lucknow',
    description: 'Freight crossing and high passenger density causing minor queuing.',
  },
  {
    code: 'BPL',
    name: 'Bhopal Jn',
    x: 262,
    y: 255,
    status: 'warning',
    pressure: 'Moderate (64%)',
    corridors: 'New Delhi, Mumbai, Chennai',
    description: 'Steady central corridor throughput with peak-hour dwell variance.',
  },
  {
    code: 'HWH',
    name: 'Howrah Jn',
    x: 425,
    y: 230,
    status: 'normal',
    pressure: 'Normal (48%)',
    corridors: 'New Delhi, Chennai, Patna',
    description: 'Eastern terminal operating smoothly across mainlines.',
  },
  {
    code: 'MMCT',
    name: 'Mumbai Central',
    x: 152,
    y: 318,
    status: 'normal',
    pressure: 'Normal (51%)',
    corridors: 'New Delhi, Ahmedabad, Pune',
    description: 'Western terminal operating on schedule with clear approach signals.',
  },
  {
    code: 'MAS',
    name: 'Chennai Central',
    x: 288,
    y: 425,
    status: 'normal',
    pressure: 'Normal (39%)',
    corridors: 'Bengaluru, New Delhi, Howrah',
    description: 'Southern gateway reporting optimal corridor fluidity.',
  },
];

const MAP_EDGES = [
  { from: 'NDLS', to: 'MMCT', type: 'trunk' as const },
  { from: 'NDLS', to: 'CNB', type: 'trunk' as const },
  { from: 'CNB', to: 'HWH', type: 'trunk' as const },
  { from: 'NDLS', to: 'BPL', type: 'express' as const },
  { from: 'BPL', to: 'MAS', type: 'express' as const },
  { from: 'MMCT', to: 'MAS', type: 'express' as const, dashed: true },
  { from: 'HWH', to: 'MAS', type: 'trunk' as const, dashed: true },
];

const NODE_BY_CODE = Object.fromEntries(MAP_STATIONS.map((s) => [s.code, s]));

interface RailwayDigitalTwinMapPageProps {
  onInspectEtaImpact: () => void;
}

export default function RailwayDigitalTwinMapPage({
  onInspectEtaImpact,
}: RailwayDigitalTwinMapPageProps) {
  const [selected, setSelected] = useState<StationNode>(NODE_BY_CODE['NDLS']);
  const [zoom, setZoom] = useState(1);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showStations, setShowStations] = useState(true);
  const [showBottlenecks, setShowBottlenecks] = useState(true);

  return (
    <div className="min-h-screen pt-24 sm:pt-28 pb-20">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <motion.h1
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="font-display text-[38px] sm:text-[48px] uppercase tracking-[0.02em] text-burgundy font-normal leading-none"
            >
              India, Connected By Rail
            </motion.h1>
            <p className="text-[14.5px] text-muted-brown mt-2">
              Interactive Indian Railways network topology, corridor pressure, and station bottlenecks.
            </p>
          </div>
          <span className="inline-flex items-center px-4 py-1.5 rounded-full bg-sand/80 border border-outline-warm/60 text-[11.5px] tracking-[0.1em] uppercase font-medium text-charcoal">
            DEMO DATA • NETWORK HEALTH 95%
          </span>
        </div>

        {/* Main 2-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-7 items-stretch">
          {/* Interactive Map Canvas */}
          <div className="lg:col-span-8 glass-champagne rounded-[26px] p-4 sm:p-6 flex flex-col justify-between min-h-[540px]">
            {/* Top Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 z-10">
              <div className="inline-flex items-center gap-1 bg-ivory-pure/85 border border-outline-warm/60 rounded-full px-2 py-1 shadow-xs">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(1.4, Number((z + 0.15).toFixed(2))))}
                  aria-label="Zoom in"
                  className="w-8 h-8 rounded-full text-charcoal hover:bg-sand/60 font-medium cursor-pointer"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.15).toFixed(2))))}
                  aria-label="Zoom out"
                  className="w-8 h-8 rounded-full text-charcoal hover:bg-sand/60 font-medium cursor-pointer"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(1)}
                  className="px-3 h-8 rounded-full text-[11.5px] uppercase tracking-[0.1em] font-medium text-charcoal hover:bg-sand/60 cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <div className="inline-flex flex-wrap items-center gap-1.5 bg-ivory-pure/85 border border-outline-warm/60 rounded-full p-1">
                <button
                  type="button"
                  onClick={() => setShowRoutes((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.1em] font-medium transition-colors cursor-pointer ${
                    showRoutes ? 'bg-sand/85 text-burgundy' : 'text-muted-brown hover:text-charcoal'
                  }`}
                >
                  Routes
                </button>
                <button
                  type="button"
                  onClick={() => setShowStations((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.1em] font-medium transition-colors cursor-pointer ${
                    showStations ? 'bg-sand/85 text-burgundy' : 'text-muted-brown hover:text-charcoal'
                  }`}
                >
                  Stations
                </button>
                <button
                  type="button"
                  onClick={() => setShowBottlenecks((v) => !v)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] uppercase tracking-[0.1em] font-medium transition-colors cursor-pointer ${
                    showBottlenecks ? 'bg-sand/85 text-burgundy' : 'text-muted-brown hover:text-charcoal'
                  }`}
                >
                  Bottlenecks
                </button>
              </div>
            </div>

            {/* SVG Network */}
            <div className="flex-1 flex items-center justify-center overflow-hidden my-2">
              <svg
                viewBox="0 0 560 520"
                className="w-full h-auto max-h-[420px] transition-transform duration-300 ease-out select-none"
                style={{ transform: `scale(${zoom})` }}
                role="img"
                aria-label="Interactive Indian Railways Digital Twin Network Map"
              >
                <path
                  d="M225,58 L305,90 L445,220 L385,325 L288,488 L175,375 L92,260 L165,155 Z"
                  fill="#EFE3D2"
                  fillOpacity="0.82"
                />

                {showRoutes &&
                  MAP_EDGES.map((edge, idx) => {
                    const a = NODE_BY_CODE[edge.from];
                    const b = NODE_BY_CODE[edge.to];
                    return (
                      <motion.line
                        key={`${edge.from}-${edge.to}`}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke={edge.type === 'trunk' ? '#3A1014' : '#C58C49'}
                        strokeWidth={edge.type === 'trunk' ? 2.8 : 2.2}
                        strokeDasharray={edge.dashed ? '6 5' : undefined}
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.85, delay: idx * 0.06 }}
                      />
                    );
                  })}

                {showStations &&
                  MAP_STATIONS.map((node) => {
                    const isSel = selected.code === node.code;
                    const color =
                      node.status === 'bottleneck'
                        ? '#B94D48'
                        : node.status === 'warning'
                          ? '#D49A43'
                          : isSel
                            ? '#3A1014'
                            : '#56846A';
                    return (
                      <g
                        key={node.code}
                        onClick={() => setSelected(node)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`${node.name} (${node.code})`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelected(node);
                          }
                        }}
                      >
                        {showBottlenecks && (node.status === 'bottleneck' || node.status === 'warning' || isSel) && (
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={node.status === 'bottleneck' ? 14 : 11}
                            fill={color}
                            fillOpacity="0.24"
                            className="animate-pulse-ring"
                          />
                        )}
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={isSel ? 8 : 6.5}
                          fill={color}
                          stroke="#FAF5ED"
                          strokeWidth="2.5"
                        />
                        <text
                          x={node.x + 12}
                          y={node.y + 4}
                          fill="#251A18"
                          fontSize="11.5"
                          fontWeight={isSel ? '600' : '500'}
                          fontFamily="Inter, sans-serif"
                        >
                          {node.code}
                        </text>
                      </g>
                    );
                  })}
              </svg>
            </div>

            {/* Legend Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ivory-pure/80 border border-outline-warm/50 text-[11.5px] text-charcoal">
                <span className="w-2 h-2 rounded-full bg-burgundy" /> Trunk Route
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-ivory-pure/80 border border-outline-warm/50 text-[11.5px] text-charcoal">
                <span className="w-2 h-2 rounded-full bg-gold" /> Express Link
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-bg text-[11.5px] text-sage-text">
                <span className="w-2 h-2 rounded-full bg-sage" /> Normal
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F9EEDB] text-[11.5px] text-[#6B4810]">
                <span className="w-2 h-2 rounded-full bg-[#D49A43]" /> Warning
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F7E4E3] text-[11.5px] text-[#6B211E]">
                <span className="w-2 h-2 rounded-full bg-[#B94D48]" /> Bottleneck
              </span>
            </div>
          </div>

          {/* Right Selected Station Inspector */}
          <aside className="lg:col-span-4 glass-champagne rounded-[26px] p-6 sm:p-7 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] uppercase tracking-[0.16em] text-muted-brown font-medium">
                  Selected Station
                </span>
                <span className="px-3 py-1 rounded-full bg-sand/75 border border-outline-warm/60 text-[11.5px] font-medium text-charcoal">
                  {selected.code}
                </span>
              </div>

              <h2 className="font-display text-[36px] uppercase tracking-[0.02em] text-burgundy font-normal leading-tight mt-4">
                {selected.name}
              </h2>
              <p className="text-[13.5px] text-muted-brown leading-relaxed mt-1.5">
                {selected.description}
              </p>

              <div className="mt-6 rounded-[18px] bg-sand/45 border border-outline-warm/50 p-5 space-y-4">
                <div>
                  <span className="block text-[10.5px] uppercase tracking-[0.16em] text-muted-brown font-medium">
                    Network Pressure
                  </span>
                  <div className="text-[15px] font-medium text-charcoal mt-1">
                    {selected.pressure}
                  </div>
                </div>

                <div className="pt-3 border-t border-outline-warm/45">
                  <span className="block text-[10.5px] uppercase tracking-[0.16em] text-muted-brown font-medium">
                    Connected Corridors
                  </span>
                  <div className="text-[14.5px] text-charcoal mt-1 leading-snug">
                    {selected.corridors}
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onInspectEtaImpact}
              className="w-full h-11 rounded-full bg-burgundy text-cream font-display text-[12.5px] tracking-[0.12em] uppercase hover:bg-wine active:scale-[0.98] shadow-[0_10px_22px_-8px_rgba(58,16,20,0.4)] transition-all cursor-pointer"
            >
              Inspect Corridor ETA Impact
            </button>
          </aside>
        </div>
      </div>
    </div>
  );
}
