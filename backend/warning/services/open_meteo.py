"""
Open-Meteo Weather Integration Service — Phase 2.

Fetches past 24h + 4h forecast data from the free Open-Meteo API (no key required).

Real fields  : gauge_rain_1h_mm, gauge_rain_24h_mm, humidity_pct, soil_moisture,
               nwp_rain_next_3h_mm
Simulated    : sat_rain_mm_hr, sat_cloud_top_temp_k, radar_dbz
               (satellite / radar products not available on free tier)

Hourly array layout with past_hours=24, forecast_hours=4 (28 total entries):
  indices 0-23  : past 24 complete hourly buckets (oldest → most recent past)
  index   24    : current hour (forecast, may be incomplete)
  indices 25-27 : next 3 strictly-future hours

Includes:
  - 3-attempt retry with 1s / 2s exponential back-off
  - JSON cache write after every successful fetch
  - Offline mode: loads from JSON cache, skips network
  - Fallback simulation when API and cache both fail
"""

import json
import math
import logging
import random
import time
from pathlib import Path
from typing import Any, Dict, Optional

import requests

logger = logging.getLogger(__name__)

OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1/forecast"

# Cache directory lives two levels above this file: backend/data_cache/
CACHE_DIR = Path(__file__).resolve().parent.parent.parent / "data_cache"

# Per-field provenance labels (used both in service and test assertions)
FIELD_SOURCES: Dict[str, str] = {
    "gauge_rain_1h_mm":    "Open-Meteo current (real)",
    "gauge_rain_24h_mm":   "Open-Meteo past_hours=24 sum (real)",
    "humidity_pct":        "Open-Meteo current (real)",
    "soil_moisture":       "Open-Meteo hourly index-23 (real)",
    "nwp_rain_next_3h_mm": "Open-Meteo forecast_hours indices 25-27 (real)",
    "sat_rain_mm_hr":      "Simulated — no satellite on free Open-Meteo tier",
    "sat_cloud_top_temp_k": "Simulated — no satellite on free Open-Meteo tier",
    "radar_dbz":           "Simulated — Marshall-Palmer Z=200*R^1.6 from gauge_rain_1h",
}


# ── Cache helpers ────────────────────────────────────────────────────────────

def _cache_path(lat: float, lon: float) -> Path:
    CACHE_DIR.mkdir(parents=True, exist_ok=True)
    return CACHE_DIR / f"{lat:.4f}_{lon:.4f}.json"


def _load_cache(lat: float, lon: float) -> Optional[Dict]:
    p = _cache_path(lat, lon)
    if p.exists():
        try:
            return json.loads(p.read_text(encoding="utf-8"))
        except Exception as e:
            logger.warning(f"Cache read error for ({lat}, {lon}): {e}")
    return None


def _save_cache(lat: float, lon: float, data: Dict) -> None:
    try:
        _cache_path(lat, lon).write_text(json.dumps(data), encoding="utf-8")
    except Exception as e:
        logger.warning(f"Cache write failed for ({lat}, {lon}): {e}")


# ── API fetch with retry ─────────────────────────────────────────────────────

def _fetch_with_retry(lat: float, lon: float, timeout_seconds: int = 8) -> Optional[Dict]:
    params = {
        "latitude":       lat,
        "longitude":      lon,
        "current":        "precipitation,relative_humidity_2m",
        "hourly":         "precipitation,relative_humidity_2m,soil_moisture_0_to_1cm",
        "past_hours":     24,
        "forecast_hours": 4,
        "timezone":       "auto",
    }
    for attempt in range(1, 4):
        try:
            resp = requests.get(OPEN_METEO_BASE_URL, params=params, timeout=timeout_seconds)
            if resp.status_code == 200:
                return resp.json()
            logger.warning(f"Open-Meteo HTTP {resp.status_code} (attempt {attempt}/3)")
        except Exception as e:
            logger.warning(f"Open-Meteo network error attempt {attempt}/3: {e}")
        if attempt < 3:
            time.sleep(attempt)  # 1 s after attempt 1, 2 s after attempt 2
    return None


# ── Build result dict from raw API response ──────────────────────────────────

def _build_result_from_api(raw: Dict) -> Dict:
    current = raw.get("current", {})
    hourly = raw.get("hourly", {})

    hourly_precip = [float(x or 0.0) for x in hourly.get("precipitation", [])]
    hourly_soil   = [float(x or 0.0) for x in hourly.get("soil_moisture_0_to_1cm", [])]

    # Real values from Open-Meteo
    gauge_1h  = float(current.get("precipitation") or 0.0)
    humidity  = float(current.get("relative_humidity_2m") or 70.0)
    gauge_24h = round(sum(hourly_precip[:24]), 2)                            # past 24 complete hours
    soil      = round(hourly_soil[23], 3) if len(hourly_soil) >= 24 else 0.35  # most recent past hour
    nwp_3h    = round(sum(hourly_precip[25:28]), 2) if len(hourly_precip) >= 28 else round(gauge_1h * 2.0, 2)

    # Clamp to physically plausible ranges
    gauge_1h  = max(0.0, min(gauge_1h,  200.0))
    gauge_24h = max(0.0, min(gauge_24h, 500.0))
    humidity  = max(0.0, min(humidity,  100.0))
    soil      = max(0.0, min(soil,        1.0))
    nwp_3h    = max(0.0, min(nwp_3h,   300.0))

    # Simulated satellite / radar proxies
    noise     = random.uniform(-0.05, 0.05) * max(0.1, gauge_1h)
    sat_rain  = max(0.0, round(gauge_1h + noise, 2))
    sat_temp  = round(max(205.0, 275.0 - (gauge_1h * 2.5)), 1)

    if gauge_1h > 0.1:
        radar_dbz = round(10.0 * math.log10(max(1.0, 200.0 * (gauge_1h ** 1.6))), 1)
        radar_dbz = min(65.0, radar_dbz)
    else:
        radar_dbz = 5.0

    return {
        "gauge_rain_1h_mm":     gauge_1h,
        "gauge_rain_24h_mm":    gauge_24h,
        "humidity_pct":         humidity,
        "soil_moisture":        soil,
        "nwp_rain_next_3h_mm":  nwp_3h,
        "sat_rain_mm_hr":       sat_rain,
        "sat_cloud_top_temp_k": sat_temp,
        "radar_dbz":            radar_dbz,
        "is_simulated":         False,   # core weather values are real
        "source_name":          "Open-Meteo + Simulated Components",
        "field_sources":        FIELD_SOURCES,
        "_raw": {
            "current_precipitation_mm":    gauge_1h,
            "current_relative_humidity":   humidity,
            "hourly_precip_sum_24h_mm":    gauge_24h,
            "soil_moisture_index_23":      soil,
            "nwp_sum_indices_25_27_mm":    nwp_3h,
        },
    }


# ── Fallback ─────────────────────────────────────────────────────────────────

def _fallback_simulated() -> Dict:
    return {
        "gauge_rain_1h_mm":     0.0,
        "gauge_rain_24h_mm":    2.0,
        "humidity_pct":         65.0,
        "soil_moisture":        0.30,
        "nwp_rain_next_3h_mm":  0.0,
        "sat_rain_mm_hr":       0.0,
        "sat_cloud_top_temp_k": 270.0,
        "radar_dbz":            5.0,
        "is_simulated":         True,
        "source_name":          "Fallback Simulation (Offline)",
        "field_sources":        {k: "Fallback Simulation (Offline)" for k in FIELD_SOURCES},
        "_raw":                 {},
    }


# ── Public entry point ───────────────────────────────────────────────────────

def fetch_live_weather(
    latitude: float,
    longitude: float,
    offline: bool = False,
    timeout_seconds: int = 8,
) -> Dict[str, Any]:
    """
    Returns weather data for the given coordinate.

    offline=True: load from JSON cache, skip network.
    On network failure: falls back to cache, then to full simulation.
    Always writes a JSON cache after a successful live fetch.
    """
    if offline:
        cached = _load_cache(latitude, longitude)
        if cached:
            cached["source_name"] = "JSON Cache (Offline)"
            return cached
        logger.warning(f"No cache for ({latitude}, {longitude}) in offline mode — using fallback.")
        return _fallback_simulated()

    try:
        raw = _fetch_with_retry(latitude, longitude, timeout_seconds)
    except Exception as e:
        logger.warning(f"fetch_live_weather unexpected error: {e}")
        raw = None
    if raw:
        result = _build_result_from_api(raw)
        _save_cache(latitude, longitude, result)
        return result

    # Network failed — try stale cache
    cached = _load_cache(latitude, longitude)
    if cached:
        logger.warning(f"Open-Meteo unavailable; serving stale cache for ({latitude}, {longitude})")
        cached["source_name"] = "Stale Cache (API Unavailable)"
        return cached

    logger.error(f"No data available for ({latitude}, {longitude}) — using fallback simulation.")
    return _fallback_simulated()
