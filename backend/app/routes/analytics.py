"""
RAILCAST AI - Analytics & Metrics API Router
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.config import settings
from app.database import get_db, get_model_pipeline, get_active_origin, get_live_data_status
from app.models_db import OperationalEventDB
from app.provenance import build_provenance, utc_now

router = APIRouter(prefix="/analytics", tags=["Analytics"])


@router.get("/")
def get_analytics_summary(db: Session = Depends(get_db)):
    origin = get_active_origin()

    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            return build_provenance(mode="live", status="unavailable", reason=reason)

    tot_events = db.query(OperationalEventDB).filter(OperationalEventDB.data_origin == origin).count()
    if tot_events == 0:
        return build_provenance(
            mode=settings.DATA_MODE,
            status="unavailable",
            data_origin="unknown" if settings.DATA_MODE == "live" else "demo",
            reason="No operational events found for analytics." if settings.DATA_MODE == "live" else "Demo events not seeded.",
        )

    avg_delay = (
        db.query(func.avg(OperationalEventDB.arr_delay_min))
        .filter(OperationalEventDB.data_origin == origin)
        .scalar()
        or 0.0
    )
    max_delay = (
        db.query(func.max(OperationalEventDB.arr_delay_min))
        .filter(OperationalEventDB.data_origin == origin)
        .scalar()
        or 0.0
    )

    on_time = (
        db.query(OperationalEventDB)
        .filter(OperationalEventDB.data_origin == origin, OperationalEventDB.arr_delay_min <= 5.0)
        .count()
    )
    minor = (
        db.query(OperationalEventDB)
        .filter(
            OperationalEventDB.data_origin == origin,
            OperationalEventDB.arr_delay_min > 5.0,
            OperationalEventDB.arr_delay_min <= 15.0,
        )
        .count()
    )
    moderate = (
        db.query(OperationalEventDB)
        .filter(
            OperationalEventDB.data_origin == origin,
            OperationalEventDB.arr_delay_min > 15.0,
            OperationalEventDB.arr_delay_min <= 30.0,
        )
        .count()
    )
    severe = (
        db.query(OperationalEventDB)
        .filter(OperationalEventDB.data_origin == origin, OperationalEventDB.arr_delay_min > 30.0)
        .count()
    )

    model = get_model_pipeline()
    metrics = model.metrics if model else {}

    if settings.DATA_MODE == "live":
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
    else:
        sample_ev = (
            db.query(OperationalEventDB)
            .filter(OperationalEventDB.data_origin == "demo")
            .first()
        )
        prov = build_provenance(
            mode="demo",
            status="available",
            data_origin="demo",
            data_source="synthetic simulator",
            generated_at=sample_ev.generated_at if sample_ev and sample_ev.generated_at else utc_now(),
        )

    return {
        **prov,
        "total_operational_events": tot_events,
        "average_network_delay_min": round(float(avg_delay), 1),
        "max_recorded_delay_min": round(float(max_delay), 1),
        "delay_distribution": [
            {"category": "On-Time (<= 5m)", "count": on_time, "percentage": round(100.0 * on_time / max(1, tot_events), 1)},
            {"category": "Minor Delay (5-15m)", "count": minor, "percentage": round(100.0 * minor / max(1, tot_events), 1)},
            {"category": "Moderate Delay (15-30m)", "count": moderate, "percentage": round(100.0 * moderate / max(1, tot_events), 1)},
            {"category": "Severe Delay (>30m)", "count": severe, "percentage": round(100.0 * severe / max(1, tot_events), 1)},
        ],
        "model_performance": (
            {
                "model_version": metrics.get("model_version", settings.MODEL_VERSION),
                "MAE_min": metrics.get("MAE"),
                "RMSE_min": metrics.get("RMSE"),
                "MedianError_min": metrics.get("MedianError"),
                "R2_Score": metrics.get("R2_Score"),
                "Coverage80": metrics.get("Coverage80"),
                "Coverage95": metrics.get("Coverage95"),
                "InferenceLatencyMs": metrics.get("InferenceLatencyMs"),
            }
            if metrics
            else None
        ),
        "baseline_comparison": metrics.get("BaselineComparison") if metrics else None,
    }
