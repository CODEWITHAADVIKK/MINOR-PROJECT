"""
RAILCAST AI - Trains API Router
"""

import json
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db, get_active_origin, get_live_data_status
from app.models_db import TrainDB, OperationalEventDB
from app.provenance import build_provenance, utc_now

router = APIRouter(prefix="/trains", tags=["Trains"])


@router.get("/")
def get_all_trains(db: Session = Depends(get_db)):
    origin = get_active_origin()
    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            prov = build_provenance(mode="live", status="unavailable", reason=reason)
            return {**prov, "items": []}
        trains_db = db.query(TrainDB).filter(TrainDB.data_origin == "live").all()
        if not trains_db:
            prov = build_provenance(
                mode="live",
                status="unavailable",
                reason="No live train records found.",
            )
            return {**prov, "items": []}
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
    else:
        trains_db = db.query(TrainDB).filter(TrainDB.data_origin == origin).all()
        gen_ts = trains_db[0].generated_at if trains_db and trains_db[0].generated_at else utc_now()
        prov = build_provenance(
            mode="demo",
            status="available" if trains_db else "unavailable",
            data_origin="demo",
            data_source="synthetic simulator",
            generated_at=gen_ts,
        )

    items = [
        {
            "train_id": t.train_id,
            "train_name": t.train_name,
            "train_type": t.train_type,
            "priority": t.priority,
            "max_speed": t.max_speed,
            "base_dwell_min": t.base_dwell_min,
            "recovery_factor": t.recovery_factor,
            "route": json.loads(t.route_json),
            "data_origin": t.data_origin,
        }
        for t in trains_db
    ]
    return {**prov, "items": items}


@router.get("/{train_id}")
def get_train_by_id(train_id: str, db: Session = Depends(get_db)):
    origin = get_active_origin()
    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            return build_provenance(mode="live", status="unavailable", reason=reason)

    t = (
        db.query(TrainDB)
        .filter(TrainDB.train_id == train_id, TrainDB.data_origin == origin)
        .first()
    )
    if not t:
        raise HTTPException(status_code=404, detail=f"Train {train_id} not found in {settings.DATA_MODE} mode")

    latest_event = (
        db.query(OperationalEventDB)
        .filter(OperationalEventDB.train_id == train_id, OperationalEventDB.data_origin == origin)
        .order_by(OperationalEventDB.id.desc())
        .first()
    )

    if settings.DATA_MODE == "live":
        obs_ts = latest_event.observed_at if latest_event else t.observed_at
        live_status, _, age_seconds, reason = get_live_data_status(db)
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=obs_ts,
            age_seconds=age_seconds,
            reason=reason,
        )
    else:
        prov = build_provenance(
            mode="demo",
            status="available",
            data_origin="demo",
            data_source="synthetic simulator",
            generated_at=t.generated_at or utc_now(),
        )

    return {
        **prov,
        "train_id": t.train_id,
        "train_name": t.train_name,
        "train_type": t.train_type,
        "priority": t.priority,
        "max_speed": t.max_speed,
        "base_dwell_min": t.base_dwell_min,
        "route": json.loads(t.route_json),
        "latest_event": {
            "journey_id": latest_event.journey_id if latest_event else None,
            "current_station": latest_event.station_name if latest_event else None,
            "arr_delay_min": latest_event.arr_delay_min if latest_event else None,
            "section_congestion": latest_event.section_congestion if latest_event else None,
            "weather": latest_event.weather if latest_event else None,
        },
    }
