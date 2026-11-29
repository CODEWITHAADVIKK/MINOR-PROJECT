"""
RAILCAST AI - Stations API Router
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db, get_active_origin, get_live_data_status
from app.models_db import StationDB
from app.provenance import build_provenance, utc_now

router = APIRouter(prefix="/stations", tags=["Stations"])


@router.get("/")
def get_all_stations(db: Session = Depends(get_db)):
    origin = get_active_origin()
    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            return {**build_provenance(mode="live", status="unavailable", reason=reason), "items": []}
        stations = db.query(StationDB).filter(StationDB.data_origin == "live").all()
        if not stations:
            return {
                **build_provenance(mode="live", status="unavailable", reason="No live station records found."),
                "items": [],
            }
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
    else:
        stations = db.query(StationDB).filter(StationDB.data_origin == origin).all()
        gen_ts = stations[0].generated_at if stations and stations[0].generated_at else utc_now()
        prov = build_provenance(
            mode="demo",
            status="available" if stations else "unavailable",
            data_origin="demo",
            data_source="synthetic simulator",
            generated_at=gen_ts,
        )

    items = [
        {
            "code": s.code,
            "name": s.name,
            "lat": s.lat,
            "lon": s.lon,
            "corridor": s.corridor,
            "platforms": s.platforms,
            "congestion_index": s.congestion_index,
        }
        for s in stations
    ]
    return {**prov, "items": items}


@router.get("/{code}")
def get_station_by_code(code: str, db: Session = Depends(get_db)):
    origin = get_active_origin()
    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            return build_provenance(mode="live", status="unavailable", reason=reason)
    s = (
        db.query(StationDB)
        .filter(StationDB.code == code, StationDB.data_origin == origin)
        .first()
    )
    if not s:
        raise HTTPException(status_code=404, detail=f"Station {code} not found in {settings.DATA_MODE} mode")

    prov = (
        build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=s.observed_at or latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
        if settings.DATA_MODE == "live"
        else build_provenance(
            mode="demo",
            status="available",
            data_origin="demo",
            data_source="synthetic simulator",
            generated_at=s.generated_at or utc_now(),
        )
    )
    return {
        **prov,
        "code": s.code,
        "name": s.name,
        "lat": s.lat,
        "lon": s.lon,
        "corridor": s.corridor,
        "platforms": s.platforms,
        "congestion_index": s.congestion_index,
    }
