from django.test import TestCase
from warning.services.fusion import radar_dbz_to_rain_rate, fuse_observations


class FusionTestCase(TestCase):
    def test_marshall_palmer_zero(self):
        """Reflectivity <= 5 dBZ should yield 0 mm/hr."""
        self.assertEqual(radar_dbz_to_rain_rate(None), 0.0)
        self.assertEqual(radar_dbz_to_rain_rate(0.0), 0.0)
        self.assertEqual(radar_dbz_to_rain_rate(4.5), 0.0)

    def test_marshall_palmer_conversion(self):
        """Test physical conversion Z = 200 * R^1.6."""
        # 23.01 dBZ is ~ 1 mm/hr
        r_23 = radar_dbz_to_rain_rate(23.0)
        self.assertAlmostEqual(r_23, 1.0, delta=0.2)

        # 50 dBZ is ~ 48 mm/hr (violent rain)
        r_50 = radar_dbz_to_rain_rate(50.0)
        self.assertTrue(45.0 <= r_50 <= 55.0)

    def test_multi_source_fusion_nominal(self):
        """When multiple sensors are available, quality flag should be nominal."""
        res = fuse_observations(
            sat_rain_mm_hr=12.0,
            sat_cloud_top_temp_k=220.0,
            radar_dbz=42.0,
            gauge_rain_1h_mm=14.0,
            nwp_rain_next_3h_mm=36.0,
        )
        self.assertEqual(res['quality_flag'], 'nominal')
        self.assertTrue(res['deep_convection'])
        self.assertTrue(res['blended_current_rate_mm_hr'] > 5.0)

    def test_multi_source_fusion_missing_sensors(self):
        """Should handle missing sensors without crashing, returning degraded flag."""
        res = fuse_observations(radar_dbz=35.0)
        self.assertEqual(res['quality_flag'], 'degraded')
        self.assertTrue(res['blended_current_rate_mm_hr'] > 0.0)
