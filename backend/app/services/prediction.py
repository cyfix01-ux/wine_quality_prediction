"""Model loading and prediction logic."""
import warnings
from functools import lru_cache
from pathlib import Path

import joblib
import numpy as np

from app.schemas import WineFeatures

# Resolve the model relative to this file (NOT the working directory) so it
# loads the same way under `uvicorn`, pytest and Vercel's serverless runtime.
MODEL_PATH = Path(__file__).resolve().parent.parent / \
    "models" / "wine_quality_model.pkl"

LABELS = {0: "Not good", 1: "Good"}


@lru_cache(maxsize=1)
def get_model():
    """Load the trained model once and reuse it for every request."""
    return joblib.load(MODEL_PATH)


@lru_cache(maxsize=1)
def get_feature_order() -> tuple[str, ...]:
    """Schema field names in the exact column order the model was trained on."""
    model = get_model()
    # Trained on a DataFrame with columns like "fixed acidity" -> fixed_acidity
    order = tuple(name.replace(" ", "_") for name in model.feature_names_in_)
    missing = [name for name in order if name not in WineFeatures.model_fields]
    if missing:
        raise RuntimeError(
            f"Model expects features missing from the schema: {missing}")
    return order


def predict_wine_quality(features: WineFeatures) -> dict:
    model = get_model()
    row = [getattr(features, name) for name in get_feature_order()]
    data = np.array([row], dtype=float)

    with warnings.catch_warnings():
        # The model was fitted on a named DataFrame; we pass a plain array in
        # the same column order, so sklearn's feature-name warning is noise.
        warnings.filterwarnings(
            "ignore", message="X does not have valid feature names")
        proba = model.predict_proba(data)[0]

    classes = [int(c) for c in model.classes_]
    p_by_class = {c: float(p) for c, p in zip(classes, proba)}
    p_good = p_by_class.get(1, 0.0)
    p_not_good = p_by_class.get(0, 0.0)

    predicted = 1 if p_good >= p_not_good else 0
    return {
        "predicted_quality": predicted,
        "label": LABELS[predicted],
        "confidence": round(max(p_good, p_not_good), 4),
        "probabilities": {
            "not_good": round(p_not_good, 4),
            "good": round(p_good, 4),
        },
    }
