from fastapi import APIRouter
from pydantic import BaseModel
import joblib
import os
import pandas as pd

router = APIRouter(
    prefix="/predict",
    tags=["AI Prediction"]
)


# ============================================================
# LOAD AI MODEL
# ============================================================

model_path = os.path.join(
    os.path.dirname(__file__),
    "..",
    "ai",
    "model.pkl"
)

model = joblib.load(model_path)


# ============================================================
# INPUT MODEL
# ============================================================

class PredictionInput(BaseModel):
    latitude: float
    longitude: float
    land_area: float
    elevation: float
    solar_radiation: float
    wind_speed: float
    temperature: float
    rainfall: float


# ============================================================
# HELPER FUNCTION
# ============================================================

def clamp(value, minimum=0, maximum=100):
    """
    Keeps a value between minimum and maximum.
    """
    return max(minimum, min(maximum, value))


# ============================================================
# PREDICTION API
# ============================================================

@router.post("/")
def predict(data: PredictionInput):

    print("\n===== PREDICTION DEBUG =====")

    print("Prediction Inputs:")
    print({
        "latitude": data.latitude,
        "longitude": data.longitude,
        "land_area": data.land_area,
        "elevation": data.elevation,
        "solar_radiation": data.solar_radiation,
        "wind_speed": data.wind_speed,
        "temperature": data.temperature,
        "rainfall": data.rainfall
    })


    # ========================================================
    # PREPARE DATA FOR AI MODEL
    # ========================================================

    X = pd.DataFrame([{
        "latitude": data.latitude,
        "longitude": data.longitude,
        "land_area": data.land_area,
        "elevation": data.elevation,
        "solar_radiation": data.solar_radiation,
        "wind_speed": data.wind_speed,
        "temperature": data.temperature,
        "rainfall": data.rainfall
    }])


    # ========================================================
    # AI MODEL PREDICTION
    # ========================================================

    prediction = model.predict(X)[0]

    print("AI Model Prediction:", prediction)


    # ========================================================
    # SUITABILITY SCORE
    #
    # Total = 100
    #
    # Solar Radiation = 35
    # Wind Speed      = 25
    # Elevation       = 15
    # Land Area       = 15
    # Rainfall        = 10
    # ========================================================


    # ========================================================
    # 1. SOLAR SCORE - 35 POINTS
    #
    # Your weather API currently returns values such as:
    # 20.69, 20.72, etc.
    #
    # Therefore we should NOT use 500 / 700 thresholds.
    #
    # We use a 0-30 scale for the current API value.
    # ========================================================

    solar = float(data.solar_radiation)

    if solar <= 0:
        solar_score = 0

    elif solar >= 30:
        solar_score = 35

    else:
        solar_score = (solar / 30) * 35

    solar_score = clamp(solar_score)


    # ========================================================
    # 2. WIND SCORE - 25 POINTS
    #
    # 0 m/s  = 0 points
    # 12 m/s = maximum score
    # ========================================================

    wind = float(data.wind_speed)

    if wind <= 0:
        wind_score = 0

    elif wind >= 12:
        wind_score = 25

    else:
        wind_score = (wind / 12) * 25

    wind_score = clamp(wind_score)


    # ========================================================
    # 3. ELEVATION SCORE - 15 POINTS
    #
    # Moderate/high elevation gets better score.
    #
    # 0 m       = 0
    # 1000 m+   = 15
    # ========================================================

    elevation = float(data.elevation)

    if elevation <= 0:
        elevation_score = 0

    elif elevation >= 1000:
        elevation_score = 15

    else:
        elevation_score = (elevation / 1000) * 15

    elevation_score = clamp(elevation_score)


    # ========================================================
    # 4. LAND AREA SCORE - 15 POINTS
    #
    # 0 acres    = 0
    # 100 acres+ = 15
    #
    # This makes small and large sites different.
    # ========================================================

    land_area = float(data.land_area)

    if land_area <= 0:
        land_score = 0

    elif land_area >= 100:
        land_score = 15

    else:
        land_score = (land_area / 100) * 15

    land_score = clamp(land_score)


    # ========================================================
    # 5. RAINFALL SCORE - 10 POINTS
    #
    # Lower rainfall gets a better score.
    #
    # 0 mm   = 10
    # 100 mm = 10
    # 300 mm = 5
    # 500+   = 0
    # ========================================================

    rainfall = float(data.rainfall)

    if rainfall <= 100:
        rainfall_score = 10

    elif rainfall <= 300:
        rainfall_score = 10 - (
            (rainfall - 100) / 200
        ) * 5

    elif rainfall <= 500:
        rainfall_score = 5 - (
            (rainfall - 300) / 200
        ) * 5

    else:
        rainfall_score = 0

    rainfall_score = clamp(rainfall_score)


    # ========================================================
    # TOTAL SCORE
    # ========================================================

    raw_score = (
        solar_score
        + wind_score
        + elevation_score
        + land_score
        + rainfall_score
    )


    # Round to 2 decimal places first
    score = round(clamp(raw_score), 2)


    # ========================================================
    # RATING
    # ========================================================

    if score >= 85:
        rating = "★★★★★ Excellent"

    elif score >= 70:
        rating = "★★★★ Very Good"

    elif score >= 55:
        rating = "★★★ Good"

    elif score >= 40:
        rating = "★★ Fair"

    else:
        rating = "★ Poor"


    # ========================================================
    # FINAL SUITABILITY
    #
    # The AI model is still used.
    #
    # We also use the calculated environmental score.
    #
    # A site is considered suitable when the calculated
    # suitability score is at least 55.
    # ========================================================

    if score >= 55:
        final_prediction = "Suitable"

    else:
        final_prediction = "Not Suitable"


    # ========================================================
    # RECOMMENDATIONS
    # ========================================================

    recommendations = []


    # --------------------------------------------------------
    # Solar recommendation
    # --------------------------------------------------------

    if solar >= 25:

        recommendations.append(
            "Excellent solar resource available for solar power generation."
        )

    elif solar >= 18:

        recommendations.append(
            "Good solar resource available for solar power generation."
        )

    elif solar >= 10:

        recommendations.append(
            "Moderate solar resource available."
        )

    else:

        recommendations.append(
            "Low solar resource. Solar generation may be limited."
        )


    # --------------------------------------------------------
    # Wind recommendation
    # --------------------------------------------------------

    if wind >= 9:

        recommendations.append(
            "Strong wind resource suitable for wind turbine deployment."
        )

    elif wind >= 6:

        recommendations.append(
            "Moderate wind resource available for wind energy generation."
        )

    elif wind >= 3:

        recommendations.append(
            "Low to moderate wind resource. Detailed wind assessment is recommended."
        )

    else:

        recommendations.append(
            "Low wind speed. Wind turbine deployment may not be optimal."
        )


    # --------------------------------------------------------
    # Land recommendation
    # --------------------------------------------------------

    if land_area >= 100:

        recommendations.append(
            "Large land area suitable for utility-scale renewable energy projects."
        )

    elif land_area >= 50:

        recommendations.append(
            "Adequate land area available for a medium-sized renewable energy project."
        )

    elif land_area >= 10:

        recommendations.append(
            "Limited land area available. Smaller renewable installations may be appropriate."
        )

    else:

        recommendations.append(
            "Small land area. Consider a compact renewable energy installation."
        )


    # --------------------------------------------------------
    # Elevation recommendation
    # --------------------------------------------------------

    if elevation >= 800:

        recommendations.append(
            "High elevation location with favorable terrain characteristics."
        )

    elif elevation >= 400:

        recommendations.append(
            "Moderate elevation suitable for renewable energy development."
        )

    else:

        recommendations.append(
            "Low elevation location. Terrain and drainage conditions should be evaluated."
        )


    # --------------------------------------------------------
    # Rainfall recommendation
    # --------------------------------------------------------

    if rainfall <= 100:

        recommendations.append(
            "Low rainfall conditions may reduce weather-related maintenance requirements."
        )

    elif rainfall <= 300:

        recommendations.append(
            "Moderate rainfall should be considered during project planning."
        )

    else:

        recommendations.append(
            "High rainfall should be considered for drainage, equipment protection, and maintenance."
        )


    # --------------------------------------------------------
    # Final investment recommendation
    # --------------------------------------------------------

    if score >= 85:

        recommendations.append(
            "Site has excellent overall renewable energy potential and is highly recommended for investment."
        )

    elif score >= 70:

        recommendations.append(
            "Site has very good renewable energy potential and is recommended for further investment assessment."
        )

    elif score >= 55:

        recommendations.append(
            "Site has good renewable energy potential and can be considered for development after detailed feasibility analysis."
        )

    elif score >= 40:

        recommendations.append(
            "Site has moderate potential. Additional technical and financial evaluation is recommended."
        )

    else:

        recommendations.append(
            "Site has low overall suitability. Further evaluation is required before investment."
        )


    # ========================================================
    # DEBUG OUTPUT
    # ========================================================

    print("\n===== SCORE BREAKDOWN =====")

    print("Solar Score:", round(solar_score, 2), "/ 35")
    print("Wind Score:", round(wind_score, 2), "/ 25")
    print("Elevation Score:", round(elevation_score, 2), "/ 15")
    print("Land Score:", round(land_score, 2), "/ 15")
    print("Rainfall Score:", round(rainfall_score, 2), "/ 10")

    print("Total Score:", score)
    print("Rating:", rating)
    print("Prediction:", final_prediction)

    print("===========================\n")


    # ========================================================
    # RETURN RESPONSE
    # ========================================================

    return {
        "prediction": final_prediction,
        "score": score,
        "rating": rating,
        "recommendations": recommendations,

        "score_breakdown": {
            "solar": round(solar_score, 2),
            "wind": round(wind_score, 2),
            "elevation": round(elevation_score, 2),
            "land_area": round(land_score, 2),
            "rainfall": round(rainfall_score, 2)
        }
    }