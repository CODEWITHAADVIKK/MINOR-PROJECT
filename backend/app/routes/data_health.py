"""
RAILCAST AI - Data Quality & Health API Router
"""

import pandas as pd
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db, get_active_origin, get_live_data_status
from app.models_db import OperationalEventDB
from app.provenance import build_provenance, utc_now
from ml.data_quality import DataQualityEngine

router = APIRouter(prefix="/data", tags=["Data Health"])


@router.get("/health")
def get_data_health(db: Session = Depends(get_db)):
    origin = get_active_origin()

    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            return build_provenance(mode="live", status="unavailable", reason=reason)

    events = (
        db.query(OperationalEventDB)
        .filter(OperationalEventDB.data_origin == origin)
        .limit(2000)
        .all()
    )
    if not events:
        return build_provenance(
            mode=settings.DATA_MODE,
            status="unavailable",
            data_origin="unknown" if settings.DATA_MODE == "live" else "demo",
            reason="No operational events available to evaluate data quality.",
        )

    events_data = [
        {
            "journey_id": e.journey_id,
            "train_id": e.train_id,
            "station_code": e.station_code,
            "sequence_idx": e.sequence_idx,
            "sched_arr": e.sched_arr,
            "act_arr": e.act_arr,
            "sched_dep": e.sched_dep,
            "act_dep": e.act_dep,
            "arr_delay_min": e.arr_delay_min,
            "distance_from_origin_km": e.distance_from_origin_km,
        }
        for e in events
    ]

    df = pd.DataFrame(events_data)
    dq_engine = DataQualityEngine()
    health_report = dq_engine.evaluate(df)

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
        prov = build_provenance(
            mode="demo",
            status="available",
            data_origin="demo",
            data_source="synthetic simulator",
            generated_at=events[0].generated_at or utc_now(),
        )

    # Keep DataQualityEngine's own 'status' as 'quality_status' while preserving top-level provenance 'status'
    quality_status = health_report.pop("status", "UNKNOWN")
    return {
        **prov,
        "quality_status": quality_status,
        **health_report,
    }
