import sys

# Ensure UTF-8 output on Windows consoles to prevent charmap UnicodeEncodeError
if sys.platform == "win32":
    try:
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
        sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    except Exception:
        pass

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.config import settings, validate_data_mode
import app.database as db_mod
from app.database import init_and_seed_db, get_model_pipeline, get_digital_twin, get_live_data_status
from app.models_db import StationDB
from app.provenance import build_provenance, utc_now
from app.routes import trains, stations, network, predictions, whatif, alerts, analytics, model_intel, data_health, demo

@asynccontextmanager
async def lifespan(app: FastAPI):
    validate_data_mode(settings.DATA_MODE)
    print(f"[INFO] Initializing RAILCAST AI Engine (DATA_MODE={settings.DATA_MODE})...")
    init_and_seed_db()
    print("[INFO] RAILCAST AI Engine initialized and ready.")
    yield
    print("[INFO] Shutting down RAILCAST AI Engine...")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=f"{settings.TAGLINE} — An explainable spatio-temporal intelligence platform for dynamic railway ETA forecasting.",
    lifespan=lifespan
)

# CORS Configuration — allow the local Vite dev server origin
CORS_ORIGINS = [
    "http://localhost:5173",    # Vite default dev port
    "http://127.0.0.1:5173",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers under API Prefix
app.include_router(trains.router, prefix=settings.API_PREFIX)
app.include_router(stations.router, prefix=settings.API_PREFIX)
app.include_router(network.router, prefix=settings.API_PREFIX)
app.include_router(predictions.router, prefix=settings.API_PREFIX)
app.include_router(whatif.router, prefix=settings.API_PREFIX)
app.include_router(alerts.router, prefix=settings.API_PREFIX)
app.include_router(analytics.router, prefix=settings.API_PREFIX)
app.include_router(model_intel.router, prefix=settings.API_PREFIX)
app.include_router(data_health.router, prefix=settings.API_PREFIX)
app.include_router(demo.router, prefix=settings.API_PREFIX)

@app.get("/")
def root():
    return {
        "product": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "tagline": settings.TAGLINE,
        "docs_url": "/docs",
        "health_check": f"{settings.API_PREFIX}/health"
    }

@app.get(f"{settings.API_PREFIX}/health")
def health_check():
    db = db_mod.SessionLocal()
    try:
        origin = "demo" if settings.DATA_MODE == "demo" else "live"
        stn_count = db.query(StationDB).filter(StationDB.data_origin == origin).count()
        db_status = "CONNECTED" if stn_count > 0 else "EMPTY"
        if settings.DATA_MODE == "demo":
            prov = build_provenance(
                mode="demo",
                status="available" if stn_count > 0 else "unavailable",
                data_origin="demo",
                data_source="synthetic simulator",
                generated_at=utc_now(),
                reason=None if stn_count > 0 else "Demo database has not been seeded yet.",
            )
        else:
            live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
            prov = build_provenance(
                mode="live",
                status=live_status,
                data_origin="live" if live_status in {"available", "stale"} else "unknown",
                observed_at=latest_obs,
                age_seconds=age_seconds,
                reason=reason,
            )
    except Exception as e:
        db_status = f"ERROR: {e}"
        prov = build_provenance(
            mode=settings.DATA_MODE,
            status="unavailable",
            reason=f"Database error: {e}",
        )
    finally:
        db.close()

    model = get_model_pipeline()
    twin = get_digital_twin()

    return {
        "status": "ONLINE",
        "system": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "model_version": settings.MODEL_VERSION,
        "data_mode": settings.DATA_MODE,
        "data_status": prov["status"],
        "is_demo": prov["is_demo"],
        "data_origin": prov["data_origin"],
        "data_source": prov["data_source"],
        "observed_at": prov["observed_at"],
        "generated_at": prov["generated_at"],
        "age_seconds": prov["age_seconds"],
        "stale_after_seconds": prov["stale_after_seconds"],
        "reason": prov["reason"],
        "live_feed_configured": bool(settings.LIVE_FEED_URL),
        "live_provider_name": settings.LIVE_FEED_PROVIDER_NAME if settings.LIVE_FEED_URL else None,
        "database": db_status,
        "model_loaded": bool(model is not None and getattr(model, "is_trained", False)),
        "digital_twin_active": bool(twin is not None),
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
