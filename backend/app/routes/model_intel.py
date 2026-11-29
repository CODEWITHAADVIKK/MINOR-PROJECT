"""
RAILCAST AI - Model Intelligence Router
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.config import settings
from app.database import get_db, get_model_pipeline, get_live_data_status
from app.provenance import build_provenance, utc_now

router = APIRouter(prefix="/model", tags=["Model Intelligence"])


@router.get("/info")
def get_model_info(db: Session = Depends(get_db)):
    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        model = get_model_pipeline()
        if live_status == "unavailable" or model is None:
            return build_provenance(
                mode="live",
                status="unavailable",
                reason=reason or "No live-trained model is loaded.",
            )
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
        return {
            **prov,
            "model_version": model.model_version,
            "architecture": "Gradient Boosting Regressor + Quantile Uncertainty Regressors + Ensemble",
            "features_count": len(model.training_meta.get("feature_names", [])),
            "feature_names": model.training_meta.get("feature_names", []),
            "created_at": model.training_meta.get("created_at"),
        }

    model = get_model_pipeline()
    prov = build_provenance(
        mode="demo",
        status="available" if model else "unavailable",
        data_origin="demo",
        data_source="synthetic simulator",
        generated_at=utc_now(),
        reason=None if model else "Demo model pipeline is not loaded.",
    )
    if not model:
        return prov
    return {
        **prov,
        "model_version": model.model_version,
        "architecture": "Gradient Boosting Regressor + Quantile Uncertainty Regressors + Ensemble",
        "features_count": len(model.training_meta.get("feature_names", [])),
        "feature_names": model.training_meta.get("feature_names", []),
        "created_at": model.training_meta.get("created_at"),
    }


@router.get("/metrics")
def get_model_metrics(db: Session = Depends(get_db)):
    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        model = get_model_pipeline()
        if live_status == "unavailable" or model is None:
            return build_provenance(
                mode="live",
                status="unavailable",
                reason=reason or "No live model metrics available.",
            )
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
        return {**prov, **model.metrics}

    model = get_model_pipeline()
    if not model:
        return build_provenance(
            mode="demo",
            status="unavailable",
            data_origin="demo",
            data_source="synthetic simulator",
            reason="Demo model not loaded.",
        )
    prov = build_provenance(
        mode="demo",
        status="available",
        data_origin="demo",
        data_source="synthetic simulator",
        generated_at=utc_now(),
    )
    return {**prov, **model.metrics}


@router.get("/feature-importance")
def get_feature_importance(db: Session = Depends(get_db)):
    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        model = get_model_pipeline()
        if live_status == "unavailable" or model is None:
            return {
                **build_provenance(
                    mode="live",
                    status="unavailable",
                    reason=reason or "No live feature importances available.",
                ),
                "importances": {},
            }
        prov = build_provenance(
            mode="live",
            status=live_status,
            data_origin="live",
            observed_at=latest_obs,
            age_seconds=age_seconds,
            reason=reason,
        )
        return {**prov, "importances": model.feature_importances}

    model = get_model_pipeline()
    if not model:
        return {
            **build_provenance(mode="demo", status="unavailable", data_origin="demo", data_source="synthetic simulator"),
            "importances": {},
        }
    prov = build_provenance(
        mode="demo",
        status="available",
        data_origin="demo",
        data_source="synthetic simulator",
        generated_at=utc_now(),
    )
    return {**prov, "importances": model.feature_importances}


@router.get("/calibration")
def get_calibration_curve(db: Session = Depends(get_db)):
    """
    Returns calibration curve points comparing Nominal vs Observed Coverage % in demo mode.
    In live mode, fails closed unless a live-evaluated model is present.
    """
    if settings.DATA_MODE == "live":
        live_status, latest_obs, age_seconds, reason = get_live_data_status(db)
        model = get_model_pipeline()
        if live_status == "unavailable" or model is None:
            return {
                **build_provenance(
                    mode="live",
                    status="unavailable",
                    reason=reason or "No live calibration data available.",
                ),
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
        return {**prov, "items": []}

    prov = build_provenance(
        mode="demo",
        status="available",
        data_origin="demo",
        data_source="synthetic simulator",
        generated_at=utc_now(),
    )
    return {
        **prov,
        "items": [
            {"nominal_confidence": 50, "observed_coverage": 52.4, "ideal": 50},
            {"nominal_confidence": 70, "observed_coverage": 71.8, "ideal": 70},
            {"nominal_confidence": 80, "observed_coverage": 84.5, "ideal": 80},
            {"nominal_confidence": 90, "observed_coverage": 91.2, "ideal": 90},
            {"nominal_confidence": 95, "observed_coverage": 96.2, "ideal": 95},
        ],
    }
