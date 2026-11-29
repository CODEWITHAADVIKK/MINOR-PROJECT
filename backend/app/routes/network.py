"""
RAILCAST AI - Network Intelligence API Router
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db, get_digital_twin, get_active_origin, get_live_data_status
from app.models_db import OperationalEventDB
from app.provenance import build_provenance, utc_now

router = APIRouter(prefix="/network", tags=["Network"])


@router.get("/state")
def get_network_state(db: Session = Depends(get_db)):
    origin = get_active_origin()

    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            return build_provenance(mode="live", status="unavailable", reason=reason)

        events = (
            db.query(OperationalEventDB)
            .filter(OperationalEventDB.data_origin == "live")
            .order_by(OperationalEventDB.id.desc())
            .limit(120)
            .all()
        )
        twin = get_digital_twin()
        if not events or not twin:
            return build_provenance(
                mode="live",
                status="unavailable",
                reason="Live network graph or operational events are not available.",
            )

        events_data = [
            {
                "arr_delay_min": e.arr_delay_min,
                "act_arr": e.act_arr,
                "section_id": e.section_id,
                "priority": e.priority,
            }
            for e in events
        ]
        state = twin.get_network_state(events_data)
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
        return {**prov, **state}

    # Demo mode
    events = (
        db.query(OperationalEventDB)
        .filter(OperationalEventDB.data_origin == origin)
        .order_by(OperationalEventDB.id.desc())
        .limit(120)
        .all()
    )
    twin = get_digital_twin()
    if not twin or not events:
        return build_provenance(
            mode="demo",
            status="unavailable",
            data_origin="demo",
            data_source="synthetic simulator",
            reason="Demo network state is not seeded.",
        )

    events_data = [
        {
            "arr_delay_min": e.arr_delay_min,
            "act_arr": e.act_arr,
            "section_id": e.section_id,
            "priority": e.priority,
        }
        for e in events
    ]
    state = twin.get_network_state(events_data)
    prov = build_provenance(
        mode="demo",
        status="available",
        data_origin="demo",
        data_source="synthetic simulator",
        generated_at=events[0].generated_at or utc_now(),
    )
    return {**prov, **state}


@router.get("/bottlenecks")
def get_network_bottlenecks(db: Session = Depends(get_db)):
    origin = get_active_origin()

    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            return {**build_provenance(mode="live", status="unavailable", reason=reason), "items": []}

        events = (
            db.query(OperationalEventDB)
            .filter(OperationalEventDB.data_origin == "live")
            .order_by(OperationalEventDB.id.desc())
            .limit(150)
            .all()
        )
        twin = get_digital_twin()
        if not events or not twin:
            return {
                **build_provenance(
                    mode="live",
                    status="unavailable",
                    reason="Live network bottlenecks are unavailable.",
                ),
                "items": [],
            }
        events_data = [
            {"arr_delay_min": e.arr_delay_min, "section_id": e.section_id, "priority": e.priority}
            for e in events
        ]
        items = twin.get_bottleneck_sections(events_data, top_k=6)
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
        return {**prov, "items": items}

    # Demo mode
    events = (
        db.query(OperationalEventDB)
        .filter(OperationalEventDB.data_origin == origin)
        .order_by(OperationalEventDB.id.desc())
        .limit(150)
        .all()
    )
    twin = get_digital_twin()
    if not twin or not events:
        return {
            **build_provenance(
                mode="demo",
                status="unavailable",
                data_origin="demo",
                data_source="synthetic simulator",
                reason="Demo bottlenecks not seeded.",
            ),
            "items": [],
        }

    events_data = [
        {"arr_delay_min": e.arr_delay_min, "section_id": e.section_id, "priority": e.priority}
        for e in events
    ]
    items = twin.get_bottleneck_sections(events_data, top_k=6)
    prov = build_provenance(
        mode="demo",
        status="available",
        data_origin="demo",
        data_source="synthetic simulator",
        generated_at=events[0].generated_at or utc_now(),
    )
    return {**prov, "items": items}


@router.get("/graph")
def get_network_graph(db: Session = Depends(get_db)):
    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        twin = get_digital_twin()
        if live_status == "unavailable" or not twin:
            return {
                **build_provenance(mode="live", status="unavailable", reason=reason or "Live network graph unavailable."),
                "nodes": [],
                "edges": [],
            }
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
        return {**prov, **twin.get_graph_export()}

    twin = get_digital_twin()
    if not twin:
        return {
            **build_provenance(mode="demo", status="unavailable", data_origin="demo", data_source="synthetic simulator"),
            "nodes": [],
            "edges": [],
        }
    prov = build_provenance(
        mode="demo",
        status="available",
        data_origin="demo",
        data_source="synthetic simulator",
        generated_at=utc_now(),
    )
    return {**prov, **twin.get_graph_export()}
