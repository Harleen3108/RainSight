from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
import random

from warning.models import (
    Region, Station, Observation, Prediction,
    Subscriber, SavedPlace, Shelter, CitizenReport, Alert
)
from warning.services.fusion import fuse_observations
from warning.services.ml import predict_rainfall, train_rainfall_models
from warning.services.inundation import estimate_inundation
from warning.services.alerts import generate_multilingual_alert_messages, dispatch_region_alert


class Command(BaseCommand):
    help = 'Seed realistic flood-prone regions, stations, shelters, observations, and initial predictions.'

    def handle(self, *args, **options):
        self.stdout.write("Ensuring ML model is trained...")
        train_rainfall_models()

        self.stdout.write("Clearing previous demo records...")
        Alert.objects.all().delete()
        CitizenReport.objects.all().delete()
        SavedPlace.objects.all().delete()
        Subscriber.objects.all().delete()
        Shelter.objects.all().delete()
        Station.objects.all().delete()
        Prediction.objects.all().delete()
        Observation.objects.all().delete()
        Region.objects.all().delete()

        # 1. Monitored Regions (Urban wards with realistic hydrology)
        regions_data = [
            {
                'name': 'Ludhiana - Buddha Nullah Corridor',
                'district': 'Ludhiana',
                'latitude': 30.9010,
                'longitude': 75.8573,
                'elevation_m': 244.0,
                'slope_pct': 0.6,
                'curve_number': 89.0,  # Dense urban, high runoff
                'drainage_capacity_mm_hr': 10.0,
                'area_km2': 18.5,
                'population': 165000,
                'target_scenario': 'red',  # Severe flood demo
            },
            {
                'name': 'Amritsar - Old Walled City Zone',
                'district': 'Amritsar',
                'latitude': 31.6200,
                'longitude': 74.8765,
                'elevation_m': 232.0,
                'slope_pct': 0.9,
                'curve_number': 86.0,
                'drainage_capacity_mm_hr': 12.0,
                'area_km2': 14.2,
                'population': 140000,
                'target_scenario': 'orange',  # Heavy rain demo
            },
            {
                'name': 'Patiala - Badi Nadi Lowlands',
                'district': 'Patiala',
                'latitude': 30.3398,
                'longitude': 76.3869,
                'elevation_m': 250.0,
                'slope_pct': 0.8,
                'curve_number': 84.0,
                'drainage_capacity_mm_hr': 14.0,
                'area_km2': 16.0,
                'population': 90000,
                'target_scenario': 'yellow',  # Rain watch demo
            },
            {
                'name': 'Jalandhar - Central Low-Lying Wards',
                'district': 'Jalandhar',
                'latitude': 31.3260,
                'longitude': 75.5762,
                'elevation_m': 228.0,
                'slope_pct': 1.1,
                'curve_number': 82.0,
                'drainage_capacity_mm_hr': 15.0,
                'area_km2': 21.0,
                'population': 110000,
                'target_scenario': 'yellow',
            },
            {
                'name': 'Chandigarh - Sukhna Watershed',
                'district': 'Chandigarh',
                'latitude': 30.7415,
                'longitude': 76.8185,
                'elevation_m': 321.0,
                'slope_pct': 2.8,  # Better slope & drainage
                'curve_number': 74.0,
                'drainage_capacity_mm_hr': 24.0,
                'area_km2': 25.0,
                'population': 85000,
                'target_scenario': 'green',  # Normal weather demo
            },
        ]

        regions = {}
        for r_info in regions_data:
            scenario = r_info.pop('target_scenario')
            reg = Region.objects.create(**r_info)
            reg._target_scenario = scenario
            regions[reg.name] = reg

        self.stdout.write(f"Created {len(regions)} monitored regions.")

        # 2. Monitoring Stations
        for reg in regions.values():
            Station.objects.create(
                name=f"{reg.district} Doppler Radar Grid",
                station_type='radar_grid',
                latitude=reg.latitude + 0.005,
                longitude=reg.longitude + 0.005,
                region=reg,
                active=True
            )
            Station.objects.create(
                name=f"{reg.name} Automatic Rain Gauge",
                station_type='ground_gauge',
                latitude=reg.latitude - 0.004,
                longitude=reg.longitude - 0.003,
                region=reg,
                active=True
            )

        # 3. Shelters
        shelters_data = [
            ('Ludhiana Community Center & Relief Hall', 30.9080, 75.8620, 500, '+91 161 2400100', 'Ludhiana - Buddha Nullah Corridor'),
            ('Govt Senior Secondary School Shelter', 30.8950, 75.8510, 350, '+91 161 2400101', 'Ludhiana - Buddha Nullah Corridor'),
            ('Amritsar Municipal Disaster Relief Camp', 31.6250, 74.8820, 600, '+91 183 2500200', 'Amritsar - Old Walled City Zone'),
            ('Khalsa College Sports Complex Relief Center', 31.6350, 74.8550, 450, '+91 183 2500201', 'Amritsar - Old Walled City Zone'),
            ('Patiala Gymkhana Emergency Relief Hall', 30.3450, 76.3920, 400, '+91 175 2200300', 'Patiala - Badi Nadi Lowlands'),
            ('Jalandhar Red Cross Disaster Hall', 31.3320, 75.5820, 300, '+91 181 2400400', 'Jalandhar - Central Low-Lying Wards'),
            ('Chandigarh Sector 26 Community Safe Center', 30.7380, 76.8120, 500, '+91 172 2700500', 'Chandigarh - Sukhna Watershed'),
        ]

        for name, lat, lon, cap, phone, reg_name in shelters_data:
            reg = regions.get(reg_name)
            Shelter.objects.create(
                name=name,
                address=f"Near main arterial route, {reg.district if reg else ''}",
                latitude=lat,
                longitude=lon,
                capacity=cap,
                contact_phone=phone,
                region=reg,
                is_active=True
            )

        # 4. Subscribers and Saved Places
        sub1 = Subscriber.objects.create(
            name='Gurpreet Singh',
            phone='+919876543210',
            language='pa',
            channel='sms'
        )
        SavedPlace.objects.create(
            subscriber=sub1,
            label='Home',
            latitude=30.9020,
            longitude=75.8560,
            region=regions['Ludhiana - Buddha Nullah Corridor']
        )
        SavedPlace.objects.create(
            subscriber=sub1,
            label='Shop',
            latitude=30.8980,
            longitude=75.8520,
            region=regions['Ludhiana - Buddha Nullah Corridor']
        )

        sub2 = Subscriber.objects.create(
            name='Priya Sharma',
            phone='+919812345678',
            language='hi',
            channel='sms'
        )
        SavedPlace.objects.create(
            subscriber=sub2,
            label='Residence',
            latitude=31.6210,
            longitude=74.8750,
            region=regions['Amritsar - Old Walled City Zone']
        )

        sub3 = Subscriber.objects.create(
            name='Amit Patel',
            phone='+919988776655',
            language='en',
            channel='sms'
        )
        SavedPlace.objects.create(
            subscriber=sub3,
            label='Office',
            latitude=30.7420,
            longitude=76.8170,
            region=regions['Chandigarh - Sukhna Watershed']
        )

        # 5. Populate Historical & Current Observations & Predictions for each region
        now = timezone.now()
        for reg in regions.values():
            scenario = getattr(reg, '_target_scenario', 'green')

            if scenario == 'red':
                sat_rain = 32.0
                cloud_temp = 208.0
                radar_dbz = 52.0
                gauge_1h = 28.0
                gauge_24h = 82.0
                humidity = 95.0
                soil_moist = 0.88
                nwp_3h = 78.0
            elif scenario == 'orange':
                sat_rain = 18.0
                cloud_temp = 224.0
                radar_dbz = 43.0
                gauge_1h = 16.0
                gauge_24h = 44.0
                humidity = 88.0
                soil_moist = 0.74
                nwp_3h = 48.0
            elif scenario == 'yellow':
                sat_rain = 8.0
                cloud_temp = 242.0
                radar_dbz = 32.0
                gauge_1h = 6.0
                gauge_24h = 18.0
                humidity = 78.0
                soil_moist = 0.55
                nwp_3h = 24.0
            else:  # green
                sat_rain = 0.2
                cloud_temp = 274.0
                radar_dbz = 8.0
                gauge_1h = 0.0
                gauge_24h = 2.0
                humidity = 60.0
                soil_moist = 0.28
                nwp_3h = 1.0

            # Generate past 6 hours trend
            for hours_ago in range(6, -1, -1):
                t = now - timedelta(hours=hours_ago)
                scale = 1.0 - (hours_ago * 0.12)

                obs = Observation.objects.create(
                    region=reg,
                    timestamp=t,
                    sat_rain_mm_hr=max(0.0, round(sat_rain * scale, 2)),
                    sat_cloud_top_temp_k=round(cloud_temp + (hours_ago * 2.0), 1),
                    radar_dbz=max(0.0, round(radar_dbz * scale, 1)),
                    gauge_rain_1h_mm=max(0.0, round(gauge_1h * scale, 2)),
                    gauge_rain_24h_mm=max(0.0, round(gauge_24h + (hours_ago * 3.0), 2)),
                    humidity_pct=round(humidity * scale, 1),
                    soil_moisture=round(soil_moist * scale, 3),
                    nwp_rain_next_3h_mm=max(0.0, round(nwp_3h * scale, 2)),
                    quality_flag='nominal',
                    is_simulated=True
                )

                # Predict for this observation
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
                pred_out = predict_rainfall(fused['features'])
                inun_out = estimate_inundation(
                    rainfall_3h_mm=pred_out['rain_next_3h_mm'],
                    curve_number=reg.curve_number,
                    slope_pct=reg.slope_pct,
                    drainage_capacity_mm_hr=reg.drainage_capacity_mm_hr
                )

                p = Prediction.objects.create(
                    observation=obs,
                    region=reg,
                    created_at=t,
                    rain_next_3h_mm=pred_out['rain_next_3h_mm'],
                    alert_level=pred_out['alert_level'],
                    alert_probability=pred_out['alert_probability'],
                    runoff_mm=inun_out['runoff_mm'],
                    inundation_depth_cm=inun_out['inundation_depth_cm'],
                    flooded_area_pct=inun_out['flooded_area_pct'],
                    model_version=pred_out['model_version'],
                    explanation=pred_out['explanation']
                )

                # Send initial alert for high risk regions at current time
                if hours_ago == 0 and p.alert_level >= 2:
                    dispatch_region_alert(reg, p, sent_by="Automated Seeder / Heavy Rain Alert")

        # 6. Citizen Reports
        CitizenReport.objects.create(
            region=regions['Ludhiana - Buddha Nullah Corridor'],
            latitude=30.9025,
            longitude=75.8580,
            water_level='waist',
            description='Water entering residential ground floors near Buddha Nullah bridge.',
            reported_at=now - timedelta(minutes=45),
            verified=True,
            verified_by='Municipal Officer Harpreet'
        )
        CitizenReport.objects.create(
            region=regions['Amritsar - Old Walled City Zone'],
            latitude=31.6215,
            longitude=74.8760,
            water_level='knee',
            description='Underpass blocked near Hall Gate. Vehicles stranded.',
            reported_at=now - timedelta(minutes=25),
            verified=True,
            verified_by='Control Room 112'
        )
        CitizenReport.objects.create(
            region=regions['Amritsar - Old Walled City Zone'],
            latitude=31.6230,
            longitude=74.8780,
            water_level='ankle',
            description='Water pooling on footpath near Katra Jaimal Singh.',
            reported_at=now - timedelta(minutes=10),
            verified=False
        )

        self.stdout.write(self.style.SUCCESS(
            "Demo dataset seeded successfully!\n"
            "- 5 Monitored Regions (covering Green, Yellow, Orange, Red alerts)\n"
            "- Doppler Radar & Rain Gauge Stations\n"
            "- Emergency Reliever Shelters\n"
            "- Subscribers with Saved Places (Home, School, Shop)\n"
            "- Verified & Pending Citizen Flood Reports\n"
            "- Multi-language Alert Bulletins Dispatched"
        ))
