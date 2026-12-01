"""
RAILCAST AI - Configuration Settings
"""

import os
from pathlib import Path
from typing import Optional

BASE_DIR = Path(__file__).resolve().parent.parent


def _load_dotenv_file(env_path: Path) -> None:
    """Load key=value pairs from a local .env file if not already set in os.environ."""
    if not env_path.is_file():
        return
    try:
        for raw_line in env_path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#") or "=" not in line:
                continue
            key, val = line.split("=", 1)
            key = key.strip()
            val = val.strip().strip('"').strip("'")
            if key and key not in os.environ:
                os.environ[key] = val
    except Exception:
        pass


_load_dotenv_file(BASE_DIR / ".env")


def validate_data_mode(mode: str) -> str:
    normalized = (mode or "").strip().lower()
    if normalized not in {"live", "demo"}:
        raise ValueError(
            f"Invalid DATA_MODE='{mode}'. Expected 'live' or 'demo'."
        )
    return normalized


class Settings:
    PROJECT_NAME: str = "RAILCAST AI"
    VERSION: str = "1.4.0"
    TAGLINE: str = "Predict the arrival. Anticipate the network."
    API_PREFIX: str = "/api/v1"

    # Explicit data mode: 'live' (default, fails closed) or 'demo' (synthetic simulator)
    DATA_MODE: str = validate_data_mode(os.getenv("DATA_MODE", "live"))

    # Staleness threshold for live observations in seconds (default: 300s / 5 min)
    LIVE_STALE_AFTER_SECONDS: int = int(os.getenv("LIVE_STALE_AFTER_SECONDS", "300"))

    # Optional external live railway feed configuration (none configured by default)
    LIVE_FEED_URL: Optional[str] = os.getenv("LIVE_FEED_URL", "").strip() or None
    LIVE_FEED_API_KEY: Optional[str] = os.getenv("LIVE_FEED_API_KEY", "").strip() or None
    LIVE_FEED_TIMEOUT_SECONDS: float = float(os.getenv("LIVE_FEED_TIMEOUT_SECONDS", "10.0"))
    LIVE_FEED_POLL_INTERVAL_SECONDS: int = int(os.getenv("LIVE_FEED_POLL_INTERVAL_SECONDS", "60"))
    LIVE_FEED_PROVIDER_NAME: str = os.getenv("LIVE_FEED_PROVIDER_NAME", "standard_rest").strip().lower()

    # Separate demo and live SQLite databases so untagged/demo rows never leak into live mode
    DATABASE_URL: str = os.getenv(
        "DATABASE_URL",
        f"sqlite:///{BASE_DIR / ('railcast_demo.db' if DATA_MODE == 'demo' else 'railcast_live.db')}",
    )

    DEBUG: bool = True
    MODEL_VERSION: str = "RAILCAST-GB-v1.4"
    SECRET_KEY: str = os.getenv("SECRET_KEY", "railcast-ai-dev-key")


settings = Settings()
