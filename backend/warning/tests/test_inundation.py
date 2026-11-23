from django.test import TestCase
from warning.services.inundation import calculate_scs_runoff, estimate_inundation


class InundationTestCase(TestCase):
    def test_scs_runoff_below_initial_abstraction(self):
        """Rainfall below Ia (0.2*S) yields 0 runoff."""
        # For CN=80: S = 25400/80 - 254 = 63.5 mm. Ia = 12.7 mm.
        runoff = calculate_scs_runoff(rainfall_mm=10.0, curve_number=80.0)
        self.assertEqual(runoff, 0.0)

    def test_scs_runoff_heavy_rain(self):
        """Rainfall above Ia yields runoff that increases with CN."""
        runoff_80 = calculate_scs_runoff(rainfall_mm=60.0, curve_number=80.0)
        runoff_90 = calculate_scs_runoff(rainfall_mm=60.0, curve_number=90.0)
        self.assertTrue(runoff_80 > 15.0)
        self.assertTrue(runoff_90 > runoff_80)

    def test_estimate_inundation_drainage_discharge(self):
        """If runoff is completely handled by drainage, inundation depth is 0."""
        res = estimate_inundation(
            rainfall_3h_mm=25.0,
            curve_number=75.0,
            drainage_capacity_mm_hr=20.0
        )
        self.assertEqual(res['inundation_depth_cm'], 0.0)

    def test_estimate_inundation_extreme_storm(self):
        """Severe rain on urban impervious zone generates positive flood depth and area."""
        res = estimate_inundation(
            rainfall_3h_mm=85.0,
            curve_number=90.0,
            slope_pct=0.5,
            drainage_capacity_mm_hr=10.0
        )
        self.assertTrue(res['inundation_depth_cm'] > 5.0)
        self.assertTrue(res['flooded_area_pct'] > 10.0)
