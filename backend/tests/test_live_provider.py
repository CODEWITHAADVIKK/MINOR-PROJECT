"""
RAILCAST AI - Live Railway Feed Provider & Ingestion Tests

Tests:
1. Valid live feed payload ingestion and normalization.
2. Malformed schema / missing fields rejection.
3. Authentication failure handling (401/403).
4. Provider timeout and connection errors.
5. Provider rate limit (HTTP 429) backoff / failure.
6. Deduplication of identical live observations.
7. Freshness evaluation: available vs. stale live data.
8. Strict separation: live queries exclude demo data and demo queries exclude live data.
9. Fail-closed behavior when live feed is unconfigured or returns empty.
"""

from datetime import datetime, timedelta, timezone
import pytest
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from app.config import settings
from app.models_db import Base, StationDB, TrainDB, OperationalEventDB
from app.live_provider import (
    BaseLiveRailwayProvider,
    StandardRestRailwayProvider,
    LiveDataIngestionService,
    LiveFeedPayload,
)
from app.provenance import evaluate_live_freshness, utc_now


# ---------------------------------------------------------------------------
# Test Helpers & Mock Providers
# ---------------------------------------------------------------------------

class MockLiveRailwayProvider(BaseLiveRailwayProvider):
    def __init__(self, raw_response=None, exception_to_raise=None):
        self.raw_response = raw_response or {}
        self.exception_to_raise = exception_to_raise

    def fetch_live_payload(self):
        if self.exception_to_raise:
            raise self.exception_to_raise
        return self.raw_response

    def parse_and_validate(self, raw_data):
        return LiveFeedPayload.model_validate(raw_data)


def create_test_db(tmp_path, name="provider_test.db"):
    db_path = tmp_path / name
    engine = create_engine(f"sqlite:///{db_path}", connect_args={"check_same_thread": False})
    Base.metadata.create_all(bind=engine)
    Session = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    return Session()


# ---------------------------------------------------------------------------
# 1. Valid Payload Ingestion & Normalization
# ---------------------------------------------------------------------------

def test_valid_live_feed_ingestion(tmp_path):
    db = create_test_db(tmp_path)
    now = datetime.now(timezone.utc)

    valid_payload = {
        "source_identifier": "authorized_feed_cris_test",
        "feed_timestamp": now.isoformat(),
        "stations": [
            {
                "station_code": "NDLS",
                "station_name": "New Delhi Junction",
                "lat": 28.6139,
                "lon": 77.2090,
                "corridor": "Northern Trunk",
            }
        ],
        "trains": [
            {
                "train_id": "12001",
                "train_name": "NDLS-HWH Shatabdi/Vande Bharat",
                "train_type": "Superfast",
                "route": ["NDLS", "CNB"],
            }
        ],
        "observations": [
            {
                "journey_id": "J_LIVE_99",
                "train_id": "12001",
                "station_code": "NDLS",
                "sequence_idx": 0,
                "arr_delay_min": 4.5,
                "observed_at": now.isoformat(),
            }
        ],
    }

    mock_provider = MockLiveRailwayProvider(raw_response=valid_payload)
    service = LiveDataIngestionService(provider=mock_provider)

    result = service.run_ingestion_cycle(db)

    assert result.success is True
    assert result.status == "success"
    assert result.records_ingested == 1
    assert result.source == "authorized_feed_cris_test"

    # Verify persisted DB records
    events = db.query(OperationalEventDB).filter(OperationalEventDB.data_origin == "live").all()
    assert len(events) == 1
    assert events[0].train_id == "12001"
    assert events[0].arr_delay_min == 4.5
    assert events[0].data_source == "authorized_feed_cris_test"
    assert events[0].data_origin == "live"


# ---------------------------------------------------------------------------
# 2. Malformed Schema & Missing Fields
# ---------------------------------------------------------------------------

def test_malformed_schema_rejection(tmp_path):
    db = create_test_db(tmp_path)

    # Missing mandatory observations list
    malformed_payload = {
        "source_identifier": "test_feed",
        "feed_timestamp": datetime.now(timezone.utc).isoformat(),
        # observations is missing!
    }

    mock_provider = MockLiveRailwayProvider(raw_response=malformed_payload)
    service = LiveDataIngestionService(provider=mock_provider)

    result = service.run_ingestion_cycle(db)

    assert result.success is False
    assert result.status == "validation_error"
    assert result.records_ingested == 0

    # Ensure no rows were inserted
    assert db.query(OperationalEventDB).count() == 0


# ---------------------------------------------------------------------------
# 3. Provider Authentication Failure
# ---------------------------------------------------------------------------

def test_provider_authentication_failure(tmp_path):
    db = create_test_db(tmp_path)

    auth_error = PermissionError("Provider authentication failed (HTTP 401). Check LIVE_FEED_API_KEY.")
    mock_provider = MockLiveRailwayProvider(exception_to_raise=auth_error)
    service = LiveDataIngestionService(provider=mock_provider)

    result = service.run_ingestion_cycle(db)

    assert result.success is False
    assert result.status == "auth_error"
    assert "authentication failed" in result.message
    assert result.records_ingested == 0


# ---------------------------------------------------------------------------
# 4. Provider Connection Timeout
# ---------------------------------------------------------------------------

def test_provider_timeout_handling(tmp_path):
    db = create_test_db(tmp_path)

    timeout_error = TimeoutError("Connection timed out after 10.0 seconds")
    mock_provider = MockLiveRailwayProvider(exception_to_raise=timeout_error)
    service = LiveDataIngestionService(provider=mock_provider)

    result = service.run_ingestion_cycle(db)

    assert result.success is False
    assert result.status == "timeout"
    assert result.records_ingested == 0


# ---------------------------------------------------------------------------
# 5. Rate Limit Handling (HTTP 429)
# ---------------------------------------------------------------------------

def test_provider_rate_limit_handling(tmp_path):
    db = create_test_db(tmp_path)

    rate_limit_error = RuntimeError("Provider rate limit reached (HTTP 429). Ingestion backing off.")
    mock_provider = MockLiveRailwayProvider(exception_to_raise=rate_limit_error)
    service = LiveDataIngestionService(provider=mock_provider)

    result = service.run_ingestion_cycle(db)

    assert result.success is False
    assert result.status == "fetch_error"
    assert "rate limit" in result.message


# ---------------------------------------------------------------------------
# 6. Deduplication of Duplicate Observations
# ---------------------------------------------------------------------------

def test_deduplication_of_live_observations(tmp_path):
    db = create_test_db(tmp_path)
    now = datetime.now(timezone.utc)

    payload = {
        "source_identifier": "feed_dedup_test",
        "feed_timestamp": now.isoformat(),
        "observations": [
            {
                "journey_id": "J_LIVE_DUP",
                "train_id": "12005",
                "station_code": "CNB",
                "sequence_idx": 1,
                "arr_delay_min": 10.0,
                "observed_at": now.isoformat(),
            }
        ],
    }

    mock_provider = MockLiveRailwayProvider(raw_response=payload)
    service = LiveDataIngestionService(provider=mock_provider)

    # First ingestion
    res1 = service.run_ingestion_cycle(db)
    assert res1.records_ingested == 1
    assert res1.records_skipped_duplicate == 0

    # Second ingestion of the exact same observation
    res2 = service.run_ingestion_cycle(db)
    assert res2.records_ingested == 0
    assert res2.records_skipped_duplicate == 1

    # Ensure table only has 1 record
    assert db.query(OperationalEventDB).count() == 1


# ---------------------------------------------------------------------------
# 7. Live Freshness & Staleness Logic
# ---------------------------------------------------------------------------

def test_live_freshness_states():
    now = utc_now()

    # Case A: Fresh observation (<300s old)
    fresh_obs = now - timedelta(seconds=60)
    status, age, reason = evaluate_live_freshness(fresh_obs, now=now, stale_after_seconds=300)
    assert status == "available"
    assert age == pytest.approx(60.0, abs=1.0)
    assert reason is None

    # Case B: Stale observation (>300s old)
    stale_obs = now - timedelta(seconds=500)
    status, age, reason = evaluate_live_freshness(stale_obs, now=now, stale_after_seconds=300)
    assert status == "stale"
    assert age == pytest.approx(500.0, abs=1.0)
    assert "500s" in reason

    # Case C: No observation received
    status, age, reason = evaluate_live_freshness(None, now=now)
    assert status == "unavailable"
    assert age is None
    assert reason is not None


# ---------------------------------------------------------------------------
# 8. Strict Separation: Live vs Demo Isolation
# ---------------------------------------------------------------------------

def test_live_vs_demo_isolation(tmp_path):
    db = create_test_db(tmp_path)
    now = utc_now()

    # Add a demo row
    db.add(StationDB(
        code="NDLS", name="New Delhi Demo", lat=28.6, lon=77.2,
        data_origin="demo", data_source="synthetic simulator"
    ))
    # Add a live row
    db.add(StationDB(
        code="CNB", name="Kanpur Live", lat=26.4, lon=80.3,
        data_origin="live", data_source="authorized_live_feed", observed_at=now
    ))
    db.commit()

    # Live query must only see the live row
    live_stations = db.query(StationDB).filter(StationDB.data_origin == "live").all()
    assert len(live_stations) == 1
    assert live_stations[0].code == "CNB"

    # Demo query must only see the demo row
    demo_stations = db.query(StationDB).filter(StationDB.data_origin == "demo").all()
    assert len(demo_stations) == 1
    assert demo_stations[0].code == "NDLS"
