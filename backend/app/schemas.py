from pydantic import BaseModel, ConfigDict, Field


class WineFeatures(BaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "fixed_acidity": 7.4,
                "volatile_acidity": 0.7,
                "citric_acid": 0.0,
                "residual_sugar": 1.9,
                "chlorides": 0.076,
                "free_sulfur_dioxide": 11.0,
                "total_sulfur_dioxide": 34.0,
                "density": 0.99982,
                "pH": 3.51,
                "sulphates": 0.56,
                "alcohol": 9.4,
            }
        }
    )

    fixed_acidity: float = Field(..., description="Fixed acidity of the wine")
    volatile_acidity: float = Field(...,
                                    description="Volatile acidity of the wine")
    citric_acid: float = Field(...,
                               description="Citric acid content of the wine")
    residual_sugar: float = Field(...,
                                  description="Residual sugar content of the wine")
    chlorides: float = Field(..., description="Chloride content of the wine")
    free_sulfur_dioxide: float = Field(...,
                                       description="Free sulfur dioxide content of the wine")
    total_sulfur_dioxide: float = Field(
        ..., description="Total sulfur dioxide content of the wine")
    density: float = Field(..., description="Density of the wine")
    pH: float = Field(..., description="pH level of the wine")
    sulphates: float = Field(..., description="Sulphate content of the wine")
    alcohol: float = Field(..., description="Alcohol content of the wine")


class Probabilities(BaseModel):
    not_good: float = Field(...,
                            description="Probability of the wine is rated 5 or lower")
    good: float = Field(...,
                        description="Probability of the wine is rated 6 or higher")


class PredictionResponse(BaseModel):
    predicted_quality: int = Field(
        ..., description="1 = good (quality 6+), 0 = not good (quality 5 or lower)")
    label: str = Field(..., description='"Good" or "Not good"')
    confidence: float = Field(...,
                              description="Probability of the predicted class (0-1)")
    probabilities: Probabilities
    message: str
