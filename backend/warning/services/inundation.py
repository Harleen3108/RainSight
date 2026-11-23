"""
Hydrological Inundation Service.

Implements the standard SCS Curve Number (SCS-CN) runoff calculation
and computes localized inundation depth (cm) and flooded area percentage (%).
"""

from typing import Dict, Any


def calculate_scs_runoff(rainfall_mm: float, curve_number: float) -> float:
    """
    Calculate direct surface runoff (Q in mm) using the SCS Curve Number method.

    Formulas:
    S = (25400 / CN) - 254   [Potential maximum retention in mm]
    Ia = 0.2 * S             [Initial abstraction]
    Q = (P - Ia)^2 / (P - Ia + S)  for P > Ia, else 0
    """
    if rainfall_mm <= 0:
        return 0.0

    # Ensure CN is in realistic hydrologic bounds
    cn = max(30.0, min(99.0, float(curve_number)))
    s = (25400.0 / cn) - 254.0
    ia = 0.2 * s

    if rainfall_mm <= ia:
        return 0.0

    runoff = ((rainfall_mm - ia) ** 2) / (rainfall_mm - ia + s)
    return round(float(runoff), 2)


def estimate_inundation(
    rainfall_3h_mm: float,
    curve_number: float = 80.0,
    slope_pct: float = 1.5,
    drainage_capacity_mm_hr: float = 15.0,
    hours: float = 3.0
) -> Dict[str, float]:
    """
    Estimates runoff, water inundation depth (cm) at low-lying urban depressions,
    and estimated percentage of affected area.
    """
    runoff_mm = calculate_scs_runoff(rainfall_3h_mm, curve_number)

    # Drainage infrastructure discharge over the event window
    total_drainage_discharge_mm = drainage_capacity_mm_hr * hours
    net_excess_water_mm = max(0.0, runoff_mm - total_drainage_discharge_mm)

    if net_excess_water_mm <= 0.0 or runoff_mm <= 0.5:
        return {
            'runoff_mm': runoff_mm,
            'net_excess_mm': 0.0,
            'inundation_depth_cm': 0.0,
            'flooded_area_pct': 0.0
        }

    # Slope gradient factor: flat terrain ponds significantly more than steep terrain
    # A slope of 0.5% ponds heavily; a slope of 4% drains faster
    slope = max(0.2, min(10.0, float(slope_pct)))
    ponding_factor = max(0.25, 1.25 - (slope * 0.12))

    # Low-lying street/depression concentration factor (urban topology collects water into lowest 20-30% of streets)
    depression_concentration = 2.2

    # Depth in cm (net_excess_mm / 10 converted to cm, scaled by ponding & topography)
    depth_cm = (net_excess_water_mm / 10.0) * ponding_factor * depression_concentration
    # Clamp to reasonable physical urban flood depths
    depth_cm = min(180.0, round(depth_cm, 1))

    # Flooded area estimate: portion of streets/wards submerged
    flooded_area_pct = min(85.0, round((depth_cm * 1.5) + (net_excess_water_mm * 0.25), 1))

    return {
        'runoff_mm': runoff_mm,
        'net_excess_mm': round(net_excess_water_mm, 2),
        'inundation_depth_cm': depth_cm,
        'flooded_area_pct': flooded_area_pct
    }
