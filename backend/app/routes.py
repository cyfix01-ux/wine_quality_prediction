# create the routes model api
"""API routes for the model services."""
from fastapi import APIRouter, HTTPException

from app.schemas import PredictionResponse, WineFeatures
from app.services.prediction import predict_wine_quality


router = APIRouter(
    tags=["Models"],
)


@router.post("/predict", response_model=PredictionResponse)
def predict(features: WineFeatures):
    """Predict whether the red wine is good (quality 6+) from 11 lab measurements."""
    try:
        result = predict_wine_quality(features)
    except Exception as exc:  # model missing / corrupt, sklearn mismatch, ...
        raise HTTPException(
            status_code=500, detail=f"Prediction failed: {exc}") from exc
    return {**result, "message": "prediction successful!"}
