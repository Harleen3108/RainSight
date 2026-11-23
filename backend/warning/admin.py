from django.contrib import admin
from .models import (
    Region, Station, Observation, Prediction,
    Subscriber, SavedPlace, Alert, AlertDelivery,
    CitizenReport, Shelter, MLModel
)


@admin.register(Region)
class RegionAdmin(admin.ModelAdmin):
    list_display = ('name', 'district', 'latitude', 'longitude', 'elevation_m', 'curve_number', 'drainage_capacity_mm_hr')
    search_fields = ('name', 'district')


@admin.register(Station)
class StationAdmin(admin.ModelAdmin):
    list_display = ('name', 'station_type', 'region', 'active')
    list_filter = ('station_type', 'active')


@admin.register(Observation)
class ObservationAdmin(admin.ModelAdmin):
    list_display = ('region', 'timestamp', 'radar_dbz', 'sat_rain_mm_hr', 'gauge_rain_1h_mm', 'quality_flag', 'is_simulated')
    list_filter = ('quality_flag', 'is_simulated', 'region')


@admin.register(Prediction)
class PredictionAdmin(admin.ModelAdmin):
    list_display = ('region', 'created_at', 'alert_level', 'rain_next_3h_mm', 'inundation_depth_cm', 'flooded_area_pct', 'model_version')
    list_filter = ('alert_level', 'model_version', 'region')


@admin.register(Subscriber)
class SubscriberAdmin(admin.ModelAdmin):
    list_display = ('phone', 'name', 'language', 'channel', 'active', 'created_at')
    list_filter = ('language', 'channel', 'active')


@admin.register(SavedPlace)
class SavedPlaceAdmin(admin.ModelAdmin):
    list_display = ('label', 'subscriber', 'region', 'latitude', 'longitude')


@admin.register(Alert)
class AlertAdmin(admin.ModelAdmin):
    list_display = ('region', 'level', 'created_at', 'sent_by')
    list_filter = ('level', 'region')


@admin.register(AlertDelivery)
class AlertDeliveryAdmin(admin.ModelAdmin):
    list_display = ('alert', 'subscriber', 'channel', 'status', 'sent_at')
    list_filter = ('status', 'channel')


@admin.register(CitizenReport)
class CitizenReportAdmin(admin.ModelAdmin):
    list_display = ('region', 'water_level', 'reported_at', 'verified', 'verified_by')
    list_filter = ('water_level', 'verified')


@admin.register(Shelter)
class ShelterAdmin(admin.ModelAdmin):
    list_display = ('name', 'region', 'capacity', 'contact_phone', 'is_active')
    list_filter = ('is_active', 'region')


@admin.register(MLModel)
class MLModelAdmin(admin.ModelAdmin):
    list_display = ('version', 'algorithm', 'trained_at', 'is_active')
