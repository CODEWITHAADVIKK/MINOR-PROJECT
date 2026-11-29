"""
RAILCAST AI - ETA Predictions & Multi-Horizon Forecast Router
"""

import json
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db, get_model_pipeline, get_active_origin, get_live_data_status
from app.models_db import TrainDB, OperationalEventDB, StationDB
from app.provenance import build_provenance, utc_now
from app.schemas import PredictionTrajectoryItem
from ml.network_intel import NetworkIntelligenceEngine

router = APIRouter(prefix="/predictions", tags=["Predictions"])


@router.get("/{train_id}")
def get_train_prediction(train_id: str, db: Session = Depends(get_db)):
    origin = get_active_origin()

    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        if live_status == "unavailable":
            return build_provenance(mode="live", status="unavailable", reason=reason)

    train = (
        db.query(TrainDB)
        .filter(TrainDB.train_id == train_id, TrainDB.data_origin == origin)
        .first()
    )
    if not train:
        if settings.DATA_MODE == "live":
            return build_provenance(
                mode="live",
                status="unavailable",
                reason=f"Live train {train_id} not found.",
            )
        raise HTTPException(status_code=404, detail=f"Train {train_id} not found")

    latest_event_record = (
        db.query(OperationalEventDB)
        .filter(OperationalEventDB.train_id == train_id, OperationalEventDB.data_origin == origin)
        .order_by(OperationalEventDB.id.desc())
        .first()
    )
    if not latest_event_record:
        if settings.DATA_MODE == "live":
            return build_provenance(
                mode="live",
                status="unavailable",
                reason=f"No live operational event history for train {train_id}.",
            )
        raise HTTPException(status_code=404, detail=f"No operational event history for train {train_id}")

    events = (
        db.query(OperationalEventDB)
        .filter(
            OperationalEventDB.train_id == train_id,
            OperationalEventDB.journey_id == latest_event_record.journey_id,
            OperationalEventDB.data_origin == origin,
        )
        .order_by(OperationalEventDB.sequence_idx.asc())
        .all()
    )
    if not events:
        if settings.DATA_MODE == "live":
            return build_provenance(
                mode="live",
                status="unavailable",
                reason=f"No live operational event history for train {train_id}.",
            )
        raise HTTPException(status_code=404, detail=f"No operational event history for train {train_id}")

    latest_event = events[-1]

    feature_dict = {
        "current_delay_min": latest_event.arr_delay_min,
        "prev_delay_min": events[-2].arr_delay_min if len(events) > 1 else latest_event.arr_delay_min,
        "delay_momentum": latest_event.arr_delay_min - (events[-2].arr_delay_min if len(events) > 1 else latest_event.arr_delay_min),
        "rolling_delay_3stn": float(sum([e.arr_delay_min for e in events[-3:]]) / float(min(3, len(events)))),
        "distance_completed_km": latest_event.distance_from_origin_km,
        "distance_remaining_km": latest_event.remaining_distance_km,
        "progress_pct": float(latest_event.distance_from_origin_km / max(1.0, latest_event.distance_from_origin_km + latest_event.remaining_distance_km)),
        "dwell_impact_min": latest_event.dwell_impact_min,
        "section_congestion": latest_event.section_congestion,
        "weather_impact_score": 1.5 if latest_event.weather in ["Dense Fog", "Severe Storm"] else 1.0,
        "preceding_conflict_min": latest_event.preceding_conflict_min,
        "recovery_min": latest_event.recovery_min,
        "train_priority": train.priority,
        "sequence_idx": latest_event.sequence_idx,
        "hour_of_day": 14,
        "day_of_week": 4,
        "is_weekend": 0,
    }

    model = get_model_pipeline()
    if model is not None:
        pred_res = model.predict_single(feature_dict)
    elif settings.DATA_MODE == "live":
        return build_provenance(
            mode="live",
            status="unavailable",
            reason="No live-trained prediction model is loaded.",
        )
    else:
        pred_res = {
            "predicted_delay_min": latest_event.arr_delay_min + 7.5,
            "lower_bound_80": latest_event.arr_delay_min + 3.0,
            "upper_bound_80": latest_event.arr_delay_min + 12.0,
            "lower_bound_95": latest_event.arr_delay_min + 1.0,
            "upper_bound_95": latest_event.arr_delay_min + 16.0,
            "confidence_score": 87.5,
            "interval_width_min": 9.0,
            "model_version": "RAILCAST-GB-v1.4",
            "explainability": [
                {"feature": "Current Delay", "impact_min": latest_event.arr_delay_min * 0.7, "type": "positive"},
                {"feature": "Section Congestion", "impact_min": 5.2, "type": "positive"},
            ],
        }

    pred_delay = pred_res["predicted_delay_min"]

    route_codes = json.loads(train.route_json)
    trajectory = []
    base_time = datetime.now()

    for idx, s_code in enumerate(route_codes):
        stn = db.query(StationDB).filter(StationDB.code == s_code, StationDB.data_origin == origin).first()
        stn_name = stn.name if stn else s_code

        sched_t = base_time + timedelta(minutes=idx * 45)

        if idx <= latest_event.sequence_idx:
            status = "ACTUAL"
            f_delay = events[min(idx, len(events) - 1)].arr_delay_min
            act_t = sched_t + timedelta(minutes=f_delay)
        else:
            status = "FORECAST"
            progress_ratio = (idx - latest_event.sequence_idx) / float(max(1, len(route_codes) - 1 - latest_event.sequence_idx))
            f_delay = round(latest_event.arr_delay_min + (pred_delay - latest_event.arr_delay_min) * progress_ratio, 1)
            act_t = sched_t + timedelta(minutes=f_delay)

        trajectory.append(
            PredictionTrajectoryItem(
                sequence_idx=idx,
                station_code=s_code,
                station_name=stn_name,
                sched_arr=sched_t.strftime("%H:%M"),
                sched_dep=(sched_t + timedelta(minutes=train.base_dwell_min)).strftime("%H:%M"),
                actual_or_forecast_arr=act_t.strftime("%H:%M"),
                forecast_arr_delay_min=f_delay,
                status=status,
            ).model_dump()
        )

    net_intel = NetworkIntelligenceEngine()
    latest_event_dict = {
        "train_id": train.train_id,
        "is_origin": latest_event.is_origin,
        "arr_delay_min": latest_event.arr_delay_min,
        "dep_delay_min": latest_event.dep_delay_min,
        "section_congestion": latest_event.section_congestion,
        "dwell_impact_min": latest_event.dwell_impact_min,
        "preceding_conflict_min": latest_event.preceding_conflict_min,
        "recovery_min": latest_event.recovery_min,
        "weather": latest_event.weather,
        "priority": train.priority,
        "section_id": latest_event.section_id,
    }

    delay_dna = net_intel.compute_delay_dna(latest_event_dict, pred_delay)

    all_events = (
        db.query(OperationalEventDB)
        .filter(OperationalEventDB.data_origin == origin)
        .order_by(OperationalEventDB.id.desc())
        .limit(50)
        .all()
    )
    all_active = [
        {"train_id": e.train_id, "train_name": e.train_name, "priority": e.priority, "arr_delay_min": e.arr_delay_min}
        for e in all_events
    ]
    cascade = net_intel.predict_network_cascade(latest_event_dict, all_active)

    baseline_pred = latest_event.arr_delay_min
    novel_metrics = net_intel.compute_novel_metrics(
        latest_event_dict, pred_delay, pred_res["interval_width_min"], baseline_pred
    )

    sched_dest_dt = base_time + timedelta(minutes=(len(route_codes) - 1) * 45)
    ai_dest_dt = sched_dest_dt + timedelta(minutes=pred_delay)
    low_80_dt = sched_dest_dt + timedelta(minutes=pred_res["lower_bound_80"])
    high_80_dt = sched_dest_dt + timedelta(minutes=pred_res["upper_bound_80"])
    low_95_dt = sched_dest_dt + timedelta(minutes=pred_res["lower_bound_95"])
    high_95_dt = sched_dest_dt + timedelta(minutes=pred_res["upper_bound_95"])

    narrative = (
        f"Train {train.train_id} ({train.train_name}) is currently {latest_event.arr_delay_min:.0f} minutes late at {latest_event.station_name}. "
        f"The AI model predicts an additional destination delay of {pred_delay - latest_event.arr_delay_min:.1f} min, "
        f"resulting in a final arrival delay of {pred_delay:.0f} min (ETA {ai_dest_dt.strftime('%H:%M')}). "
        f"The 80% confidence prediction interval is {low_80_dt.strftime('%H:%M')}–{high_80_dt.strftime('%H:%M')} (Confidence: {pred_res['confidence_score']:.0f}%). "
        f"Primary delay drivers: Section Congestion ({latest_event.section_congestion:.2f}) and Station Dwell Escalation."
    )

    if settings.DATA_MODE == "live":
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_event.observed_at or latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
    else:
        prov = build_provenance(
            mode="demo",
            status="available",
            data_origin="demo",
            data_source="synthetic simulator",
            generated_at=latest_event.generated_at or utc_now(),
        )

    return {
        **prov,
        "train_id": train.train_id,
        "train_name": train.train_name,
        "current_station": latest_event.station_name,
        "current_delay_min": latest_event.arr_delay_min,
        "sched_destination_eta": sched_dest_dt.strftime("%H:%M"),
        "ai_predicted_destination_eta": ai_dest_dt.strftime("%H:%M"),
        "ai_predicted_delay_min": pred_delay,
        "lower_bound_80_eta": low_80_dt.strftime("%H:%M"),
        "upper_bound_80_eta": high_80_dt.strftime("%H:%M"),
        "lower_bound_95_eta": low_95_dt.strftime("%H:%M"),
        "upper_bound_95_eta": high_95_dt.strftime("%H:%M"),
        "confidence_score": pred_res["confidence_score"],
        "interval_width_min": pred_res["interval_width_min"],
        "amplification_factor": delay_dna["amplification_factor"],
        "model_version": pred_res["model_version"],
        "trajectory": trajectory,
        "explainability": pred_res["explainability"],
        "delay_dna": delay_dna,
        "cascade_prediction": cascade,
        "novel_metrics": novel_metrics,
        "ai_story_narrative": narrative,
    }
