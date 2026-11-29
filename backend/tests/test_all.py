"""
RAILCAST AI - Comprehensive Test Suite
Tests Simulator, Data Quality, ML Pipeline, Counterfactual What-If,
DATA_MODE=live|demo separation, provenance, staleness, and route endpoints.
"""

import json
import os
import sys
from datetime import timedelta
import pytest
import pandas as pd
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Add backend directory to path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import app.config as cfg
import app.database as db_mod
from app.main import health_check
from app.models_db import Base, StationDB, SectionDB, TrainDB, OperationalEventDB, AlertDB
from app.provenance import evaluate_live_freshness, utc_now
from app.routes.trains import get_all_trains
from app.routes.network import get_network_state
from app.routes.predictions import get_train_prediction
from app.routes.whatif import run_what_if_simulation
from app.routes.alerts import get_active_alerts
from app.routes.analytics import get_analytics_summary
from app.routes.model_intel import get_calibration_curve
from app.schemas import WhatIfRequest
from ml.simulator import RailwaySimulator
from ml.data_quality import DataQualityEngine
from ml.trainer import RailcastModelPipeline
from ml.counterfactual import CounterfactualSimulator


# ---------------------------------------------------------------------------
# Shared helper: set up an isolated SQLite DB and patch module globals.
# ---------------------------------------------------------------------------

def _configure_isolated_db(tmp_path, db_name: str, mode: str):
    db_path = tmp_path / db_name
    eng = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})
    sess_local = sessionmaker(autocommit=False, autoflush=False, bind=eng)
    db_mod.engine = eng
    db_mod.SessionLocal = sess_local
    db_mod.SIMULATOR = None
    db_mod.DIGITAL_TWIN = None
    db_mod.MODEL_PIPELINE = None
    cfg.settings.DATA_MODE = mode
    Base.metadata.create_all(bind=eng)
    return sess_local


# ---------------------------------------------------------------------------
# 1. Data-mode validation
# ---------------------------------------------------------------------------

def test_data_mode_validation():
    assert cfg.validate_data_mode("live") == "live"
    assert cfg.validate_data_mode("DEMO") == "demo"
    with pytest.raises(ValueError):
        cfg.validate_data_mode("staging")


# ---------------------------------------------------------------------------
# 2. Simulator
# ---------------------------------------------------------------------------

def test_simulator_generation():
    sim = RailwaySimulator(seed=123)
    assert len(sim.stations) >= 100
    assert len(sim.sections) >= 20
    assert len(sim.train_routes) >= 50
    df = sim.simulate_journeys(num_days=1)
    assert len(df) > 100
    assert "arr_delay_min" in df.columns


# ---------------------------------------------------------------------------
# 3. Data Quality Engine
# ---------------------------------------------------------------------------

def test_data_quality_engine():
    dq = DataQualityEngine()
    df_sample = pd.DataFrame([{
        "journey_id": "J1",
        "train_id": "12001",
        "station_code": "NDLS",
        "sequence_idx": 0,
        "sched_arr": "2026-09-05T10:00:00",
        "act_arr": "2026-09-05T10:05:00",
        "sched_dep": "2026-09-05T10:10:00",
        "act_dep": "2026-09-05T10:15:00",
        "arr_delay_min": 5.0,
        "distance_from_origin_km": 0.0,
    }])
    report = dq.evaluate(df_sample)
    assert report["quality_score"] > 80.0
    assert report["status"] == "HEALTHY"


# ---------------------------------------------------------------------------
# 4. ML Pipeline
# ---------------------------------------------------------------------------

def test_ml_pipeline():
    sim = RailwaySimulator(seed=42)
    df = sim.simulate_journeys(num_days=2)
    pipeline = RailcastModelPipeline("TEST-v1.0")
    metrics = pipeline.fit(df)
    assert metrics["MAE"] >= 0.0
    assert metrics["Coverage80"] >= 60.0

    sample_feat = {
        "current_delay_min": 10.0,
        "prev_delay_min": 8.0,
        "delay_momentum": 2.0,
        "rolling_delay_3stn": 9.0,
        "distance_completed_km": 400.0,
        "distance_remaining_km": 600.0,
        "progress_pct": 0.4,
        "dwell_impact_min": 2.0,
        "section_congestion": 0.6,
        "weather_impact_score": 1.0,
        "preceding_conflict_min": 3.0,
        "recovery_min": 0.0,
        "train_priority": 2,
        "sequence_idx": 3,
        "hour_of_day": 14,
        "day_of_week": 4,
        "is_weekend": 0,
    }
    pred = pipeline.predict_single(sample_feat)
    assert pred["predicted_delay_min"] >= 0.0
    assert pred["lower_bound_80"] <= pred["predicted_delay_min"]
    assert pred["upper_bound_80"] >= pred["predicted_delay_min"]


# ---------------------------------------------------------------------------
# 5. Counterfactual Simulation
# ---------------------------------------------------------------------------

def test_counterfactual_simulation():
    sim = RailwaySimulator(seed=7)
    df = sim.simulate_journeys(num_days=1)
    pipeline = RailcastModelPipeline("TEST-CF-v1.0")
    pipeline.fit(df)
    cf_sim = CounterfactualSimulator(pipeline)
    feat = {
        "current_delay_min": 15.0,
        "prev_delay_min": 10.0,
        "delay_momentum": 5.0,
        "rolling_delay_3stn": 12.0,
        "distance_completed_km": 300.0,
        "distance_remaining_km": 500.0,
        "progress_pct": 0.375,
        "dwell_impact_min": 4.0,
        "section_congestion": 0.8,
        "weather_impact_score": 1.0,
        "preceding_conflict_min": 5.0,
        "recovery_min": 0.0,
        "train_priority": 3,
        "sequence_idx": 2,
        "hour_of_day": 14,
        "day_of_week": 4,
        "is_weekend": 0,
    }
    res = cf_sim.run_what_if_simulation(
        current_features=feat,
        sched_arr_iso="2026-09-05T18:00:00",
        priority_boost=1,
        dwell_reduction_min=2.0,
        congestion_override=0.3,
    )
    assert res["is_simulation"] is True
    assert res["potential_recovery_min"] >= 0.0


# ---------------------------------------------------------------------------
# 6. Live freshness evaluation (pure function, no HTTP)
# ---------------------------------------------------------------------------

def test_live_freshness_evaluation():
    now = utc_now()
    status, age, reason = evaluate_live_freshness(None, now=now, stale_after_seconds=300)
    assert status == "unavailable"
    assert age is None
    assert reason is not None

    fresh_obs = now - timedelta(seconds=30)
    status, age, reason = evaluate_live_freshness(fresh_obs, now=now, stale_after_seconds=300)
    assert status == "available"
    assert age == pytest.approx(30.0, abs=1.0)
    assert reason is None

    stale_obs = now - timedelta(seconds=600)
    status, age, reason = evaluate_live_freshness(stale_obs, now=now, stale_after_seconds=300)
    assert status == "stale"
    assert age == pytest.approx(600.0, abs=1.0)
    assert "600s" in reason


# ---------------------------------------------------------------------------
# 7. Live mode fails closed: no demo/unknown rows served, all endpoints return
#    status="unavailable" when there are no live observations.
# ---------------------------------------------------------------------------

def test_live_mode_fails_closed_and_excludes_demo_rows(tmp_path):
    sess_local = _configure_isolated_db(tmp_path, "test_live.db", "live")
    # Insert untagged and demo rows to verify live mode never serves them
    db = sess_local()
    try:
        db.add(StationDB(code="NDLS", name="New Delhi", lat=28.6, lon=77.2,
                         data_origin="demo", data_source="synthetic simulator"))
        db.add(TrainDB(train_id="12001", train_name="Demo Train", train_type="Express",
                       route_json=json.dumps(["NDLS"]), data_origin="unknown"))
        db.commit()

        health = health_check()
        assert health["data_mode"] == "live"
        assert health["data_status"] == "unavailable"
        assert health["is_demo"] is False

        trains = get_all_trains(db=db)
        assert trains["mode"] == "live"
        assert trains["status"] == "unavailable"
        assert trains["is_demo"] is False
        assert trains["items"] == []

        net = get_network_state(db=db)
        assert net["mode"] == "live"
        assert net["status"] == "unavailable"
        assert "active_trains" not in net

        pred = get_train_prediction("12001", db=db)
        assert pred["mode"] == "live"
        assert pred["status"] == "unavailable"
        assert "ai_predicted_delay_min" not in pred

        whatif = run_what_if_simulation(WhatIfRequest(train_id="12001"), db=db)
        assert whatif["mode"] == "live"
        assert whatif["status"] == "unavailable"
        assert whatif["is_simulation"] is True

        analytics = get_analytics_summary(db=db)
        assert analytics["status"] == "unavailable"

        calib = get_calibration_curve(db=db)
        assert calib["status"] == "unavailable"
        assert calib["items"] == []
    finally:
        db.close()


# ---------------------------------------------------------------------------
# 8. Live mode stale: observations older than LIVE_STALE_AFTER_SECONDS are
#    reported as stale with observation timestamp and age.
# ---------------------------------------------------------------------------

def test_live_mode_stale_observation_reported(tmp_path):
    sess_local = _configure_isolated_db(tmp_path, "test_live_stale.db", "live")
    old_obs = utc_now() - timedelta(seconds=900)
    db = sess_local()
    try:
        db.add(StationDB(code="NDLS", name="New Delhi", lat=28.6, lon=77.2,
                         data_origin="live", data_source="test-feed", observed_at=old_obs))
        db.add(TrainDB(train_id="12001", train_name="Live Train", train_type="Express",
                       route_json=json.dumps(["NDLS"]), data_origin="live",
                       data_source="test-feed", observed_at=old_obs))
        db.add(OperationalEventDB(
            journey_id="J_LIVE_1",
            train_id="12001",
            train_name="Live Train",
            train_type="Express",
            priority=1,
            station_code="NDLS",
            station_name="New Delhi",
            sequence_idx=0,
            arr_delay_min=6.0,
            dep_delay_min=6.0,
            dwell_impact_min=1.0,
            section_id="SEC_1",
            section_congestion=0.4,
            weather="Clear",
            data_origin="live",
            data_source="test-feed",
            observed_at=old_obs,
        ))
        db.commit()

        health = health_check()
        assert health["data_mode"] == "live"
        assert health["data_status"] == "stale"
        assert health["is_demo"] is False
        assert health["observed_at"] is not None
        assert health["age_seconds"] >= 890

        trains = get_all_trains(db=db)
        assert trains["status"] == "stale"
        assert len(trains["items"]) == 1
        assert trains["items"][0]["train_id"] == "12001"
    finally:
        db.close()


# ---------------------------------------------------------------------------
# 9. Demo mode: all endpoints report mode="demo", is_demo=True,
#    data_source="synthetic simulator", and return seeded items.
# ---------------------------------------------------------------------------

def test_demo_mode_endpoints_labeled_as_demo(tmp_path):
    sess_local = _configure_isolated_db(tmp_path, "test_demo.db", "demo")
    sim = RailwaySimulator(seed=42)
    now_ts = utc_now()
    db = sess_local()
    try:
        # Seed stations
        for stn in list(sim.stations.values())[:5]:
            db.add(StationDB(
                code=stn["code"], name=stn["name"], lat=stn["lat"], lon=stn["lon"],
                corridor=stn.get("corridor"), platforms=stn.get("platforms", 4),
                congestion_index=stn.get("congestion_index", 0.5),
                data_origin="demo", data_source="synthetic simulator", generated_at=now_ts,
            ))

        # Seed trains
        for tr in sim.train_routes[:3]:
            db.add(TrainDB(
                train_id=tr["train_id"], train_name=tr["train_name"],
                train_type=tr["train_type"], priority=tr["priority"],
                max_speed=tr["max_speed"], base_dwell_min=tr["base_dwell_min"],
                recovery_factor=tr["recovery_factor"],
                route_json=json.dumps(tr["route"]),
                data_origin="demo", data_source="synthetic simulator", generated_at=now_ts,
            ))

        # Seed an operational event so what-if simulation has history for first train
        first_tr = sim.train_routes[0]
        db.add(OperationalEventDB(
            journey_id="J_DEMO_1",
            train_id=first_tr["train_id"],
            train_name=first_tr["train_name"],
            train_type=first_tr["train_type"],
            priority=1,
            station_code="NDLS",
            station_name="New Delhi",
            sequence_idx=0,
            arr_delay_min=5.0,
            dep_delay_min=5.0,
            dwell_impact_min=1.0,
            section_id="SEC_1",
            section_congestion=0.5,
            weather="Clear",
            sched_arr="2026-09-05T10:00:00",
            data_origin="demo",
            data_source="synthetic simulator",
            generated_at=now_ts,
        ))

        # Seed an alert
        db.add(AlertDB(
            alert_type="HIGH_ETA_RISK", risk_level="HIGH",
            target_id="12001", target_name="Demo Train",
            title="[DEMO] Test Alert", message="Demo alert message.",
            probability=0.9, confidence=0.9,
            data_origin="demo", data_source="synthetic simulator", generated_at=now_ts,
        ))
        db.commit()

        # Seed trained pipeline for demo model calls
        db_mod.MODEL_PIPELINE = RailcastModelPipeline("TEST-DEMO-v1.0")
        db_mod.MODEL_PIPELINE.is_trained = True
        db_mod.MODEL_PIPELINE.predict_single = lambda f: {
            "predicted_delay_min": 7.0,
            "lower_bound_80": 4.0,
            "upper_bound_80": 10.0,
            "lower_bound_95": 2.0,
            "upper_bound_95": 14.0,
            "confidence_score": 85.0,
            "interval_width_min": 6.0,
            "model_version": "TEST-DEMO-v1.0",
        }

        health = health_check()
        assert health["status"] == "ONLINE"
        assert health["data_mode"] == "demo"
        assert health["data_status"] == "available"
        assert health["is_demo"] is True
        assert health["data_source"] == "synthetic simulator"

        trains = get_all_trains(db=db)
        assert trains["mode"] == "demo"
        assert trains["is_demo"] is True
        assert len(trains["items"]) > 0

        alerts = get_active_alerts(db=db)
        assert alerts["mode"] == "demo"
        assert alerts["is_demo"] is True
        assert len(alerts["items"]) > 0

        whatif_first_train = sim.train_routes[0]["train_id"]
        whatif = run_what_if_simulation(WhatIfRequest(train_id=whatif_first_train, priority_boost=1), db=db)
        assert whatif["mode"] == "demo"
        assert whatif["is_demo"] is True
        assert whatif["is_simulation"] is True
    finally:
        db.close()
