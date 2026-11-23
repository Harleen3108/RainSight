from rest_framework import serializers
from .models import (
    Region, Station, Observation, Prediction, Subscriber,
    SavedPlace, Alert, AlertDelivery, CitizenReport, Shelter, MLModel
)


class StationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Station
        fields = '__all__'


class ObservationSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='region.name', read_only=True)

    class Meta:
        model = Observation
        fields = '__all__'


class PredictionSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='region.name', read_only=True)
    alert_level_display = serializers.CharField(source='get_alert_level_display', read_only=True)

    class Meta:
        model = Prediction
        fields = '__all__'


class RegionListSerializer(serializers.ModelSerializer):
    """
    Summary serializer for region listing (used on citizen home & authority ranked list).
    """
    latest_prediction = serializers.SerializerMethodField()

    class Meta:
        model = Region
        fields = [
            'id', 'name', 'district', 'latitude', 'longitude',
            'elevation_m', 'slope_pct', 'curve_number',
            'drainage_capacity_mm_hr', 'area_km2', 'population',
            'latest_prediction'
        ]

    def get_latest_prediction(self, obj):
        latest = obj.predictions.order_by('-created_at').first()
        if not latest:
            return None
        return {
            'id': latest.id,
            'alert_level': latest.alert_level,
            'alert_level_display': latest.get_alert_level_display(),
            'rain_next_3h_mm': latest.rain_next_3h_mm,
            'inundation_depth_cm': latest.inundation_depth_cm,
            'flooded_area_pct': latest.flooded_area_pct,
            'alert_probability': latest.alert_probability,
            'model_version': latest.model_version,
            'created_at': latest.created_at,
        }


class RegionDetailSerializer(serializers.ModelSerializer):
    """
    Comprehensive serializer for single region view, including history and why this alert.
    """
    latest_prediction = serializers.SerializerMethodField()
    recent_observations = serializers.SerializerMethodField()
    prediction_history = serializers.SerializerMethodField()

    class Meta:
        model = Region
        fields = [
            'id', 'name', 'district', 'latitude', 'longitude', 'boundary',
            'elevation_m', 'slope_pct', 'curve_number', 'drainage_capacity_mm_hr',
            'area_km2', 'population', 'latest_prediction', 'recent_observations',
            'prediction_history'
        ]

    def get_latest_prediction(self, obj):
        latest = obj.predictions.order_by('-created_at').first()
        if not latest:
            return None
        return PredictionSerializer(latest).data

    def get_recent_observations(self, obj):
        recent = obj.observations.order_by('-timestamp')[:12]
        return ObservationSerializer(recent, many=True).data

    def get_prediction_history(self, obj):
        preds = obj.predictions.order_by('-created_at')[:10]
        return PredictionSerializer(preds, many=True).data


class SavedPlaceSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='region.name', read_only=True)

    class Meta:
        model = SavedPlace
        fields = ['id', 'label', 'latitude', 'longitude', 'region', 'region_name']


class SubscriberSerializer(serializers.ModelSerializer):
    saved_places = SavedPlaceSerializer(many=True, read_only=True)

    class Meta:
        model = Subscriber
        fields = ['id', 'name', 'phone', 'language', 'channel', 'active', 'saved_places', 'created_at']


class SubscribeRequestSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=20)
    name = serializers.CharField(max_length=120, required=False, allow_blank=True, default='')
    language = serializers.ChoiceField(choices=['en', 'hi', 'pa'], default='en')
    channel = serializers.ChoiceField(choices=['sms', 'whatsapp', 'push', 'console'], default='sms')
    places = serializers.ListField(
        child=serializers.DictField(),
        required=False,
        default=list
    )


class CitizenReportSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='region.name', read_only=True)
    water_level_display = serializers.CharField(source='get_water_level_display', read_only=True)

    class Meta:
        model = CitizenReport
        fields = [
            'id', 'latitude', 'longitude', 'region', 'region_name',
            'photo', 'water_level', 'water_level_display', 'description',
            'reported_at', 'verified', 'verified_by'
        ]
        read_only_fields = ['id', 'reported_at', 'verified', 'verified_by']


class ShelterSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='region.name', read_only=True)
    distance_km = serializers.FloatField(read_only=True, required=False)

    class Meta:
        model = Shelter
        fields = [
            'id', 'name', 'address', 'latitude', 'longitude',
            'capacity', 'contact_phone', 'region', 'region_name',
            'is_active', 'distance_km'
        ]


class AlertSerializer(serializers.ModelSerializer):
    region_name = serializers.CharField(source='region.name', read_only=True)
    deliveries_count = serializers.IntegerField(source='deliveries.count', read_only=True)

    class Meta:
        model = Alert
        fields = [
            'id', 'prediction', 'region', 'region_name', 'level',
            'message_en', 'message_hi', 'message_pa', 'created_at',
            'sent_by', 'deliveries_count'
        ]


class SendAlertRequestSerializer(serializers.Serializer):
    region_id = serializers.IntegerField()
    custom_message = serializers.CharField(required=False, allow_blank=True)


class ManualPredictSerializer(serializers.Serializer):
    region_id = serializers.IntegerField(required=False, allow_null=True)
    sat_rain_mm_hr = serializers.FloatField(required=False, default=0.0)
    sat_cloud_top_temp_k = serializers.FloatField(required=False, default=265.0)
    radar_dbz = serializers.FloatField(required=False, default=10.0)
    gauge_rain_1h_mm = serializers.FloatField(required=False, default=0.0)
    gauge_rain_24h_mm = serializers.FloatField(required=False, default=0.0)
    humidity_pct = serializers.FloatField(required=False, default=70.0)
    soil_moisture = serializers.FloatField(required=False, default=0.40)
    nwp_rain_next_3h_mm = serializers.FloatField(required=False, default=0.0)
