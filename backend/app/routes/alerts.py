"""
RAILCAST AI - Alerts API Router
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db, get_active_origin, get_live_data_status
from app.models_db import AlertDB
from app.provenance import build_provenance, utc_now

router = APIRouter(prefix="/alerts", tags=["Alerts"])


@router.get("/")
def get_active_alerts(db: Session = Depends(get_db)):
    origin = get_active_origin()

    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            return {**build_provenance(mode="live", status="unavailable", reason=reason), "items": []}
        alerts = (
            db.query(AlertDB)
            .filter(AlertDB.data_origin == "live")
            .order_by(AlertDB.id.desc())
            .all()
        )
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
    else:
        alerts = (
            db.query(AlertDB)
            .filter(AlertDB.data_origin == origin)
            .order_by(AlertDB.id.desc())
            .all()
        )
        gen_ts = alerts[0].generated_at if alerts and alerts[0].generated_at else utc_now()
        prov = build_provenance(
            mode="demo",
            status="available",
            data_origin="demo",
            data_source="synthetic simulator",
            generated_at=gen_ts,
        )

    items = [
        {
            "id": a.id,
            "alert_type": a.alert_type,
            "risk_level": a.risk_level,
            "target_id": a.target_id,
            "target_name": a.target_name,
            "title": a.title,
            "message": a.message,
            "probability": a.probability,
            "confidence": a.confidence,
            "timestamp": a.timestamp.isoformat() if a.timestamp else None,
            "data_origin": a.data_origin,
        }
        for a in alerts
    ]
    return {**prov, "items": items}
