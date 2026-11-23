"""
AI/ML Heavy Rainfall Early Warning Service.

Includes:
1. Synthetic multi-sensor dataset generator.
2. Random Forest Regressor & Classifier training and persistence.
3. Prediction engine with confidence scoring.
4. Source agreement and explainability generator ("Why this alert?").
"""

import os
import joblib
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple
from pathlib import Path
from django.conf import settings

from sklearn.ensemble import RandomForestRegressor, RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error, accuracy_score, f1_score

from .fusion import radar_dbz_to_rain_rate


FEATURE_NAMES = [
    'sat_rain_mm_hr',
    'sat_cloud_top_temp_k',
    'radar_dbz',
    'gauge_rain_1h_mm',
    'gauge_rain_24h_mm',
    'humidity_pct',
    'soil_moisture',
    'nwp_rain_next_3h_mm',
]

MODEL_FILENAME = 'rainwatch_rf_pipeline.joblib'


def get_model_path() -> Path:
    models_dir = getattr(settings, 'ML_MODELS_DIR', Path(__file__).resolve().parent.parent.parent / 'ml_models')
    models_dir.mkdir(parents=True, exist_ok=True)
    return models_dir / MODEL_FILENAME


def generate_synthetic_weather_data(n_samples: int = 1500, random_seed: int = 42) -> pd.DataFrame:
    """
    Generates physically consistent meteorological scenarios across dry, light,
    heavy, and torrential convective monsoon storm patterns.
    """
    np.random.seed(random_seed)

    # 4 weather regimes: Dry (50%), Light/Moderate (25%), Heavy (15%), Extreme (10%)
    regime = np.random.choice([0, 1, 2, 3], size=n_samples, p=[0.50, 0.25, 0.15, 0.10])

    data = []
    for r in regime:
        if r == 0:  # Dry / Fair
            sat_rain = np.random.exponential(scale=0.5)
            cloud_temp = np.random.normal(loc=275.0, scale=10.0)
            radar_dbz = np.random.uniform(0.0, 15.0)
            gauge_1h = np.random.exponential(scale=0.2)
            gauge_24h = gauge_1h + np.random.exponential(scale=2.0)
            humidity = np.random.uniform(40.0, 75.0)
            soil_moist = np.random.uniform(0.15, 0.45)
            nwp_3h = np.random.exponential(scale=2.0)

            # Target 3h rain: small or 0
            rain_3h = max(0.0, (gauge_1h * 1.5 + nwp_3h * 0.7 + sat_rain * 0.5) / 2.5)

        elif r == 1:  # Light / Moderate Rain (15 - 35 mm target)
            sat_rain = np.random.uniform(3.0, 12.0)
            cloud_temp = np.random.normal(loc=245.0, scale=8.0)
            radar_dbz = np.random.uniform(25.0, 38.0)
            gauge_1h = np.random.uniform(4.0, 12.0)
            gauge_24h = gauge_1h * 2.0 + np.random.uniform(5.0, 20.0)
            humidity = np.random.uniform(70.0, 88.0)
            soil_moist = np.random.uniform(0.40, 0.65)
            nwp_3h = np.random.uniform(15.0, 32.0)

            radar_rate = radar_dbz_to_rain_rate(radar_dbz)
            rain_3h = max(12.0, (gauge_1h * 2.0 + radar_rate * 1.5 + nwp_3h) / 3.0 + np.random.normal(0, 3))
            rain_3h = min(34.9, rain_3h)

        elif r == 2:  # Heavy Rain (35 - 65 mm target)
            sat_rain = np.random.uniform(10.0, 22.0)
            cloud_temp = np.random.normal(loc=225.0, scale=6.0)
            radar_dbz = np.random.uniform(38.0, 48.0)
            gauge_1h = np.random.uniform(12.0, 25.0)
            gauge_24h = gauge_1h * 2.5 + np.random.uniform(15.0, 45.0)
            humidity = np.random.uniform(82.0, 95.0)
            soil_moist = np.random.uniform(0.60, 0.85)
            nwp_3h = np.random.uniform(35.0, 60.0)

            radar_rate = radar_dbz_to_rain_rate(radar_dbz)
            rain_3h = max(35.0, (gauge_1h * 2.0 + radar_rate * 1.8 + nwp_3h) / 3.0 + np.random.normal(0, 4))
            rain_3h = min(64.9, rain_3h)

        else:  # Severe / Torrential Convection (> 65 mm target)
            sat_rain = np.random.uniform(20.0, 45.0)
            cloud_temp = np.random.normal(loc=205.0, scale=5.0)  # Extreme cold cloud tops
            radar_dbz = np.random.uniform(48.0, 62.0)
            gauge_1h = np.random.uniform(25.0, 50.0)
            gauge_24h = gauge_1h * 3.0 + np.random.uniform(30.0, 80.0)
            humidity = np.random.uniform(88.0, 99.0)
            soil_moist = np.random.uniform(0.75, 0.95)
            nwp_3h = np.random.uniform(65.0, 110.0)

            radar_rate = radar_dbz_to_rain_rate(radar_dbz)
            rain_3h = max(65.0, (gauge_1h * 2.2 + radar_rate * 2.0 + nwp_3h) / 3.0 + np.random.normal(0, 6))

        # Alert level assignment based on Section 7 thresholds:
        # Level 0 (<15mm), Level 1 (15-35mm), Level 2 (35-65mm), Level 3 (>65mm)
        if rain_3h < 15.0:
            alert_lvl = 0
        elif rain_3h < 35.0:
            alert_lvl = 1
        elif rain_3h < 65.0:
            alert_lvl = 2
        else:
            alert_lvl = 3

        data.append({
            'sat_rain_mm_hr': max(0.0, round(sat_rain, 2)),
            'sat_cloud_top_temp_k': round(cloud_temp, 1),
            'radar_dbz': max(0.0, round(radar_dbz, 1)),
            'gauge_rain_1h_mm': max(0.0, round(gauge_1h, 2)),
            'gauge_rain_24h_mm': max(0.0, round(gauge_24h, 2)),
            'humidity_pct': min(100.0, max(20.0, round(humidity, 1))),
            'soil_moisture': min(1.0, max(0.05, round(soil_moist, 3))),
            'nwp_rain_next_3h_mm': max(0.0, round(nwp_3h, 2)),
            'rain_next_3h_mm': round(rain_3h, 2),
            'alert_level': alert_lvl,
        })

    return pd.DataFrame(data)


def train_rainfall_models() -> Dict[str, Any]:
    """
    Trains the Random Forest regression and classification models
    and saves them to the configured ML directory.
    """
    df = generate_synthetic_weather_data(n_samples=2000, random_seed=42)

    X = df[FEATURE_NAMES]
    y_reg = df['rain_next_3h_mm']
    y_cls = df['alert_level']

    X_train, X_test, y_reg_train, y_reg_test, y_cls_train, y_cls_test = train_test_split(
        X, y_reg, y_cls, test_size=0.2, random_state=42, stratify=y_cls
    )

    # 1. Regressor for continuous rainfall depth (mm)
    regressor = RandomForestRegressor(
        n_estimators=100,
        max_depth=12,
        min_samples_split=4,
        random_state=42,
        n_jobs=-1
    )
    regressor.fit(X_train, y_reg_train)
    reg_preds = regressor.predict(X_test)

    mae = float(mean_absolute_error(y_reg_test, reg_preds))
    rmse = float(np.sqrt(mean_squared_error(y_reg_test, reg_preds)))

    # 2. Classifier for alert warning level (0-3) with calibrated probabilities
    classifier = RandomForestClassifier(
        n_estimators=100,
        max_depth=10,
        min_samples_split=4,
        random_state=42,
        n_jobs=-1
    )
    classifier.fit(X_train, y_cls_train)
    cls_preds = classifier.predict(X_test)

    acc = float(accuracy_score(y_cls_test, cls_preds))
    f1 = float(f1_score(y_cls_test, cls_preds, average='weighted'))

    pipeline = {
        'version': 'rf-v1.0.0',
        'feature_names': FEATURE_NAMES,
        'regressor': regressor,
        'classifier': classifier,
        'metrics': {
            'mae_mm': round(mae, 2),
            'rmse_mm': round(rmse, 2),
            'accuracy': round(acc, 3),
            'f1_score': round(f1, 3)
        }
    }

    model_path = get_model_path()
    joblib.dump(pipeline, model_path)

    return {
        'version': pipeline['version'],
        'metrics': pipeline['metrics'],
        'file_path': str(model_path)
    }


_LOADED_MODEL = None


def load_model():
    """
    Cached loader for the trained Random Forest model.
    If not yet trained on disk, trains it automatically.
    """
    global _LOADED_MODEL
    if _LOADED_MODEL is not None:
        return _LOADED_MODEL

    model_path = get_model_path()
    if not model_path.exists():
        train_rainfall_models()

    _LOADED_MODEL = joblib.load(model_path)
    return _LOADED_MODEL


def predict_rainfall(features_dict: Dict[str, float]) -> Dict[str, Any]:
    """
    Runs ML inference on a meteorological feature vector and produces:
    - 3-hour predicted rainfall (mm)
    - Warning Alert level (0, 1, 2, 3)
    - Alert probability / confidence score
    - Multi-source agreement explainability breakdown
    """
    model = load_model()
    regressor = model['regressor']
    classifier = model['classifier']

    # Build input row
    row = [float(features_dict.get(feat, 0.0)) for feat in FEATURE_NAMES]
    X_input = pd.DataFrame([row], columns=FEATURE_NAMES)

    pred_rain = float(regressor.predict(X_input)[0])
    pred_rain = max(0.0, round(pred_rain, 1))

    pred_level = int(classifier.predict(X_input)[0])
    probabilities = classifier.predict_proba(X_input)[0]
    confidence = float(np.max(probabilities))

    # Consistency rule: ensure level matches rain thresholds
    if pred_rain < 15.0 and pred_level > 1:
        pred_level = 0
    elif pred_rain >= 65.0:
        pred_level = 3
    elif pred_rain >= 35.0 and pred_level < 2:
        pred_level = 2

    # Explainability generator ("Why this alert?")
    explanation = generate_explanation(features_dict, pred_rain, pred_level, confidence)

    return {
        'rain_next_3h_mm': pred_rain,
        'alert_level': pred_level,
        'alert_probability': round(confidence, 2),
        'model_version': model.get('version', 'rf-v1.0.0'),
        'explanation': explanation
    }


def generate_explanation(
    features: Dict[str, float],
    pred_rain: float,
    pred_level: int,
    confidence: float
) -> Dict[str, Any]:
    """
    Translates raw numbers into plain-language transparency metrics
    showing which sources agree and what factors drove the alert.
    """
    sat_rain = features.get('sat_rain_mm_hr', 0.0)
    cloud_temp = features.get('sat_cloud_top_temp_k', 270.0)
    radar_dbz = features.get('radar_dbz', 0.0)
    gauge_1h = features.get('gauge_rain_1h_mm', 0.0)
    humidity = features.get('humidity_pct', 70.0)
    soil_moist = features.get('soil_moisture', 0.4)
    nwp_3h = features.get('nwp_rain_next_3h_mm', 0.0)

    # Check which individual sources detected rain or risk
    source_checks = {
        'satellite': sat_rain >= 3.0 or cloud_temp < 235.0,
        'radar': radar_dbz >= 30.0,
        'ground_gauge': gauge_1h >= 2.5,
        'nwp_forecast': nwp_3h >= 12.0,
    }

    agreed_sources = [src for src, agrees in source_checks.items() if agrees]
    total_sources = len(source_checks)
    agreement_count = len(agreed_sources)

    # Contributing factors
    key_factors = []
    if radar_dbz >= 40.0:
        key_factors.append(f"Strong radar echo detected ({radar_dbz:.0f} dBZ)")
    elif radar_dbz >= 25.0:
        key_factors.append(f"Moderate radar echoes detected ({radar_dbz:.0f} dBZ)")

    if cloud_temp < 225.0:
        key_factors.append("Cold convective storm clouds seen by satellite")

    if gauge_1h >= 10.0:
        key_factors.append(f"Heavy local ground gauge rain in past hour ({gauge_1h:.1f} mm)")

    if soil_moist >= 0.70:
        key_factors.append(f"High ground soil saturation ({int(soil_moist*100)}%), reducing natural infiltration")

    if nwp_3h >= 25.0:
        key_factors.append(f"NWP weather model projects heavy rain ({nwp_3h:.1f} mm next 3h)")

    if not key_factors:
        key_factors.append("All sensors and forecasts indicate normal, calm weather")

    return {
        'confidence_score_pct': int(confidence * 100),
        'source_agreement_ratio': f"{agreement_count}/{total_sources}",
        'sources_agreed': agreed_sources,
        'sources_evaluated': list(source_checks.keys()),
        'key_factors': key_factors,
        'summary': (
            f"{agreement_count} of {total_sources} meteorological sources agree on current trend."
            if agreement_count > 0 else "No sources detecting heavy rainfall."
        )
    }
