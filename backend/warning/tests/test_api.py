from django.test import TestCase
from django.urls import reverse
from rest_framework.test import APIClient
from rest_framework import status

from warning.models import Region, Observation, Prediction, Shelter, CitizenReport, Subscriber


class APITestCase(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.region = Region.objects.create(
            name='Test Ward 1',
            district='Test District',
            latitude=30.9000,
            longitude=75.8500,
            elevation_m=240.0,
            slope_pct=1.0,
            curve_number=85.0,
            drainage_capacity_mm_hr=12.0,
            area_km2=10.0,
            population=50000
        )
        self.prediction = Prediction.objects.create(
            region=self.region,
            rain_next_3h_mm=42.0,
            alert_level=2,
            alert_probability=0.88,
            runoff_mm=18.0,
            inundation_depth_cm=14.0,
            flooded_area_pct=22.0,
            explanation={'sources_agreed': ['radar', 'gauge']}
        )
        self.shelter = Shelter.objects.create(
            name='Test Relief Center',
            latitude=30.9050,
            longitude=75.8550,
            capacity=300,
            region=self.region
        )

    def test_list_regions(self):
        response = self.client.get('/api/regions/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]['name'], 'Test Ward 1')
        self.assertEqual(response.data[0]['latest_prediction']['alert_level'], 2)

    def test_region_detail(self):
        response = self.client.get(f'/api/regions/{self.region.id}/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['id'], self.region.id)
        self.assertIn('prediction_history', response.data)

    def test_current_alert_citizen(self):
        response = self.client.get('/api/alerts/current/?lat=30.901&lon=75.851&lang=hi')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['badge']['level'], 2)
        self.assertIn('primary_message', response.data)
        self.assertIn('messages_all_languages', response.data)
        self.assertEqual(response.data['nearest_shelter']['name'], 'Test Relief Center')

    def test_map_risk_geojson(self):
        response = self.client.get('/api/map/risk/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['type'], 'FeatureCollection')
        self.assertEqual(len(response.data['features']), 1)
        self.assertEqual(response.data['features'][0]['properties']['alert_level'], 2)

    def test_shelters_list(self):
        response = self.client.get('/api/shelters/?lat=30.9&lon=75.8')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertIn('distance_km', response.data[0])

    def test_submit_citizen_report_and_verify(self):
        # 1. Citizen submits report
        create_resp = self.client.post('/api/reports/', {
            'latitude': 30.902,
            'longitude': 75.852,
            'water_level': 'knee',
            'description': 'Water over curb near market'
        }, format='json')
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        report_id = create_resp.data['id']
        self.assertFalse(create_resp.data['verified'])

        # 2. Authority verifies report
        verify_resp = self.client.patch(f'/api/reports/{report_id}/verify/', {
            'verified': True,
            'verified_by': 'Admin Officer'
        }, format='json')
        self.assertEqual(verify_resp.status_code, status.HTTP_200_OK)
        self.assertTrue(verify_resp.data['verified'])

    def test_subscribe(self):
        response = self.client.post('/api/subscribe/', {
            'phone': '+919876543210',
            'name': 'Test User',
            'language': 'pa',
            'channel': 'sms',
            'places': [
                {'label': 'Home', 'latitude': 30.901, 'longitude': 75.851}
            ]
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Subscriber.objects.filter(phone='+919876543210').exists())

    def test_manual_predict(self):
        response = self.client.post('/api/predict/', {
            'region_id': self.region.id,
            'sat_rain_mm_hr': 25.0,
            'sat_cloud_top_temp_k': 215.0,
            'radar_dbz': 48.0,
            'gauge_rain_1h_mm': 22.0,
            'gauge_rain_24h_mm': 55.0,
            'humidity_pct': 92.0,
            'soil_moisture': 0.82,
            'nwp_rain_next_3h_mm': 60.0
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('fusion', response.data)
        self.assertIn('prediction', response.data)
        self.assertIn('inundation', response.data)
        self.assertTrue(response.data['prediction']['rain_next_3h_mm'] > 30.0)

    def test_send_alert(self):
        response = self.client.post('/api/alerts/send/', {
            'region_id': self.region.id
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['status'], 'dispatched')

    def test_history_metrics(self):
        response = self.client.get('/api/history/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('total_predictions_logged', response.data)
        self.assertIn('active_model', response.data)
