import { useState } from 'react';
import { motion } from 'framer-motion';
import { Network, Activity, TrainFront, Clock } from 'lucide-react';
import { TWIN_NODES, TWIN_EDGES, type TwinNode } from '../data/railwayData';

const NODE_MAP = Object.fromEntries(TWIN_NODES.map((n) => [n.id, n]));

export default function DigitalTwinShowcase() {
  const [selected, setSelected] = useState<TwinNode>(NODE_MAP['NDLS']);

  return (
    <section
      id="digital-twin"
      className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
    >
      <div className="flex flex-wrap items-end justify-between gap-6 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        >
          <div className="inline-flex items-center gap-2 text-[11.5px] uppercase tracking-[0.22em] text-gold font-medium mb-2">
            <Network className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Connected Topology</span>
          </div>
          <h2 className="font-display text-[36px] sm:text-[46px] uppercase tracking-[0.02em] text-burgundy font-normal leading-[1.06]">
            Railway Digital Twin
          </h2>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="text-[14.5px] text-muted-brown max-w-md leading-relaxed"
        >
          Explore an interactive warm-toned model of major Indian trunk junctions. Select any hub
          to inspect corridor load and average dwell status.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
        {/* Stylized Warm India Rail Network Map */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-8 glass-champagne rounded-[26px] p-4 sm:p-6 relative overflow-hidden"
        >
          <div className="absolute top-5 left-5 flex items-center gap-4 text-[11px] uppercase tracking-[0.14em] text-muted-brown z-10">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-burgundy" /> Major Hub
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber" /> Active Corridor
            </span>
          </div>

          <svg
            viewBox="0 0 600 540"
            className="w-full h-auto max-h-[460px] mx-auto select-none"
            role="img"
            aria-label="Interactive stylized map of Indian railway corridors and major junction hubs"
          >
            {/* Soft stylized subcontinent silhouette */}
            <path
              d="M200,45 L265,40 L315,75 L310,120 L365,145 L445,165 L525,180 L550,220 L495,250 L465,305 L385,355 L345,425 L295,495 L255,510 L215,445 L170,385 L125,310 L105,245 L135,195 L180,145 L185,95 Z"
              fill="#EFE3D2"
              fillOpacity="0.62"
              stroke="#D9C7B2"
              strokeWidth="1.5"
            />

            {/* Animated route edges */}
            {TWIN_EDGES.map((edge, idx) => {
              const a = NODE_MAP[edge.from];
              const b = NODE_MAP[edge.to];
              if (!a || !b) return null;
              const isHighlighted = selected.id === edge.from || selected.id === edge.to;
              return (
                <motion.line
                  key={`${edge.from}-${edge.to}`}
                  x1={a.x}
                  y1={a.y}
                  x2={b.x}
                  y2={b.y}
                  stroke={
                    isHighlighted
                      ? '#3A1014'
                      : edge.density === 'high'
                        ? '#B76C45'
                        : '#C58C49'
                  }
                  strokeOpacity={isHighlighted ? 0.92 : 0.55}
                  strokeWidth={isHighlighted ? 2.8 : 1.7}
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  whileInView={{ pathLength: 1, opacity: 1 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{
                    duration: 1.0,
                    delay: 0.1 + idx * 0.04,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              );
            })}

            {/* Junction Nodes */}
            {TWIN_NODES.map((node) => {
              const isSelected = selected.id === node.id;
              return (
                <g
                  key={node.id}
                  className="cursor-pointer focus:outline-none"
                  onClick={() => setSelected(node)}
                  role="button"
                  tabIndex={0}
                  aria-label={`${node.city} (${node.code}) junction`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(node);
                    }
                  }}
                >
                  {(isSelected || node.isMajor) && (
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 10 : 7}
                      fill={isSelected ? '#D99A58' : '#3A1014'}
                      fillOpacity={0.28}
                      className="animate-pulse-ring"
                    />
                  )}
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={isSelected ? 8 : node.isMajor ? 6 : 4.5}
                    fill={isSelected ? '#3A1014' : node.isMajor ? '#521C20' : '#FAF5ED'}
                    stroke={isSelected ? '#D99A58' : '#3A1014'}
                    strokeWidth={isSelected ? 2.5 : 1.6}
                  />
                  <text
                    x={node.x}
                    y={node.y - (node.isMajor ? 12 : 10)}
                    textAnchor="middle"
                    fill={isSelected ? '#3A1014' : '#5C4A45'}
                    fontSize={isSelected ? '11.5' : '9.5'}
                    fontWeight={isSelected ? '600' : '500'}
                    fontFamily="Inter, sans-serif"
                    letterSpacing="0.06em"
                  >
                    {node.code}
                  </text>
                </g>
              );
            })}
          </svg>
        </motion.div>

        {/* Selected Junction Inspector Panel */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.75, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-4 glass-champagne-strong rounded-[26px] p-6 sm:p-7 flex flex-col justify-between gap-6"
        >
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-[0.2em] text-gold font-medium">
                Hub Inspector
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium ${
                  selected.congestion === 'Low'
                    ? 'bg-sage-bg text-sage-text'
                    : selected.congestion === 'Moderate'
                      ? 'bg-[#F9EEDB] text-[#6B4810]'
                      : 'bg-[#F7E4E3] text-[#6B211E]'
                }`}
              >
                {selected.congestion} Load
              </span>
            </div>

            <h3 className="font-display text-[32px] uppercase tracking-[0.03em] text-burgundy leading-tight mt-3">
              {selected.city}
            </h3>
            <p className="text-[13.5px] text-muted-brown mt-0.5">
              {selected.code} · {selected.zone}
            </p>

            <div className="mt-6 space-y-4 pt-5 border-t border-outline-warm/45">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[13.5px] text-muted-brown">
                  <TrainFront className="w-4 h-4 text-burgundy" aria-hidden="true" />
                  Active Services
                </span>
                <span className="font-display text-[22px] text-charcoal tabular-nums">
                  {selected.activeTrains}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[13.5px] text-muted-brown">
                  <Clock className="w-4 h-4 text-gold" aria-hidden="true" />
                  Average Variance
                </span>
                <span className="font-display text-[22px] text-charcoal tabular-nums">
                  {selected.avgDelay}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-[13.5px] text-muted-brown">
                  <Activity className="w-4 h-4 text-sage" aria-hidden="true" />
                  Corridor Flow
                </span>
                <span className="text-[13.5px] font-medium text-sage-text">Synchronized</span>
              </div>
            </div>
          </div>

          <div>
            <span className="block text-[10.5px] uppercase tracking-[0.16em] text-muted-brown mb-2.5">
              Quick Select Hub
            </span>
            <div className="flex flex-wrap gap-1.5">
              {TWIN_NODES.filter((n) => n.isMajor).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => setSelected(n)}
                  className={`px-3 py-1 rounded-full text-[11.5px] font-medium transition-colors cursor-pointer ${
                    selected.id === n.id
                      ? 'bg-burgundy text-cream'
                      : 'bg-cream border border-outline-warm/60 text-charcoal hover:border-burgundy/40'
                  }`}
                >
                  {n.code}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
