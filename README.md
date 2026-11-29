# 🚆 RAIYATRA— Dynamic Railway ETA Forecasting & Causal Operations Intelligence Platform

> **Smart India Hackathon 2026 (SIH26028)**  
> *"Predict the arrival. Anticipate the network."*

RAILCAST AI (RAILYATRA) is an advanced AI-driven railway ETA forecasting and operations intelligence platform designed for high-density passenger and freight railway networks.

---

## 🌟 Key Features

- **Multi-Horizon ETA Trajectory Forecast:** GBDT + Quantile Regressor ML models estimating ETAs with 80% & 95% confidence intervals.
- **Explainable AI (SHAP):** Transparent delay root-cause breakdown ("Delay DNA").
- **Counterfactual "What-If" Simulator:** Interactive dispatcher decision-support tool to test operational interventions.
- **Railway Digital Twin:** Spatio-temporal Network Graph modeling bottlenecks, section congestion, and delay propagation cascades.
- **Data Quality Engine:** Real-time data health scoring and anomaly detection.
- **Interactive Command Center:** Responsive React + TypeScript dashboard with live railway network visualizer and risk alerts.

---

## 🚀 Quick Start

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
- **Data Modes (`DATA_MODE`):**
  - `DATA_MODE=live` *(default)*: Fails closed when no live railway feed is configured (`LIVE_FEED_URL` unset) and returns `status: "unavailable"` instead of synthetic data. If live observations are older than `LIVE_STALE_AFTER_SECONDS` (default `300`), responses are marked `status: "stale"` with `observed_at` and `age_seconds`.
  - `DATA_MODE=demo`: Seeds a separate demo SQLite database (`railcast_demo.db`) with synthetic simulator data and marks all responses with `mode: "demo"`, `is_demo: true`, and `data_source: "synthetic simulator"`.
- **API Swagger Docs:** `http://localhost:8000/docs`
- **Health Check:** `http://localhost:8000/api/v1/health`

### 2. Frontend Setup (React + Vite)
```bash
cd frontend
cp .env.example .env        # configures API URL to http://localhost:8000/api/v1
npm install
npm run dev
```
- **Live Dashboard:** `http://localhost:5173/`
- The frontend reads `data_mode` and `data_status` from `/api/v1/health` and displays a persistent **DEMO DATA**, **STALE DATA**, **LIVE DATA UNAVAILABLE**, or **BACKEND UNREACHABLE** banner accordingly.

### 3. Run Tests
```bash
cd backend
python -m pytest tests/test_all.py -v
```

---

## 🛠️ Tech Stack

- **Backend:** Python 3.10+, FastAPI, Scikit-Learn, LightGBM, NetworkX, SQLAlchemy, SQLite
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, Lucide Icons, Recharts
- **Testing:** Pytest

---

## 👥 Contributing & Team Collaboration

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   ```
2. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Commit your changes:**
   ```bash
   git commit -m "Add new feature"
   ```
4. **Push to GitHub & create a PR:**
   ```bash
   git push origin feature/your-feature-name
   ```
