"""
RAILCAST AI - Live Railway Feed Provider Adapter & Ingestion Engine

Provides a clean interface for external live railway data feeds.
Handles provider-specific HTTP communication, schema validation, rate limits,
provenance tagging, deduplication, and atomic persistence into the live database.

Keeps route handlers decoupled from provider-specific networking and formats.
Fails closed when the provider is unconfigured, unreachable, or returns invalid data.
"""

from abc import ABC, abstractmethod
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
import json
import logging
import urllib.request
import urllib.error
from pydantic import BaseModel, Field, ValidationError
from sqlalchemy.orm import Session

from app.config import settings
from app.models_db import StationDB, SectionDB, TrainDB, OperationalEventDB
from app.provenance import utc_now

logger = logging.getLogger("railcast.live_provider")


# ---------------------------------------------------------------------------
# Provider Ingestion Schemas (Validated Contracts)
# ---------------------------------------------------------------------------

class LiveStationItem(BaseModel):
    station_code: str = Field(..., min_length=1, max_length=10)
    station_name: str = Field(..., min_length=1, max_length=100)
    lat: float
    lon: float
    corridor: Optional[str] = "Main Line"
    platforms: Optional[int] = 4
    congestion_index: Optional[float] = 0.2


class LiveSectionItem(BaseModel):
    section_id: str = Field(..., min_length=1, max_length=50)
    from_station: str = Field(..., min_length=1, max_length=10)
    to_station: str = Field(..., min_length=1, max_length=10)
    distance_km: float = Field(..., gt=0.0)
    max_speed_kmh: Optional[int] = 110
    tracks: Optional[int] = 2
    base_capacity: Optional[int] = 60
    current_congestion: Optional[float] = 0.3
    weather: Optional[str] = "Clear"


class LiveTrainItem(BaseModel):
    train_id: str = Field(..., min_length=1, max_length=20)
    train_name: str = Field(..., min_length=1, max_length=100)
    train_type: Optional[str] = "Express"
    priority: Optional[int] = 2
    max_speed: Optional[int] = 110
    base_dwell_min: Optional[float] = 5.0
    recovery_factor: Optional[float] = 0.6
    route: List[str] = Field(..., min_length=1)


class LiveObservationItem(BaseModel):
    journey_id: str = Field(..., min_length=1, max_length=50)
    train_id: str = Field(..., min_length=1, max_length=20)
    train_name: Optional[str] = ""
    train_type: Optional[str] = "Express"
    priority: Optional[int] = 2
    station_code: str = Field(..., min_length=1, max_length=10)
    station_name: Optional[str] = ""
    sequence_idx: int = Field(..., ge=0)
    is_origin: Optional[bool] = False
    is_destination: Optional[bool] = False
    sched_arr: Optional[str] = None
    act_arr: Optional[str] = None
    arr_delay_min: float = 0.0
    sched_dep: Optional[str] = None
    act_dep: Optional[str] = None
    dep_delay_min: float = 0.0
    dwell_sched_min: Optional[float] = 5.0
    dwell_act_min: Optional[float] = 5.0
    dwell_impact_min: Optional[float] = 0.0
    section_id: Optional[str] = None
    section_congestion: Optional[float] = 0.3
    weather: Optional[str] = "Clear"
    preceding_conflict_min: Optional[float] = 0.0
    recovery_min: Optional[float] = 0.0
    distance_from_origin_km: Optional[float] = 0.0
    remaining_distance_km: Optional[float] = 0.0
    observed_at: datetime


class LiveFeedPayload(BaseModel):
    source_identifier: str = Field(..., min_length=1)
    feed_timestamp: datetime
    stations: Optional[List[LiveStationItem]] = None
    sections: Optional[List[LiveSectionItem]] = None
    trains: Optional[List[LiveTrainItem]] = None
    observations: List[LiveObservationItem] = Field(..., min_length=1)


class IngestionResult(BaseModel):
    success: bool
    status: str
    message: str
    records_ingested: int = 0
    records_skipped_duplicate: int = 0
    observed_at: Optional[datetime] = None
    ingested_at: Optional[datetime] = None
    source: str = "none"


# ---------------------------------------------------------------------------
# Provider Adapter Abstract Base Class
# ---------------------------------------------------------------------------

class BaseLiveRailwayProvider(ABC):
    """
    Abstract interface for live railway data providers.
    Decouples raw feed network protocol, authentication and schema from the core engine.
    """

    @abstractmethod
    def fetch_live_payload(self) -> Dict[str, Any]:
        """Fetch raw payload from external provider with authentication and timeout."""
        pass

    @abstractmethod
    def parse_and_validate(self, raw_data: Dict[str, Any]) -> LiveFeedPayload:
        """Validate raw provider data against strict Pydantic schemas."""
        pass


class StandardRestRailwayProvider(BaseLiveRailwayProvider):
    """
    Standard REST/HTTP adapter for verified authorized live feeds.
    Reads LIVE_FEED_URL and LIVE_FEED_API_KEY from Settings.
    """

    def __init__(
        self,
        feed_url: Optional[str] = None,
        api_key: Optional[str] = None,
        timeout_seconds: Optional[float] = None,
    ):
        self.feed_url = feed_url or settings.LIVE_FEED_URL
        self.api_key = api_key or settings.LIVE_FEED_API_KEY
        self.timeout = timeout_seconds or settings.LIVE_FEED_TIMEOUT_SECONDS

    def fetch_live_payload(self) -> Dict[str, Any]:
        if not self.feed_url:
            raise ValueError("No live railway feed URL configured (LIVE_FEED_URL is empty).")

        headers = {
            "User-Agent": "RAILCAST-AI-Live-Adapter/1.4",
            "Accept": "application/json",
        }
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
            headers["X-API-Key"] = self.api_key

        req = urllib.request.Request(self.feed_url, headers=headers, method="GET")
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as response:
                status_code = response.getcode()
                if status_code != 200:
                    raise RuntimeError(f"Provider returned non-200 HTTP status: {status_code}")
                content = response.read().decode("utf-8")
                return json.loads(content)
        except urllib.error.HTTPError as http_err:
            if http_err.code in (401, 403):
                raise PermissionError(f"Provider authentication failed (HTTP {http_err.code}). Check LIVE_FEED_API_KEY.")
            if http_err.code == 429:
                raise RuntimeError("Provider rate limit reached (HTTP 429). Ingestion backing off.")
            raise RuntimeError(f"Provider HTTP error {http_err.code}: {http_err.reason}")
        except urllib.error.URLError as url_err:
            raise TimeoutError(f"Provider connection timeout or unreachable: {url_err.reason}")
        except json.JSONDecodeError as json_err:
            raise ValueError(f"Provider response is not valid JSON: {json_err}")

    def parse_and_validate(self, raw_data: Dict[str, Any]) -> LiveFeedPayload:
        try:
            return LiveFeedPayload.model_validate(raw_data)
        except ValidationError as val_err:
            raise ValueError(f"Malformed live feed schema: {val_err.errors()}")


# ---------------------------------------------------------------------------
# Ingestion Service: Normalization, Deduplication, & Atomic Persistence
# ---------------------------------------------------------------------------

class LiveDataIngestionService:
    """
    Ingests validated live railway feed observations into the database.
    - Tags every record with data_origin='live'
    - Deduplicates observations using (train_id, journey_id, station_code, observed_at)
    - Records observation timestamp from provider + UTC ingestion timestamp
    - Completely prevents demo/synthetic data from entering live tables
    """

    def __init__(self, provider: Optional[BaseLiveRailwayProvider] = None):
        self.provider = provider or StandardRestRailwayProvider()

    def process_and_persist(self, payload: LiveFeedPayload, db: Session) -> IngestionResult:
        ingestion_time = utc_now()
        source_id = payload.source_identifier
        ingested_count = 0
        skipped_count = 0
        latest_obs: Optional[datetime] = None

        try:
            # 1. Upsert Stations if provided
            if payload.stations:
                for stn in payload.stations:
                    existing_stn = (
                        db.query(StationDB)
                        .filter(StationDB.code == stn.station_code, StationDB.data_origin == "live")
                        .first()
                    )
                    if existing_stn:
                        existing_stn.name = stn.station_name
                        existing_stn.lat = stn.lat
                        existing_stn.lon = stn.lon
                        existing_stn.corridor = stn.corridor
                        existing_stn.platforms = stn.platforms or 4
                        existing_stn.congestion_index = stn.congestion_index or 0.2
                        existing_stn.observed_at = payload.feed_timestamp
                        existing_stn.data_source = source_id
                    else:
                        db.add(StationDB(
                            code=stn.station_code,
                            name=stn.station_name,
                            lat=stn.lat,
                            lon=stn.lon,
                            corridor=stn.corridor,
                            platforms=stn.platforms or 4,
                            congestion_index=stn.congestion_index or 0.2,
                            data_origin="live",
                            data_source=source_id,
                            observed_at=payload.feed_timestamp,
                            generated_at=ingestion_time,
                        ))

            # 2. Upsert Sections if provided
            if payload.sections:
                for sec in payload.sections:
                    existing_sec = (
                        db.query(SectionDB)
                        .filter(SectionDB.section_id == sec.section_id, SectionDB.data_origin == "live")
                        .first()
                    )
                    if existing_sec:
                        existing_sec.from_station = sec.from_station
                        existing_sec.to_station = sec.to_station
                        existing_sec.distance_km = sec.distance_km
                        existing_sec.max_speed_kmh = sec.max_speed_kmh or 110
                        existing_sec.tracks = sec.tracks or 2
                        existing_sec.base_capacity = sec.base_capacity or 60
                        existing_sec.current_congestion = sec.current_congestion or 0.3
                        existing_sec.weather = sec.weather or "Clear"
                        existing_sec.observed_at = payload.feed_timestamp
                        existing_sec.data_source = source_id
                    else:
                        db.add(SectionDB(
                            section_id=sec.section_id,
                            from_station=sec.from_station,
                            to_station=sec.to_station,
                            distance_km=sec.distance_km,
                            max_speed_kmh=sec.max_speed_kmh or 110,
                            tracks=sec.tracks or 2,
                            base_capacity=sec.base_capacity or 60,
                            current_congestion=sec.current_congestion or 0.3,
                            weather=sec.weather or "Clear",
                            data_origin="live",
                            data_source=source_id,
                            observed_at=payload.feed_timestamp,
                            generated_at=ingestion_time,
                        ))

            # 3. Upsert Trains if provided
            if payload.trains:
                for tr in payload.trains:
                    existing_tr = (
                        db.query(TrainDB)
                        .filter(TrainDB.train_id == tr.train_id, TrainDB.data_origin == "live")
                        .first()
                    )
                    if existing_tr:
                        existing_tr.train_name = tr.train_name
                        existing_tr.train_type = tr.train_type or "Express"
                        existing_tr.priority = tr.priority or 2
                        existing_tr.max_speed = tr.max_speed or 110
                        existing_tr.base_dwell_min = tr.base_dwell_min or 5.0
                        existing_tr.recovery_factor = tr.recovery_factor or 0.6
                        existing_tr.route_json = json.dumps(tr.route)
                        existing_tr.observed_at = payload.feed_timestamp
                        existing_tr.data_source = source_id
                    else:
                        db.add(TrainDB(
                            train_id=tr.train_id,
                            train_name=tr.train_name,
                            train_type=tr.train_type or "Express",
                            priority=tr.priority or 2,
                            max_speed=tr.max_speed or 110,
                            base_dwell_min=tr.base_dwell_min or 5.0,
                            recovery_factor=tr.recovery_factor or 0.6,
                            route_json=json.dumps(tr.route),
                            data_origin="live",
                            data_source=source_id,
                            observed_at=payload.feed_timestamp,
                            generated_at=ingestion_time,
                        ))

            # 4. Ingest & Deduplicate Operational Observations
            for obs in payload.observations:
                obs_time = obs.observed_at.replace(tzinfo=None) if obs.observed_at.tzinfo else obs.observed_at
                if latest_obs is None or obs_time > latest_obs:
                    latest_obs = obs_time

                # Check for exact duplicate observation
                dup = (
                    db.query(OperationalEventDB)
                    .filter(
                        OperationalEventDB.train_id == obs.train_id,
                        OperationalEventDB.journey_id == obs.journey_id,
                        OperationalEventDB.station_code == obs.station_code,
                        OperationalEventDB.observed_at == obs_time,
                        OperationalEventDB.data_origin == "live",
                    )
                    .first()
                )
                if dup:
                    skipped_count += 1
                    continue

                db.add(OperationalEventDB(
                    journey_id=obs.journey_id,
                    train_id=obs.train_id,
                    train_name=obs.train_name or f"Train {obs.train_id}",
                    train_type=obs.train_type or "Express",
                    priority=obs.priority or 2,
                    station_code=obs.station_code,
                    station_name=obs.station_name or obs.station_code,
                    sequence_idx=obs.sequence_idx,
                    is_origin=obs.is_origin or False,
                    is_destination=obs.is_destination or False,
                    sched_arr=obs.sched_arr,
                    act_arr=obs.act_arr,
                    arr_delay_min=obs.arr_delay_min,
                    sched_dep=obs.sched_dep,
                    act_dep=obs.act_dep,
                    dep_delay_min=obs.dep_delay_min,
                    dwell_sched_min=obs.dwell_sched_min,
                    dwell_act_min=obs.dwell_act_min,
                    dwell_impact_min=obs.dwell_impact_min,
                    section_id=obs.section_id,
                    section_congestion=obs.section_congestion or 0.3,
                    weather=obs.weather or "Clear",
                    preceding_conflict_min=obs.preceding_conflict_min or 0.0,
                    recovery_min=obs.recovery_min or 0.0,
                    distance_from_origin_km=obs.distance_from_origin_km or 0.0,
                    remaining_distance_km=obs.remaining_distance_km or 0.0,
                    data_origin="live",
                    data_source=source_id,
                    observed_at=obs_time,
                    generated_at=ingestion_time,
                ))
                ingested_count += 1

            db.commit()
            return IngestionResult(
                success=True,
                status="success",
                message=f"Successfully ingested {ingested_count} observations from {source_id} ({skipped_count} skipped duplicates).",
                records_ingested=ingested_count,
                records_skipped_duplicate=skipped_count,
                observed_at=latest_obs,
                ingested_at=ingestion_time,
                source=source_id,
            )
        except Exception as e:
            db.rollback()
            logger.error(f"Ingestion failed and was rolled back: {e}")
            return IngestionResult(
                success=False,
                status="error",
                message=f"Database ingestion error: {e}",
                records_ingested=0,
                records_skipped_duplicate=0,
                observed_at=None,
                ingested_at=ingestion_time,
                source=source_id,
            )

    def run_ingestion_cycle(self, db: Session) -> IngestionResult:
        """
        Executes a single fetch-validate-persist cycle with proper error boundary.
        """
        try:
            raw_data = self.provider.fetch_live_payload()
        except PermissionError as e:
            return IngestionResult(
                success=False,
                status="auth_error",
                message=str(e),
                source=getattr(self.provider, "feed_url", "none") or "none",
            )
        except (TimeoutError, urllib.error.URLError) as e:
            return IngestionResult(
                success=False,
                status="timeout",
                message=str(e),
                source=getattr(self.provider, "feed_url", "none") or "none",
            )
        except Exception as e:
            return IngestionResult(
                success=False,
                status="fetch_error",
                message=str(e),
                source=getattr(self.provider, "feed_url", "none") or "none",
            )

        try:
            validated_payload = self.provider.parse_and_validate(raw_data)
        except ValueError as e:
            return IngestionResult(
                success=False,
                status="validation_error",
                message=str(e),
                source=raw_data.get("source_identifier", "unvalidated"),
            )

        return self.process_and_persist(validated_payload, db)
