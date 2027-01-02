import { AlertTriangle, CheckCircle2, Info, WifiOff } from 'lucide-react';
import type { ApiMeta } from '../services/api';

interface DataStatusBannerProps {
  meta: ApiMeta | null;
  compact?: boolean;
}

export default function DataStatusBanner({ meta, compact = false }: DataStatusBannerProps) {
  if (!meta) return null;

  const isError = meta.status === 'error';
  const isStale = meta.status === 'stale';
  const isDemo = meta.isDemo || meta.mode === 'demo';

  if (meta.status === 'available' && !isDemo) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-bg text-sage-text text-[11px] uppercase tracking-[0.12em] font-medium">
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
        Live Feed{meta.ageSeconds != null ? ` • ${Math.round(meta.ageSeconds)}s ago` : ''}
      </span>
    );
  }

  if (isDemo && meta.status === 'available') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand/80 border border-outline-warm/60 text-charcoal text-[11px] uppercase tracking-[0.12em] font-medium">
        <Info className="w-3.5 h-3.5 text-gold" aria-hidden="true" />
        Demo Mode • Synthetic Data
      </span>
    );
  }

  if (compact) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] uppercase tracking-[0.12em] font-medium ${
          isError
            ? 'bg-[#F7E4E3] text-[#6B211E]'
            : isStale
              ? 'bg-[#F9EEDB] text-[#6B4810]'
              : 'bg-sand/80 text-charcoal'
        }`}
      >
        {isError ? (
          <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
        ) : (
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
        )}
        {isError ? 'Backend Offline' : isStale ? 'Stale Data' : 'Live Feed Unavailable'}
      </span>
    );
  }

  return (
    <div
      role="status"
      className={`rounded-[16px] px-4 py-3 border flex items-start gap-3 text-[13px] ${
        isError
          ? 'bg-[#F7E4E3]/85 border-[#B94D48]/30 text-[#6B211E]'
          : isStale
            ? 'bg-[#F9EEDB]/90 border-[#D49A43]/35 text-[#6B4810]'
            : 'bg-sand/65 border-outline-warm/70 text-charcoal'
      }`}
    >
      {isError ? (
        <WifiOff className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      ) : (
        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
      )}
      <div className="min-w-0">
        <strong className="font-medium">
          {isError
            ? 'Backend API Unreachable'
            : isStale
              ? 'Live Observation Data Is Stale'
              : 'Live Data Unavailable (Fail-Closed)'}
        </strong>
        {meta.reason && <p className="text-[12.5px] opacity-90 mt-0.5 leading-snug">{meta.reason}</p>}
      </div>
    </div>
  );
}
