from django.core.management.base import BaseCommand
from django.utils import timezone
from warning.models import Region, Observation, Prediction
from warning.services.open_meteo import fetch_live_weather
from warning.services.fusion import fuse_observations
from warning.services.ml import predict_rainfall
from warning.services.inundation import estimate_inundation
from warning.services.alerts import dispatch_region_alert

LEVEL_NAMES = {0: "Green", 1: "Yellow", 2: "Orange", 3: "Red"}


class Command(BaseCommand):
    help = "Fetch real-time weather from Open-Meteo for all regions, fuse, predict, and log."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dispatch-alerts",
            action="store_true",
            help="Dispatch alert notifications for regions at level >= 2.",
        )
        parser.add_argument(
            "--offline",
            action="store_true",
            help="Load from JSON cache instead of calling Open-Meteo API.",
        )
        parser.add_argument(
            "--verbose",
            action="store_true",
            help="Print raw API values and per-field source labels for each region.",
        )

    def handle(self, *args, **options):
        dispatch_alerts = options.get("dispatch_alerts", False)
        offline = options.get("offline", False)
        verbose = options.get("verbose", False)

        regions = Region.objects.all()
        if not regions.exists():
            self.stdout.write(self.style.WARNING("No regions found. Run 'python manage.py seed_demo' first."))
            return

        mode = "OFFLINE (JSON cache)" if offline else "LIVE (Open-Meteo API)"
        self.stdout.write(f"\n{'='*62}")
        self.stdout.write(f"RainSight fetch_data  |  Mode: {mode}  |  Regions: {regions.count()}")
        self.stdout.write(f"{'='*62}\n")

        for reg in regions:
            self.stdout.write(f"--- {reg.name} ({reg.latitude:.4f}, {reg.longitude:.4f}) ---")

            weather = fetch_live_weather(reg.latitude, reg.longitude, offline=offline)
            is_sim = weather.get("is_simulated", False)
            src = weather.get("source_name", "Unknown")

            if verbose:
                raw = weather.get("_raw", {})
                self.stdout.write("  [RAW API VALUES]")
                for k, v in raw.items():
                    self.stdout.write(f"    {k}: {v}")
                self.stdout.write("  [FIELD SOURCES  (value | provenance)]")
                for field, provenance in weather.get("field_sources", {}).items():
                    val = weather.get(field, "n/a")
                    self.stdout.write(f"    {field}: {val}  =>  {provenance}")

            # Store observation with new data_source / fetched_at fields
            obs = Observation.objects.create(
                region=reg,
                timestamp=timezone.now(),
                sat_rain_mm_hr=weather.get("sat_rain_mm_hr"),
                sat_cloud_top_temp_k=weather.get("sat_cloud_top_temp_k"),
                radar_dbz=weather.get("radar_dbz"),
                gauge_rain_1h_mm=weather.get("gauge_rain_1h_mm"),
                gauge_rain_24h_mm=weather.get("gauge_rain_24h_mm"),
                humidity_pct=weather.get("humidity_pct"),
                soil_moisture=weather.get("soil_moisture"),
                nwp_rain_next_3h_mm=weather.get("nwp_rain_next_3h_mm"),
                quality_flag="nominal" if not is_sim else "partial",
                is_simulated=is_sim,
                data_source=src,
                fetched_at=timezone.now(),
            )

            fused = fuse_observations(
                sat_rain_mm_hr=obs.sat_rain_mm_hr,
                sat_cloud_top_temp_k=obs.sat_cloud_top_temp_k,
                radar_dbz=obs.radar_dbz,
                gauge_rain_1h_mm=obs.gauge_rain_1h_mm,
                gauge_rain_24h_mm=obs.gauge_rain_24h_mm,
                humidity_pct=obs.humidity_pct,
                soil_moisture=obs.soil_moisture,
                nwp_rain_next_3h_mm=obs.nwp_rain_next_3h_mm,
            )

            pred_out = predict_rainfall(fused["features"])

            inun_out = estimate_inundation(
                rainfall_3h_mm=pred_out["rain_next_3h_mm"],
                curve_number=reg.curve_number,
                slope_pct=reg.slope_pct,
                drainage_capacity_mm_hr=reg.drainage_capacity_mm_hr,
            )

            pred = Prediction.objects.create(
                observation=obs,
                region=reg,
                created_at=timezone.now(),
                rain_next_3h_mm=pred_out["rain_next_3h_mm"],
                alert_level=pred_out["alert_level"],
                alert_probability=pred_out["alert_probability"],
                runoff_mm=inun_out["runoff_mm"],
                inundation_depth_cm=inun_out["inundation_depth_cm"],
                flooded_area_pct=inun_out["flooded_area_pct"],
                model_version=pred_out["model_version"],
                explanation=pred_out["explanation"],
            )

            tag = "REAL+SIM" if not is_sim else "SIMULATED"
            level_label = LEVEL_NAMES.get(pred.alert_level, "?")

            self.stdout.write(
                f"  Source : [{tag}] {src}\n"
                f"  Stored : 1h={obs.gauge_rain_1h_mm}mm  24h={obs.gauge_rain_24h_mm}mm  "
                f"RH={obs.humidity_pct}%  Soil={obs.soil_moisture}\n"
                f"  Predict: 3h rain={pred.rain_next_3h_mm:.1f}mm  "
                f"Level={pred.alert_level} ({level_label})  "
                f"Confidence={int(pred.alert_probability * 100)}%  "
                f"Depth={pred.inundation_depth_cm:.1f}cm  "
                f"Area={pred.flooded_area_pct:.1f}%\n"
            )

            if dispatch_alerts and pred.alert_level >= 2:
                dispatch_region_alert(reg, pred, sent_by="Automated Scheduled Trigger")
                self.stdout.write(self.style.WARNING(f"  -> Dispatched alerts for {reg.name}"))

        self.stdout.write(self.style.SUCCESS(f"{'='*62}"))
        self.stdout.write(self.style.SUCCESS("Fetch complete. All observations and predictions stored."))
        self.stdout.write(self.style.SUCCESS(f"{'='*62}\n"))
