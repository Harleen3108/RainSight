from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    RegionViewSet, CurrentAlertView, RiskMapGeoJSONView,
    ShelterListView, CitizenReportViewSet, SubscribeView,
    ManualPredictView, SendAlertView, HistoryMetricsView
)

router = DefaultRouter()
router.register(r'regions', RegionViewSet, basename='region')
router.register(r'reports', CitizenReportViewSet, basename='report')

urlpatterns = [
    # Citizen Home & Hyperlocal warning
    path('alerts/current/', CurrentAlertView.as_view(), name='current-alert'),

    # Leaflet GeoJSON Risk Map
    path('map/risk/', RiskMapGeoJSONView.as_view(), name='risk-map-geojson'),

    # Shelters
    path('shelters/', ShelterListView.as_view(), name='shelter-list'),

    # Subscriptions
    path('subscribe/', SubscribeView.as_view(), name='subscribe'),

    # Manual prediction simulation
    path('predict/', ManualPredictView.as_view(), name='manual-predict'),

    # Authority send alert
    path('alerts/send/', SendAlertView.as_view(), name='send-alert'),

    # Historical metrics and accuracy
    path('history/', HistoryMetricsView.as_view(), name='history-metrics'),

    # Viewsets (regions and reports)
    path('', include(router.urls)),
]
