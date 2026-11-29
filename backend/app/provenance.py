"""
RAILCAST AI - Provenance & Data Status Utilities
Tracks whether data is live, demo, or unknown, and evaluates live freshness.
"""

from datetime import datetime, timezone
from typing import Any, Dict, Optional, Tuple
from app.config import settings


def utc_now() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


def to_iso_utc(dt: Optional[datetime]) -> Optional[str]:
    if dt is None:
        return None
    if dt.tzinfo is None:
        return dt.isoformat() + "Z"
    return dt.astimezone(timezone.utc).isoformat().replace("+00:00", "Z")


def evaluate_live_freshness(
    observed_at: Optional[datetime],
    now: Optional[datetime] = None,
    stale_after_seconds: Optional[int] = None,
) -> Tuple[str, Optional[float], Optional[str]]:
    """
    Evaluate whether a live observation timestamp is 'available', 'stale', or 'unavailable'.
    Returns (status, age_seconds, reason).
    """
    if observed_at is None:
        if not settings.LIVE_FEED_URL:
            return (
                "unavailable",
                None,
                "No live railway feed is configured (LIVE_FEED_URL is unset) and no live observations are available. Set DATA_MODE=demo to use the synthetic simulator.",
            )
        return (
            "unavailable",
            None,
            "No live railway observations have been received yet.",
        )

    ref_now = now or utc_now()
    obs_naive = observed_at.replace(tzinfo=None) if observed_at.tzinfo else observed_at
    age_seconds = max(0.0, round((ref_now - obs_naive).total_seconds(), 1))
    threshold = stale_after_seconds if stale_after_seconds is not None else settings.LIVE_STALE_AFTER_SECONDS

    if age_seconds > threshold:
        return (
            "stale",
            age_seconds,
            f"Latest live observation is {int(age_seconds)}s old (observed at {to_iso_utc(obs_naive)}), exceeding the {threshold}s freshness threshold.",
        )

    return ("available", age_seconds, None)


def build_provenance(
    *,
    mode: Optional[str] = None,
    status: str = "available",
    data_origin: Optional[str] = None,
    data_source: Optional[str] = None,
    observed_at: Optional[datetime] = None,
    generated_at: Optional[datetime] = None,
    age_seconds: Optional[float] = None,
    reason: Optional[str] = None,
) -> Dict[str, Any]:
    active_mode = mode or settings.DATA_MODE
    is_demo = active_mode == "demo"

    if data_origin is None:
        data_origin = "demo" if is_demo else ("live" if status in {"available", "stale"} else "unknown")

    if data_source is None:
        if is_demo:
            data_source = "synthetic simulator"
        elif status in {"available", "stale"}:
            data_source = settings.LIVE_FEED_URL or "live railway feed"
        else:
            data_source = "none (no live feed configured)" if not settings.LIVE_FEED_URL else "live railway feed (no data)"

    return {
        "mode": active_mode,
        "status": status,
        "is_demo": is_demo,
        "data_origin": data_origin,
        "data_source": data_source,
        "observed_at": to_iso_utc(observed_at),
        "generated_at": to_iso_utc(generated_at),
        "age_seconds": age_seconds,
        "stale_after_seconds": settings.LIVE_STALE_AFTER_SECONDS,
        "reason": reason,
    }
