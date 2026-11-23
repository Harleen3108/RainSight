"""
Multi-source Meteorological Data Fusion Service.

Implements:
1. Marshall-Palmer empirical radar reflectivity conversion:
   Z = 200 * R^1.6  =>  R = (10^(dBZ / 10) / 200)^(1 / 1.6)
2. Weighted blending across:
   - Doppler Radar (Marshall-Palmer derived rain rate)
   - Satellite Infrared/Microwave rain rate
   - Ground Rain Gauge observations (1h & 24h)
   - Numerical Weather Prediction (NWP) 3-hour forecast
3. Missing sensor imputation and data quality classification.
"""

from typing import Dict, Any, Tuple, Optional
import math


def radar_dbz_to_rain_rate(dbz: Optional[float]) -> float:
    """
    Convert Doppler Radar reflectivity (dBZ) to rain rate (mm/hr)
    using the standard Marshall-Palmer relation: Z = 200 * R^1.6.

    Formula:
    Z_linear = 10^(dBZ / 10)
    R = (Z_linear / 200)^(1 / 1.6)
    """
    if dbz is None or dbz <= 5.0:
        return 0.0

    # Cap physical extremes to prevent numerical explosion from hail/ground clutter
    clamped_dbz = min(dbz, 70.0)
    z_linear = 10.0 ** (clamped_dbz / 10.0)
    rain_rate = (z_linear / 200.0) ** (1.0 / 1.6)
    return round(float(rain_rate), 2)


def fuse_observations(
    sat_rain_mm_hr: Optional[float] = None,
    sat_cloud_top_temp_k: Optional[float] = None,
    radar_dbz: Optional[float] = None,
    gauge_rain_1h_mm: Optional[float] = None,
    gauge_rain_24h_mm: Optional[float] = None,
    humidity_pct: Optional[float] = None,
    soil_moisture: Optional[float] = None,
    nwp_rain_next_3h_mm: Optional[float] = None,
) -> Dict[str, Any]:
    """
    Fuses multi-source meteorological observations into a consistent feature vector
    and computes data quality flags and source agreement details.
    """
    radar_rain_rate = radar_dbz_to_rain_rate(radar_dbz) if radar_dbz is not None else None

    # Base sensor weights for current precipitation rate estimation
    # Ground gauge and Radar have highest local fidelity, Satellite covers wide areas, NWP guides forecast.
    sensor_weights = {
        'radar': 0.35,
        'gauge': 0.35,
        'satellite': 0.15,
        'nwp_rate': 0.15,
    }

    rates = {}
    if radar_rain_rate is not None:
        rates['radar'] = max(0.0, float(radar_rain_rate))
    if gauge_rain_1h_mm is not None:
        rates['gauge'] = max(0.0, float(gauge_rain_1h_mm))
    if sat_rain_mm_hr is not None:
        rates['satellite'] = max(0.0, float(sat_rain_mm_hr))
    if nwp_rain_next_3h_mm is not None:
        # Convert 3h NWP forecast into an equivalent hourly rate approximation
        rates['nwp_rate'] = max(0.0, float(nwp_rain_next_3h_mm) / 3.0)

    # Renormalize weights for available sensors
    active_sources = list(rates.keys())
    if not active_sources:
        blended_rain_rate = 0.0
        quality_flag = 'degraded'
    else:
        total_weight = sum(sensor_weights[s] for s in active_sources)
        blended_rain_rate = sum(rates[s] * (sensor_weights[s] / total_weight) for s in active_sources)
        if len(active_sources) >= 3:
            quality_flag = 'nominal'
        elif len(active_sources) >= 2:
            quality_flag = 'partial'
        else:
            quality_flag = 'degraded'

    # Cloud temperature deep convection factor:
    # Colder cloud tops (< 220K / -53C) indicate severe convective thunderstorm clouds
    deep_convection = False
    if sat_cloud_top_temp_k is not None and sat_cloud_top_temp_k < 230.0:
        deep_convection = True

    # Soil moisture saturation indicator
    soil_saturation = False
    if soil_moisture is not None and soil_moisture > 0.75:
        soil_saturation = True

    return {
        'blended_current_rate_mm_hr': round(blended_rain_rate, 2),
        'radar_rain_rate_mm_hr': radar_rain_rate,
        'active_sources_count': len(active_sources),
        'active_sources': active_sources,
        'quality_flag': quality_flag,
        'deep_convection': deep_convection,
        'soil_saturation': soil_saturation,
        'features': {
            'sat_rain_mm_hr': float(sat_rain_mm_hr) if sat_rain_mm_hr is not None else blended_rain_rate * 0.8,
            'sat_cloud_top_temp_k': float(sat_cloud_top_temp_k) if sat_cloud_top_temp_k is not None else 260.0,
            'radar_dbz': float(radar_dbz) if radar_dbz is not None else (30.0 if blended_rain_rate > 2.0 else 10.0),
            'gauge_rain_1h_mm': float(gauge_rain_1h_mm) if gauge_rain_1h_mm is not None else blended_rain_rate,
            'gauge_rain_24h_mm': float(gauge_rain_24h_mm) if gauge_rain_24h_mm is not None else (gauge_rain_1h_mm or 0.0) * 2.5,
            'humidity_pct': float(humidity_pct) if humidity_pct is not None else 75.0,
            'soil_moisture': float(soil_moisture) if soil_moisture is not None else 0.45,
            'nwp_rain_next_3h_mm': float(nwp_rain_next_3h_mm) if nwp_rain_next_3h_mm is not None else blended_rain_rate * 2.5,
        }
    }
