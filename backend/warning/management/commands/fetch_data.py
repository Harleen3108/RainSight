from django.core.management.base import BaseCommand
from django.utils import timezone
from warning.models import Region, Observation, Prediction
from warning.services.open_meteo import fetch_live_weather
from warning.services.fusion import fuse_observations
from warning.services.ml import predict_rainfall
from warning.services.inundation import estimate_inundation
from warning.services.alerts import dispatch_region_alert


class Command(BaseCommand):
    help = 'Fetch real-time weather from Open-Meteo for monitored regions, fuse observations, and run prediction pipeline.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--dispatch-alerts',
            action='store_true',
            help='Automatically dispatch notification alerts if alert level is elevated (>= 2).'
        )

    def handle(self, *args, **options):
        dispatch_alerts = options.get('dispatch_alerts', False)
        regions = Region.objects.all()

        if not regions.exists():
            self.stdout.write(self.style.WARNING("No regions found in database. Run 'python manage.py seed_demo' first."))
            return

        self.stdout.write(f"Fetching live data for {regions.count()} regions from Open-Meteo...")

        for reg in regions:
            weather_data = fetch_live_weather(reg.latitude, reg.longitude)
            is_sim = weather_data.get('is_simulated', False)

            # Record observation
            obs = Observation.objects.create(
                region=reg,
                timestamp=timezone.now(),
                sat_rain_mm_hr=weather_data.get('sat_rain_mm_hr'),
                sat_cloud_top_temp_k=weather_data.get('sat_cloud_top_temp_k'),
                radar_dbz=weather_data.get('radar_dbz'),
                gauge_rain_1h_mm=weather_data.get('gauge_rain_1h_mm'),
                gauge_rain_24h_mm=weather_data.get('gauge_rain_24h_mm'),
                humidity_pct=weather_data.get('humidity_pct'),
                soil_moisture=weather_data.get('soil_moisture'),
                nwp_rain_next_3h_mm=weather_data.get('nwp_rain_next_3h_mm'),
                quality_flag='nominal' if not is_sim else 'partial',
                is_simulated=is_sim
            )

            # Data fusion
            fused = fuse_observations(
                sat_rain_mm_hr=obs.sat_rain_mm_hr,
                sat_cloud_top_temp_k=obs.sat_cloud_top_temp_k,
                radar_dbz=obs.radar_dbz,
                gauge_rain_1h_mm=obs.gauge_rain_1h_mm,
                gauge_rain_24h_mm=obs.gauge_rain_24h_mm,
                humidity_pct=obs.humidity_pct,
                soil_moisture=obs.soil_moisture,
                nwp_rain_next_3h_mm=obs.nwp_rain_next_3h_mm
            )

            # ML prediction
            pred_out = predict_rainfall(fused['features'])

            # Hydrological Inundation estimation
            inun_out = estimate_inundation(
                rainfall_3h_mm=pred_out['rain_next_3h_mm'],
                curve_number=reg.curve_number,
                slope_pct=reg.slope_pct,
                drainage_capacity_mm_hr=reg.drainage_capacity_mm_hr
            )

            pred = Prediction.objects.create(
                observation=obs,
                region=reg,
                created_at=timezone.now(),
                rain_next_3h_mm=pred_out['rain_next_3h_mm'],
                alert_level=pred_out['alert_level'],
                alert_probability=pred_out['alert_probability'],
                runoff_mm=inun_out['runoff_mm'],
                inundation_depth_cm=inun_out['inundation_depth_cm'],
                flooded_area_pct=inun_out['flooded_area_pct'],
                model_version=pred_out['model_version'],
                explanation=pred_out['explanation']
            )

            src_tag = "LIVE" if not is_sim else "SIMULATED"
            self.stdout.write(
                f"[{src_tag}] {reg.name}: 3h Rain = {pred.rain_next_3h_mm:.1f} mm, "
                f"Level = {pred.alert_level} ({pred.get_alert_level_display()}), "
                f"Flood Depth = {pred.inundation_depth_cm} cm"
            )

            if dispatch_alerts and pred.alert_level >= 2:
                dispatch_region_alert(reg, pred, sent_by="Automated Scheduled Trigger")
                self.stdout.write(self.style.WARNING(f"  -> Dispatched alerts for {reg.name}"))

        self.stdout.write(self.style.SUCCESS("Data ingestion, fusion, and predictions finished successfully."))
