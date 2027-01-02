/**
 * RAILYATRA × RAILCAST AI — Centralized Frontend API Client
 *
 * Connects to the FastAPI backend at /api/v1.
 * Preserves backend provenance metadata:
 *   mode, status, isDemo, dataOrigin, dataSource, observedAt, generatedAt, ageSeconds, reason.
 * Never fabricates live telemetry when the backend reports unavailable/error.
 */

const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) || 'http://localhost:8000/api/v1';
const REQUEST_TIMEOUT_MS = 8000;

export type DataStatus = 'available' | 'stale' | 'unavailable' | 'error';
export type DataMode = 'live' | 'demo' | 'unknown';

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

// ---------------------------------------------------------------------------
// Backend Response Interfaces (verified against backend/app/routes/*.py)
// ---------------------------------------------------------------------------

export interface HealthResponse {
  status: string;
  system: string;
  version: string;
  model_version: string;
  data_mode: string;
  data_status: string;
  is_demo: boolean;
  data_origin: string;
  data_source: string;
  observed_at: string | null;
  generated_at: string | null;
  age_seconds: number | null;
  stale_after_seconds?: number;
  reason: string | null;
  live_feed_configured: boolean;
  live_provider_name: string | null;
  database: string;
  model_loaded: boolean;
  digital_twin_active: boolean;
}

export interface BackendTrain {
  train_id: string;
  train_name: string;
  train_type: string;
  priority: number;
  max_speed: number;
  base_dwell_min: number;
  recovery_factor: number;
  route: string[];
  data_origin?: string;
}

export interface BackendStation {
  code: string;
  name: string;
  lat: number;
  lon: number;
  corridor: string | null;
  platforms: number;
  congestion_index: number;
}

export interface NetworkStateResponse {
  network_pressure_index?: number;
  pressure_status?: string;
  active_trains?: number;
  delayed_trains?: number;
  on_time_trains?: number;
  avg_delay_min?: number;
  total_sections?: number;
  congested_sections?: number;
  [key: string]: unknown;
}

export interface BottleneckItem {
  section_id?: string;
  from_station?: string;
  to_station?: string;
  avg_delay_min?: number;
  congestion_index?: number;
  pressure_score?: number;
  risk_level?: string;
  [key: string]: unknown;
}

export interface NetworkGraphNode {
  id: string;
  name?: string;
  lat?: number;
  lon?: number;
  corridor?: string;
  congestion_index?: number;
  [key: string]: unknown;
}

export interface NetworkGraphEdge {
  source: string;
  target: string;
  section_id?: string;
  distance_km?: number;
  congestion?: number;
  [key: string]: unknown;
}

export interface NetworkGraphResponse {
  nodes: NetworkGraphNode[];
  edges: NetworkGraphEdge[];
}

export interface PredictionTrajectoryPoint {
  sequence_idx: number;
  station_code: string;
  station_name: string;
  sched_arr: string;
  sched_dep: string;
  actual_or_forecast_arr: string;
  forecast_arr_delay_min: number;
  status: string;
}

export interface ExplainabilityFactor {
  feature: string;
  impact_min: number;
  type: string;
}

export interface TrainPredictionResponse {
  train_id: string;
  train_name: string;
  current_station: string;
  current_delay_min: number;
  sched_destination_eta: string;
  ai_predicted_destination_eta: string;
  ai_predicted_delay_min: number;
  lower_bound_80_eta: string;
  upper_bound_80_eta: string;
  lower_bound_95_eta: string;
  upper_bound_95_eta: string;
  confidence_score: number;
  interval_width_min: number;
  amplification_factor: number;
  model_version: string;
  trajectory: PredictionTrajectoryPoint[];
  explainability: ExplainabilityFactor[];
  delay_dna: Record<string, unknown>;
  cascade_prediction: Record<string, unknown>;
  novel_metrics: {
    delay_momentum: number;
    delay_momentum_status: string;
    eta_trust_score: number;
    model_disagreement_min: number;
    model_disagreement_level: string;
    operational_risk_radar: Record<string, number>;
  };
  ai_story_narrative: string;
}

export interface WhatIfRequestPayload {
  train_id: string;
  priority_boost: number;
  dwell_reduction_min: number;
  congestion_override?: number;
  weather_override?: string;
  clear_preceding_conflict: boolean;
}

export interface WhatIfResponse {
  train_id: string;
  is_simulation: boolean;
  label: string;
  base_predicted_delay_min: number;
  base_eta: string;
  simulated_predicted_delay_min: number;
  simulated_eta: string;
  potential_recovery_min: number;
  interventions_applied: Record<string, unknown>;
  counterfactual_narrative: string;
}

export interface DelayDistributionItem {
  category: string;
  count: number;
  percentage: number;
}

export interface AnalyticsResponse {
  total_operational_events: number;
  average_network_delay_min: number;
  max_recorded_delay_min: number;
  delay_distribution: DelayDistributionItem[];
  model_performance: {
    model_version?: string;
    MAE_min?: number;
    RMSE_min?: number;
    MedianError_min?: number;
    R2_Score?: number;
    Coverage80?: number;
    Coverage95?: number;
    InferenceLatencyMs?: number;
  } | null;
  baseline_comparison: Record<string, unknown> | null;
}

export interface BackendAlert {
  id: number;
  alert_type: string;
  risk_level: string;
  target_id: string;
  target_name: string | null;
  title: string;
  message: string;
  probability: number;
  confidence: number;
  timestamp: string | null;
  data_origin?: string;
}

export interface DataHealthResponse {
  quality_status?: string;
  quality_score?: number;
  total_rows_ingested?: number;
  metrics?: Record<string, number>;
  anomalies_detected?: Record<string, number>;
  last_evaluated?: string;
  [key: string]: unknown;
}

export interface ModelInfoResponse {
  model_version: string;
  architecture: string;
  features_count: number;
  feature_names: string[];
  created_at?: string | null;
}

export interface ModelMetricsResponse {
  model_version?: string;
  MAE?: number;
  RMSE?: number;
  MedianError?: number;
  R2_Score?: number;
  Coverage80?: number;
  Coverage95?: number;
  InferenceLatencyMs?: number;
  [key: string]: unknown;
}

export interface CalibrationPoint {
  nominal_confidence: number;
  observed_coverage: number;
  ideal: number;
}

// ---------------------------------------------------------------------------
// Internal Helpers
// ---------------------------------------------------------------------------

function extractMeta(raw: Record<string, unknown> | null | undefined): ApiMeta {
  const rawMode = (raw?.mode ?? raw?.data_mode ?? 'unknown') as string;
  const mode: DataMode = rawMode === 'live' || rawMode === 'demo' ? rawMode : 'unknown';
  const rawStatus = (raw?.data_status ?? raw?.status ?? 'unavailable') as string;
  const status: DataStatus =
    rawStatus === 'available' || rawStatus === 'stale' || rawStatus === 'unavailable'
      ? rawStatus
      : rawStatus === 'ONLINE'
        ? 'available'
        : 'unavailable';

  return {
    mode,
    status,
    isDemo: Boolean(raw?.is_demo ?? mode === 'demo'),
    dataOrigin: (raw?.data_origin as string) ?? (mode === 'demo' ? 'demo' : 'unknown'),
    dataSource: (raw?.data_source as string) ?? (mode === 'demo' ? 'synthetic simulator' : 'unknown'),
    observedAt: (raw?.observed_at as string | null) ?? null,
    generatedAt: (raw?.generated_at as string | null) ?? null,
    ageSeconds: typeof raw?.age_seconds === 'number' ? raw.age_seconds : null,
    staleAfterSeconds:
      typeof raw?.stale_after_seconds === 'number' ? raw.stale_after_seconds : undefined,
    reason: (raw?.reason as string | null) ?? null,
  };
}

function makeErrorResult<T>(reason: string): ApiResult<T> {
  return {
    meta: {
      mode: 'unknown',
      status: 'error',
      isDemo: false,
      dataOrigin: 'unknown',
      dataSource: 'backend unreachable',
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
): Promise<Record<string, unknown>> {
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
      return (await res.json()) as Record<string, unknown>;
    } catch (err) {
      window.clearTimeout(timer);
      lastErr = err;
      if (attempt < retries && (!options.method || options.method === 'GET')) {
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
    if (meta.status === 'unavailable') {
      return { meta, data: null };
    }
    return { meta, data: raw as unknown as T };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Backend request failed';
    return makeErrorResult<T>(`Backend API at ${API_BASE} is unreachable (${msg}).`);
  }
}

async function getListEnvelope<T>(path: string, retries = 1): Promise<ApiResult<T[]>> {
  try {
    const raw = await fetchJsonWithTimeout(`${API_BASE}${path}`, {}, retries);
    const meta = extractMeta(raw);
    const items = Array.isArray(raw?.items)
      ? (raw.items as T[])
      : Array.isArray(raw)
        ? (raw as unknown as T[])
        : [];
    if (meta.status === 'unavailable') {
      return { meta, data: [] };
    }
    return { meta, data: items };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Backend request failed';
    return makeErrorResult<T[]>(`Backend API at ${API_BASE} is unreachable (${msg}).`);
  }
}

// ---------------------------------------------------------------------------
// Public API Methods (exact /api/v1 contracts)
// ---------------------------------------------------------------------------

export function getApiBaseUrl(): string {
  return API_BASE;
}

export async function fetchHealth(): Promise<ApiResult<HealthResponse>> {
  return getEnvelope<HealthResponse>('/health', 1);
}

export async function fetchTrains(): Promise<ApiResult<BackendTrain[]>> {
  return getListEnvelope<BackendTrain>('/trains/');
}

export async function fetchStations(): Promise<ApiResult<BackendStation[]>> {
  return getListEnvelope<BackendStation>('/stations/');
}

export async function fetchNetworkState(): Promise<ApiResult<NetworkStateResponse>> {
  return getEnvelope<NetworkStateResponse>('/network/state');
}

export async function fetchBottlenecks(): Promise<ApiResult<BottleneckItem[]>> {
  return getListEnvelope<BottleneckItem>('/network/bottlenecks');
}

export async function fetchNetworkGraph(): Promise<ApiResult<NetworkGraphResponse>> {
  return getEnvelope<NetworkGraphResponse>('/network/graph');
}

export async function fetchTrainPrediction(
  trainId: string
): Promise<ApiResult<TrainPredictionResponse>> {
  return getEnvelope<TrainPredictionResponse>(`/predictions/${encodeURIComponent(trainId)}`);
}

export async function runWhatIfSimulation(
  payload: WhatIfRequestPayload
): Promise<ApiResult<WhatIfResponse>> {
  try {
    const raw = await fetchJsonWithTimeout(
      `${API_BASE}/what-if/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      0
    );
    const meta = extractMeta(raw);
    if (meta.status === 'unavailable') {
      return { meta, data: null };
    }
    return { meta, data: raw as unknown as WhatIfResponse };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'What-If request failed';
    return makeErrorResult<WhatIfResponse>(`What-If API unreachable (${msg}).`);
  }
}

export async function fetchAnalytics(): Promise<ApiResult<AnalyticsResponse>> {
  return getEnvelope<AnalyticsResponse>('/analytics/');
}

export async function fetchAlerts(): Promise<ApiResult<BackendAlert[]>> {
  return getListEnvelope<BackendAlert>('/alerts/');
}

export async function fetchDataHealth(): Promise<ApiResult<DataHealthResponse>> {
  return getEnvelope<DataHealthResponse>('/data/health');
}

export async function fetchModelInfo(): Promise<ApiResult<ModelInfoResponse>> {
  return getEnvelope<ModelInfoResponse>('/model/info');
}

export async function fetchModelMetrics(): Promise<ApiResult<ModelMetricsResponse>> {
  return getEnvelope<ModelMetricsResponse>('/model/metrics');
}

export async function fetchFeatureImportance(): Promise<ApiResult<Record<string, number>>> {
  try {
    const raw = await fetchJsonWithTimeout(`${API_BASE}/model/feature-importance`, {}, 1);
    const meta = extractMeta(raw);
    if (meta.status === 'unavailable') {
      return { meta, data: null };
    }
    const importances = (raw?.importances ?? {}) as Record<string, number>;
    return { meta, data: importances };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Feature importance request failed';
    return makeErrorResult<Record<string, number>>(`Backend API unreachable (${msg}).`);
  }
}

export async function fetchCalibrationCurve(): Promise<ApiResult<CalibrationPoint[]>> {
  return getListEnvelope<CalibrationPoint>('/model/calibration');
}
