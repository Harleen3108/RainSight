"""
Phase 2 tests: Open-Meteo service layer with mocked HTTP.
No real network calls are made in this suite.
"""

import json
import math
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch, MagicMock

from django.test import TestCase

from warning.services import open_meteo as om
from warning.services.open_meteo import (
    _build_result_from_api,
    _fallback_simulated,
    fetch_live_weather,
    FIELD_SOURCES,
)


# ---------------------------------------------------------------------------
# Shared fixture: a realistic Open-Meteo API response payload
# (28 hourly entries: 24 past + 4 forecast)
# ---------------------------------------------------------------------------

def _make_raw_payload(
    current_rain: float = 3.0,
    current_rh: float = 82.0,
    past_precip: list = None,
    forecast_precip: list = None,
    soil_values: list = None,
) -> dict:
    """Build a minimal Open-Meteo-shaped dict for unit testing."""
    past = past_precip if past_precip is not None else [1.0] * 24
    forecast = forecast_precip if forecast_precip is not None else [2.0, 1.5, 0.5, 0.0]
    hourly_precip = past + forecast          # 28 entries
    hourly_soil   = (soil_values if soil_values is not None else [0.2] * 24) + [0.2, 0.2, 0.2, 0.2]
    return {
        "current": {
            "precipitation": current_rain,
            "relative_humidity_2m": current_rh,
        },
        "hourly": {
            "precipitation": hourly_precip,
            "soil_moisture_0_to_1cm": hourly_soil,
            "time": ["dummy"] * 28,
        },
    }


# ---------------------------------------------------------------------------
# Test: field mapping from raw API response
# ---------------------------------------------------------------------------

class TestBuildResultFromApi(TestCase):

    def _result(self, **kw):
        return _build_result_from_api(_make_raw_payload(**kw))

    def test_gauge_1h_equals_current_precipitation(self):
        r = self._result(current_rain=5.0)
        self.assertAlmostEqual(r["gauge_rain_1h_mm"], 5.0, places=5)

    def test_gauge_24h_is_sum_of_past_24_buckets(self):
        past = [i * 0.5 for i in range(24)]   # sum = 0.5*0+…+0.5*23 = 138
        r = self._result(past_precip=past)
        expected = round(sum(past), 2)
        self.assertAlmostEqual(r["gauge_rain_24h_mm"], expected, places=2)

    def test_gauge_24h_excludes_forecast_hours(self):
        # Past = all 2.0, forecast = all 999.0  → 24h sum should be 48, not 48+3996
        past = [2.0] * 24
        forecast = [999.0] * 4
        r = _build_result_from_api(_make_raw_payload(past_precip=past, forecast_precip=forecast))
        self.assertAlmostEqual(r["gauge_rain_24h_mm"], 48.0, places=2)

    def test_nwp_3h_uses_indices_25_26_27(self):
        # Build with known per-index values: index 25=10, 26=5, 27=2, others=0
        past = [0.0] * 24
        forecast = [0.0, 10.0, 5.0, 2.0]   # indices 24,25,26,27
        r = _build_result_from_api(_make_raw_payload(past_precip=past, forecast_precip=forecast))
        self.assertAlmostEqual(r["nwp_rain_next_3h_mm"], 17.0, places=2)

    def test_soil_moisture_comes_from_index_23(self):
        soil = [0.1 + i * 0.01 for i in range(24)]   # index 23 = 0.1 + 0.23 = 0.33
        r = self._result(soil_values=soil)
        expected = round(soil[23], 3)
        self.assertAlmostEqual(r["soil_moisture"], expected, places=3)

    def test_humidity_from_current(self):
        r = self._result(current_rh=91.0)
        self.assertAlmostEqual(r["humidity_pct"], 91.0, places=5)

    def test_values_clamped_non_negative(self):
        # Negative current rain should clamp to 0
        raw = _make_raw_payload()
        raw["current"]["precipitation"] = -5.0
        r = _build_result_from_api(raw)
        self.assertGreaterEqual(r["gauge_rain_1h_mm"], 0.0)

    def test_is_simulated_false_for_real_api_data(self):
        r = self._result()
        self.assertFalse(r["is_simulated"])

    def test_field_sources_keys_present(self):
        r = self._result()
        for key in FIELD_SOURCES:
            self.assertIn(key, r["field_sources"])

    def test_sat_and_radar_labelled_simulated(self):
        r = self._result()
        self.assertIn("Simulated", r["field_sources"]["sat_rain_mm_hr"])
        self.assertIn("Simulated", r["field_sources"]["radar_dbz"])

    def test_gauge_and_nwp_labelled_real(self):
        r = self._result()
        self.assertIn("real", r["field_sources"]["gauge_rain_1h_mm"].lower())
        self.assertIn("real", r["field_sources"]["nwp_rain_next_3h_mm"].lower())

    def test_radar_dbz_marshall_palmer(self):
        rain = 10.0
        r = self._result(current_rain=rain)
        expected_dbz = 10.0 * math.log10(200.0 * (rain ** 1.6))
        self.assertAlmostEqual(r["radar_dbz"], round(expected_dbz, 1), places=0)

    def test_radar_dbz_low_rain_returns_5(self):
        r = self._result(current_rain=0.0)
        self.assertAlmostEqual(r["radar_dbz"], 5.0, places=5)

    def test_raw_block_contains_expected_keys(self):
        r = self._result()
        for key in ("current_precipitation_mm", "hourly_precip_sum_24h_mm",
                    "soil_moisture_index_23", "nwp_sum_indices_25_27_mm"):
            self.assertIn(key, r["_raw"])


# ---------------------------------------------------------------------------
# Test: fallback simulation
# ---------------------------------------------------------------------------

class TestFallbackSimulated(TestCase):

    def test_is_simulated_true(self):
        self.assertTrue(_fallback_simulated()["is_simulated"])

    def test_all_field_sources_are_fallback(self):
        fb = _fallback_simulated()
        for src in fb["field_sources"].values():
            self.assertIn("Fallback", src)

    def test_values_are_non_negative(self):
        fb = _fallback_simulated()
        for field in ("gauge_rain_1h_mm", "gauge_rain_24h_mm", "humidity_pct",
                      "soil_moisture", "nwp_rain_next_3h_mm", "sat_rain_mm_hr", "radar_dbz"):
            self.assertGreaterEqual(fb[field], 0.0)


# ---------------------------------------------------------------------------
# Test: retry behaviour
# ---------------------------------------------------------------------------

class TestRetry(TestCase):

    def test_retries_three_times_on_network_error(self):
        with patch("warning.services.open_meteo.requests.get") as mock_get, \
             patch("warning.services.open_meteo.time.sleep"):
            mock_get.side_effect = Exception("connection refused")
            result = om._fetch_with_retry(31.0, 75.0)
            self.assertIsNone(result)
            self.assertEqual(mock_get.call_count, 3)

    def test_returns_json_on_first_success(self):
        payload = _make_raw_payload()
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = payload
        with patch("warning.services.open_meteo.requests.get", return_value=mock_resp):
            result = om._fetch_with_retry(31.0, 75.0)
        self.assertIsNotNone(result)
        self.assertIn("current", result)

    def test_retries_on_non_200_status(self):
        bad = MagicMock()
        bad.status_code = 500
        with patch("warning.services.open_meteo.requests.get", return_value=bad), \
             patch("warning.services.open_meteo.time.sleep"):
            result = om._fetch_with_retry(31.0, 75.0)
        self.assertIsNone(result)


# ---------------------------------------------------------------------------
# Test: fetch_live_weather offline mode and cache interaction
# ---------------------------------------------------------------------------

class TestFetchLiveWeather(TestCase):

    def _mock_ok_response(self, payload: dict):
        mock_resp = MagicMock()
        mock_resp.status_code = 200
        mock_resp.json.return_value = payload
        return mock_resp

    def test_live_fetch_saves_cache(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            with patch.object(om, "CACHE_DIR", Path(tmpdir)), \
                 patch("warning.services.open_meteo.requests.get",
                       return_value=self._mock_ok_response(_make_raw_payload())):
                result = fetch_live_weather(31.22, 75.77)

            cache_file = Path(tmpdir) / "31.2200_75.7700.json"
            self.assertTrue(cache_file.exists(), "Cache file not written")
            cached = json.loads(cache_file.read_text())
            self.assertFalse(cached["is_simulated"])

    def test_offline_mode_reads_cache(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            # Pre-populate cache
            cached_data = _build_result_from_api(_make_raw_payload(current_rain=7.0))
            cache_path = Path(tmpdir) / "31.2200_75.7700.json"
            cache_path.write_text(json.dumps(cached_data))

            with patch.object(om, "CACHE_DIR", Path(tmpdir)), \
                 patch("warning.services.open_meteo.requests.get") as mock_get:
                result = fetch_live_weather(31.22, 75.77, offline=True)
                mock_get.assert_not_called()

            self.assertIn("Cache", result["source_name"])
            self.assertAlmostEqual(result["gauge_rain_1h_mm"], 7.0, places=5)

    def test_offline_no_cache_returns_fallback(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            with patch.object(om, "CACHE_DIR", Path(tmpdir)):
                result = fetch_live_weather(99.0, 99.0, offline=True)
            self.assertTrue(result["is_simulated"])

    def test_api_failure_serves_stale_cache(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            cached_data = _build_result_from_api(_make_raw_payload(current_rain=4.0))
            cache_path = Path(tmpdir) / "31.2200_75.7700.json"
            cache_path.write_text(json.dumps(cached_data))

            with patch.object(om, "CACHE_DIR", Path(tmpdir)), \
                 patch("warning.services.open_meteo.requests.get",
                       side_effect=Exception("network down")), \
                 patch("warning.services.open_meteo.time.sleep"):
                result = fetch_live_weather(31.22, 75.77)

            self.assertIn("Stale", result["source_name"])

    def test_api_failure_no_cache_returns_fallback_simulation(self):
        with tempfile.TemporaryDirectory() as tmpdir:
            with patch.object(om, "CACHE_DIR", Path(tmpdir)), \
                 patch("warning.services.open_meteo.requests.get",
                       side_effect=Exception("network down")), \
                 patch("warning.services.open_meteo.time.sleep"):
                result = fetch_live_weather(31.22, 75.77)

            self.assertTrue(result["is_simulated"])
            self.assertIn("Fallback", result["source_name"])
