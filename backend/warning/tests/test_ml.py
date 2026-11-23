from django.test import TestCase
from warning.services.ml import train_rainfall_models, predict_rainfall


class MLTestCase(TestCase):
    def test_train_and_predict(self):
        """Train models and verify inference outputs."""
        train_res = train_rainfall_models()
        self.assertIn('version', train_res)
        self.assertIn('mae_mm', train_res['metrics'])

        # Moderate rainfall scenario
        features = {
            'sat_rain_mm_hr': 15.0,
            'sat_cloud_top_temp_k': 225.0,
            'radar_dbz': 42.0,
            'gauge_rain_1h_mm': 16.0,
            'gauge_rain_24h_mm': 35.0,
            'humidity_pct': 90.0,
            'soil_moisture': 0.75,
            'nwp_rain_next_3h_mm': 45.0,
        }

        pred = predict_rainfall(features)
        self.assertTrue(pred['rain_next_3h_mm'] > 20.0)
        self.assertIn(pred['alert_level'], [1, 2, 3])
        self.assertTrue(0.0 <= pred['alert_probability'] <= 1.0)
        self.assertIn('sources_agreed', pred['explanation'])
        self.assertIn('key_factors', pred['explanation'])
