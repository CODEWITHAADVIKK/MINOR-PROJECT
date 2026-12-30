# RAILYATRA — Dynamic Railway ETA Forecasting & Causal Operations Intelligence Platform

> **MINOR PROJECT**  
> *"Predict the arrival. Anticipate the network."*

RAILCAST AI (**RAILYATRA**) is a railway ETA forecasting and causal operations intelligence platform combining machine learning ETA intervals, explainable delay attribution, counterfactual intervention simulation, and spatio-temporal network graph analysis.

---

## Key Capabilities

- **Multi-Horizon ETA Trajectory Forecast:** Gradient Boosted Decision Trees (`GradientBoostingRegressor`) + quantile regressors estimating arrival delays with 80% and 95% prediction intervals.
- **Explainable AI ("Delay DNA"):** Feature-level delay attribution breaking down congestion, dwell impact, preceding train conflicts, and recovery potential.
- **Counterfactual "What-If" Simulator:** Interactive dispatcher decision-support tool to simulate priority boosts, dwell reductions, congestion overrides, and weather changes. Always labeled as a counterfactual simulation.
- **Railway Digital Twin:** NetworkX directed graph modeling station centrality, bottleneck criticality scores, and downstream delay cascades.
- **Automated Data Quality Engine:** Evaluates completeness, consistency, timeliness, duplicates, and outliers across operational observations.
- **Strict Live / Demo Isolation & Provenance:** Every API response exposes provenance metadata (`mode`, `status`, `is_demo`, `data_origin`, `data_source`, `observed_at`, `age_seconds`, `reason`) and separates live and demo SQLite storage (`railcast_live.db` vs. `railcast_demo.db`).

---

## Project Structure

```text
RAILYATRA-main/
├── backend/
│   ├── app/
│   │   ├── config.py           # Environment config & DATA_MODE validation
│   │   ├── database.py         # SQLAlchemy setup & isolated live/demo seeding
│   │   ├── live_provider.py    # BaseLiveRailwayProvider adapter & ingestion service
│   │   ├── main.py             # FastAPI app, CORS, and /api/v1/health
│   │   ├── models_db.py        # SQLAlchemy ORM models with provenance columns
│   │   ├── provenance.py       # Freshness/staleness evaluation & provenance builders
│   │   ├── schemas.py          # Pydantic request/response schemas
│   │   └── routes/             # API routers (/trains, /stations, /network, /predictions, /what-if, /alerts, /analytics, /model, /data, /demo)
│   ├── ml/                     # Simulator, Digital Twin, Feature Engineering, Trainer, Counterfactuals, Data Quality
│   ├── tests/
│   │   ├── test_all.py         # Core ML, simulator, provenance, and live/demo isolation tests
│   │   └── test_live_provider.py # Mocked provider ingestion, schema, auth, timeout, dedup tests
│   ├── .env.example            # Backend environment template
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/         # Navbar, DataStatusState banners/badges, WhatIfSimulatorModule, NetworkMapCanvas, modals
│   │   ├── services/api.ts     # Typed /api/v1 client returning ApiResult<T> with no silent mock fallbacks
│   │   ├── utils/              # Multi-language translations
│   │   └── views/              # HomePortal, Passenger, Dashboard, Trains, Network, WhatIf, Analytics, ModelIntel, DataHealth, Alerts, JudgeDemo
│   ├── .env.example            # Frontend environment template
│   └── package.json
└── models_registry/            # Saved model artifacts
```

---

## Quick Start

### Prerequisites
- Python 3.10+
- Node.js 18+

### 1. Backend Setup (FastAPI + ML Engine)
```bash
cd backend
cp .env.example .env        # defaults to DATA_MODE=live
pip install -r requirements.txt
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

#### Data Modes & Live Feed Configuration (`backend/.env`)
- **`DATA_MODE=live` *(default)*:** Fails closed when no authorized live railway feed (`LIVE_FEED_URL`) is configured and returns `status: "unavailable"` instead of substituting synthetic data. When live observations exist and exceed `LIVE_STALE_AFTER_SECONDS` (default `300`), responses return `status: "stale"` with `observed_at` and `age_seconds`.
- **`DATA_MODE=demo`:** Seeds a separate SQLite database (`railcast_demo.db`) with synthetic simulator data and marks all responses with `mode: "demo"`, `is_demo: true`, and `data_source: "synthetic simulator"`.
- **Provider Adapter (`app/live_provider.py`):** Exposes `BaseLiveRailwayProvider`, `StandardRestRailwayProvider`, strict Pydantic schema validation, and `LiveDataIngestionService` with UTC ingestion timestamps and deduplication. Optional environment variables (`LIVE_FEED_URL`, `LIVE_FEED_API_KEY`, `LIVE_FEED_TIMEOUT_SECONDS`, `LIVE_FEED_POLL_INTERVAL_SECONDS`, `LIVE_FEED_PROVIDER_NAME`) are documented in `backend/.env.example`. *(Note: No external railway feed credentials or live CRIS/NTES connections are bundled in this repository.)*
- **API Docs & Health Check:** `http://localhost:8000/docs` and `http://localhost:8000/api/v1/health`

### 2. Frontend Setup (React + Vite)
```bash
cd frontend
cp .env.example .env        # sets VITE_API_BASE_URL=http://localhost:8000/api/v1
npm install
npm run dev
```
- **Web App:** `http://localhost:5173/`
- The frontend reads `data_mode` and `data_status` from the backend and displays explicit **DEMO DATA**, **STALE DATA**, **LIVE DATA UNAVAILABLE**, or **BACKEND UNREACHABLE** status notices across views without falling back to hidden mock records.

---

## API Endpoints (`/api/v1`)

| Endpoint | Method | Description |
| :--- | :---: | :--- |
| `/health` | `GET` | Backend status, active `data_mode`, `data_status`, `live_feed_configured`, model & twin readiness |
| `/trains/` & `/trains/{train_id}` | `GET` | Monitored trains filtered by active `data_origin` |
| `/stations/` & `/stations/{code}` | `GET` | Stations list and details filtered by active `data_origin` |
| `/network/state`, `/network/bottlenecks`, `/network/graph` | `GET` | Network pressure index, bottleneck sections, and Digital Twin topology |
| `/predictions/{train_id}` | `GET` | Multi-horizon ETA forecast, intervals, Delay DNA, and cascade impact |
| `/what-if/` | `POST` | Counterfactual intervention simulation (`is_simulation: true`) |
| `/alerts/` | `GET` | Operational risk alerts filtered by active `data_origin` |
| `/analytics/` | `GET` | Delay distribution and model vs. baseline benchmarking |
| `/model/info`, `/model/metrics`, `/model/feature-importance`, `/model/calibration` | `GET` | Model registry metadata, metrics, feature gains, and quantile calibration |
| `/data/health` | `GET` | Data quality score and anomaly counts |
| `/demo/scenario` | `GET` | Presentation walkthrough scenario metadata |

---

## Verification & Checks

### Backend Tests
```bash
cd backend
python -m pytest tests/test_all.py tests/test_live_provider.py -v
```

### Frontend Lint & Build
```bash
cd frontend
npm run lint
npm run build
```

---

## Tech Stack

- **Backend:** Python 3.10+, FastAPI, Uvicorn, SQLAlchemy, SQLite, Pydantic, Scikit-Learn, LightGBM, NetworkX, Pandas, NumPy, Joblib
- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Recharts, Leaflet, Lucide Icons, Oxlint
- **Testing:** Pytest
