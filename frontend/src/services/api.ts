/**
 * RAILCAST AI - Frontend API Service Client
 *
 * Connects to the FastAPI backend at /api/v1.
 * Never substitutes hardcoded demo data when the backend or live feed is unavailable.
 * Preserves backend provenance metadata (mode, status, is_demo, data_source, observed_at, age_seconds).
 */

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/v1";
const REQUEST_TIMEOUT_MS = 8000;

export type DataStatus = "available" | "stale" | "unavailable" | "error";
export type DataMode = "live" | "demo" | "unknown";

export interface ApiMeta {
  mode: DataMode;
  status: DataStatus;
  isDemo: boolean;
  dataOrigin: string;
  dataSource: string;
  observedAt: string | null;
  generatedAt: string | null;
  ageSeconds: number | null;
  staleAfterSeconds?: number;
  reason: string | null;
}

export interface ApiResult<T> {
  meta: ApiMeta;
  data: T | null;
}

function extractMeta(raw: any): ApiMeta {
  const rawMode = raw?.mode ?? raw?.data_mode ?? "unknown";
  const mode: DataMode = rawMode === "live" || rawMode === "demo" ? rawMode : "unknown";
  const rawStatus = raw?.data_status ?? raw?.status ?? "unavailable";
  const status: DataStatus =
    rawStatus === "available" || rawStatus === "stale" || rawStatus === "unavailable"
      ? rawStatus
      : rawStatus === "ONLINE"
      ? "available"
      : "unavailable";

  return {
    mode,
    status,
    isDemo: Boolean(raw?.is_demo ?? mode === "demo"),
    dataOrigin: raw?.data_origin ?? (mode === "demo" ? "demo" : "unknown"),
    dataSource: raw?.data_source ?? (mode === "demo" ? "synthetic simulator" : "unknown"),
    observedAt: raw?.observed_at ?? null,
    generatedAt: raw?.generated_at ?? null,
    ageSeconds: typeof raw?.age_seconds === "number" ? raw.age_seconds : null,
    staleAfterSeconds: typeof raw?.stale_after_seconds === "number" ? raw.stale_after_seconds : undefined,
    reason: raw?.reason ?? null,
  };
}

function makeErrorResult<T>(reason: string): ApiResult<T> {
  return {
    meta: {
      mode: "unknown",
      status: "error",
      isDemo: false,
      dataOrigin: "unknown",
      dataSource: "backend unreachable",
      observedAt: null,
      generatedAt: null,
      ageSeconds: null,
      reason,
    },
    data: null,
  };
}

async function fetchJsonWithTimeout(
  url: string,
  options: RequestInit = {},
  retries = 1
): Promise<any> {
  let lastErr: unknown = null;
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      window.clearTimeout(timer);
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} ${res.statusText}`);
      }
      return await res.json();
    } catch (err) {
      window.clearTimeout(timer);
      lastErr = err;
      if (attempt < retries && (!options.method || options.method === "GET")) {
        await new Promise((r) => setTimeout(r, 300));
        continue;
      }
    }
  }
  throw lastErr;
}

async function getEnvelope<T>(path: string, retries = 1): Promise<ApiResult<T>> {
  try {
    const raw = await fetchJsonWithTimeout(`${API_BASE}${path}`, {}, retries);
    const meta = extractMeta(raw);
    if (meta.status === "unavailable") {
      return { meta, data: null };
    }
    return { meta, data: raw as T };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Backend request failed";
    return makeErrorResult<T>(`Backend API at ${API_BASE} is unreachable (${msg}).`);
  }
}

async function getListEnvelope<T>(path: string, retries = 1): Promise<ApiResult<T[]>> {
  try {
    const raw = await fetchJsonWithTimeout(`${API_BASE}${path}`, {}, retries);
    const meta = extractMeta(raw);
    const items = Array.isArray(raw?.items) ? (raw.items as T[]) : Array.isArray(raw) ? (raw as T[]) : [];
    if (meta.status === "unavailable") {
      return { meta, data: [] };
    }
    return { meta, data: items };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Backend request failed";
    return makeErrorResult<T[]>(`Backend API at ${API_BASE} is unreachable (${msg}).`);
  }
}

// ---------------------------------------------------------------------------
// Endpoints
// ---------------------------------------------------------------------------

export async function fetchHealth(): Promise<ApiResult<any>> {
  return getEnvelope<any>("/health", 1);
}

export async function fetchTrains(): Promise<ApiResult<any[]>> {
  return getListEnvelope<any>("/trains/");
}

export async function fetchStations(): Promise<ApiResult<any[]>> {
  return getListEnvelope<any>("/stations/");
}

export async function fetchNetworkState(): Promise<ApiResult<any>> {
  return getEnvelope<any>("/network/state");
}

export async function fetchBottlenecks(): Promise<ApiResult<any[]>> {
  return getListEnvelope<any>("/network/bottlenecks");
}

export async function fetchTrainPrediction(trainId: string): Promise<ApiResult<any>> {
  return getEnvelope<any>(`/predictions/${encodeURIComponent(trainId)}`);
}

export async function runWhatIfSimulation(payload: {
  train_id: string;
  priority_boost: number;
  dwell_reduction_min: number;
  congestion_override?: number;
  weather_override?: string;
  clear_preceding_conflict: boolean;
}): Promise<ApiResult<any>> {
  try {
    const raw = await fetchJsonWithTimeout(
      `${API_BASE}/what-if/`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      },
      0
    );
    const meta = extractMeta(raw);
    if (meta.status === "unavailable") {
      return { meta, data: null };
    }
    return { meta, data: raw };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "What-If request failed";
    return makeErrorResult<any>(`What-If API unreachable (${msg}).`);
  }
}

export async function fetchAnalytics(): Promise<ApiResult<any>> {
  return getEnvelope<any>("/analytics/");
}

export async function fetchAlerts(): Promise<ApiResult<any[]>> {
  return getListEnvelope<any>("/alerts/");
}

export async function fetchDataHealth(): Promise<ApiResult<any>> {
  return getEnvelope<any>("/data/health");
}

export async function fetchModelInfo(): Promise<ApiResult<any>> {
  return getEnvelope<any>("/model/info");
}

export async function fetchModelMetrics(): Promise<ApiResult<any>> {
  return getEnvelope<any>("/model/metrics");
}

export async function fetchFeatureImportance(): Promise<ApiResult<Record<string, number>>> {
  try {
    const raw = await fetchJsonWithTimeout(`${API_BASE}/model/feature-importance`, {}, 1);
    const meta = extractMeta(raw);
    if (meta.status === "unavailable") {
      return { meta, data: null };
    }
    const importances = raw?.importances ?? {};
    return { meta, data: importances };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Feature importance request failed";
    return makeErrorResult<Record<string, number>>(`Backend API unreachable (${msg}).`);
  }
}

export async function fetchCalibrationCurve(): Promise<ApiResult<any[]>> {
  return getListEnvelope<any>("/model/calibration");
}

export async function fetchDemoScenario(): Promise<ApiResult<any>> {
  return getEnvelope<any>("/demo/scenario");
}
