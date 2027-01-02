import { useState } from 'react';
import { motion } from 'framer-motion';
import { Train, Lock, Eye, EyeOff, ArrowLeft, ShieldCheck, Loader2, AlertCircle } from 'lucide-react';

interface OfficialLoginPageProps {
  onSuccess: (official: { id: string; zone: string }) => void;
  onBackToPublic: () => void;
}

const DEMO_ID = 'RAIL-OPS-204';
const DEMO_PASS = 'railcast2027';

const ZONES = [
  'Northern Railway (NR)',
  'Western Railway (WR)',
  'Central Railway (CR)',
  'Eastern Railway (ER)',
  'Southern Railway (SR)',
];

export default function OfficialLoginPage({ onSuccess, onBackToPublic }: OfficialLoginPageProps) {
  const [officialId, setOfficialId] = useState('');
  const [passcode, setPasscode] = useState('');
  const [zone, setZone] = useState(ZONES[0]);
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fillDemo = () => {
    setOfficialId(DEMO_ID);
    setPasscode(DEMO_PASS);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const idTrim = officialId.trim();
    if (!idTrim || !passcode.trim()) {
      setError('Please enter both your Official ID and security passcode.');
      return;
    }

    setError('');
    setLoading(true);

    setTimeout(() => {
      const validDemo =
        (idTrim.toUpperCase() === DEMO_ID || idTrim.includes('@')) &&
        passcode === DEMO_PASS;

      if (!validDemo) {
        setLoading(false);
        setError('Invalid credentials. Use demo ID RAIL-OPS-204 and passcode railcast2027.');
        return;
      }

      setLoading(false);
      onSuccess({ id: idTrim.toUpperCase(), zone });
    }, 650);
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 sm:p-6 overflow-hidden bg-ivory">
      {/* Subtle atmospheric railway backdrop */}
      <img
        src="/images/image_3.png"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-20 hero-photo-grade pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-cream/92 via-ivory/88 to-sand/85 pointer-events-none"
      />

      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 w-full max-w-[480px] glass-champagne-strong rounded-[28px] p-7 sm:p-9 shadow-[0_32px_72px_-20px_rgba(37,26,24,0.22)]"
      >
        {/* Top back link */}
        <button
          type="button"
          onClick={onBackToPublic}
          className="inline-flex items-center gap-1.5 text-[11.5px] uppercase tracking-[0.14em] font-medium text-muted-brown hover:text-burgundy transition-colors cursor-pointer mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[2]" aria-hidden="true" />
          <span>Back to Public Portal</span>
        </button>

        {/* Brand */}
        <div className="flex items-center gap-3.5 mb-5">
          <span className="w-11 h-11 rounded-full bg-burgundy text-cream flex items-center justify-center shadow-[0_8px_20px_-6px_rgba(58,16,20,0.45)] shrink-0">
            <Train className="w-5 h-5 stroke-[1.75]" aria-hidden="true" />
          </span>
          <div className="leading-none">
            <div className="font-display text-[22px] tracking-[0.12em] uppercase text-burgundy">
              RAILYATRA
            </div>
            <div className="text-[10px] tracking-[0.22em] uppercase text-gold font-medium mt-1">
              Official Operations Access
            </div>
          </div>
        </div>

        <h1 className="font-display text-[34px] uppercase tracking-[0.02em] text-burgundy font-normal leading-tight">
          Railway Official Sign In
        </h1>
        <p className="text-[13.5px] text-muted-brown mt-1.5 leading-relaxed">
          Authenticate to access live corridor operations, Delay DNA diagnostics, and RailCast AI
          telemetry controls.
        </p>

        {/* Demo Access Box */}
        <div className="mt-5 rounded-[16px] bg-sand/55 border border-outline-warm/60 px-4 py-3 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[12px] text-charcoal leading-snug">
            <span className="inline-flex items-center gap-1 font-medium text-burgundy">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              Demo Access:
            </span>{' '}
            <code className="font-mono text-[11.5px] bg-ivory-pure/80 px-1.5 py-0.5 rounded">
              {DEMO_ID}
            </code>{' '}
            /{' '}
            <code className="font-mono text-[11.5px] bg-ivory-pure/80 px-1.5 py-0.5 rounded">
              {DEMO_PASS}
            </code>
          </div>
          <button
            type="button"
            onClick={fillDemo}
            className="text-[11px] uppercase tracking-[0.1em] font-medium text-burgundy hover:underline cursor-pointer"
          >
            Auto-fill
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="official-id"
              className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
            >
              Official ID / Railway Email
            </label>
            <input
              id="official-id"
              type="text"
              autoComplete="username"
              value={officialId}
              onChange={(e) => {
                setOfficialId(e.target.value);
                setError('');
              }}
              placeholder="e.g. RAIL-OPS-204"
              className="w-full h-11 px-4 rounded-full bg-ivory-pure/90 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal placeholder:text-outline-soft/70 focus:border-burgundy/60 focus:outline-none focus:ring-2 focus:ring-burgundy/15"
            />
          </div>

          <div>
            <label
              htmlFor="official-passcode"
              className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
            >
              Security Passcode
            </label>
            <div className="relative">
              <input
                id="official-passcode"
                type={showPass ? 'text' : 'password'}
                autoComplete="current-password"
                value={passcode}
                onChange={(e) => {
                  setPasscode(e.target.value);
                  setError('');
                }}
                placeholder="Enter passcode"
                className="w-full h-11 pl-4 pr-11 rounded-full bg-ivory-pure/90 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal placeholder:text-outline-soft/70 focus:border-burgundy/60 focus:outline-none focus:ring-2 focus:ring-burgundy/15"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label={showPass ? 'Hide passcode' : 'Show passcode'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-brown hover:text-burgundy cursor-pointer p-1"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="official-zone"
              className="block text-[11px] uppercase tracking-[0.14em] text-muted-brown font-medium mb-1.5"
            >
              Assigned Railway Zone
            </label>
            <select
              id="official-zone"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="w-full h-11 px-4 rounded-full bg-ivory-pure/90 border border-outline-warm/70 text-[13.5px] font-medium text-charcoal focus:border-burgundy/60 focus:outline-none cursor-pointer"
            >
              {ZONES.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p role="alert" className="inline-flex items-start gap-1.5 text-[12.5px] text-[#8E2A26]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-12 mt-2 rounded-full bg-burgundy text-cream font-display text-[13.5px] tracking-[0.14em] uppercase inline-flex items-center justify-center gap-2 hover:bg-wine active:scale-[0.98] shadow-[0_12px_26px_-8px_rgba(58,16,20,0.45)] transition-all disabled:opacity-75 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Verifying Credentials</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 stroke-[1.8]" aria-hidden="true" />
                <span>Authenticate &amp; Enter Portal</span>
              </>
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
