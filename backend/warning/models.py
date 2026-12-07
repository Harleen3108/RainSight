from django.db import models
from django.utils import timezone


class Region(models.Model):
    """
    Geographic ward, municipal zone, or watershed region.
    """
    name = models.CharField(max_length=120, unique=True)
    district = models.CharField(max_length=120, blank=True, default='')
    latitude = models.FloatField(help_text="Centroid latitude")
    longitude = models.FloatField(help_text="Centroid longitude")
    boundary = models.JSONField(
        default=dict,
        blank=True,
        help_text="GeoJSON Polygon/MultiPolygon coordinates or boundary metadata"
    )
    elevation_m = models.FloatField(default=100.0, help_text="Average elevation in meters")
    slope_pct = models.FloatField(default=1.5, help_text="Average slope percentage")
    curve_number = models.FloatField(
        default=80.0,
        help_text="SCS Runoff Curve Number (CN: typically 60-98 for urban/semi-urban)"
    )
    drainage_capacity_mm_hr = models.FloatField(
        default=15.0,
        help_text="Drainage/pumping throughput capacity in mm/hr"
    )
    area_km2 = models.FloatField(default=10.0, help_text="Area in square kilometers")
    population = models.IntegerField(default=50000, help_text="Estimated resident population")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.district})" if self.district else self.name


class Station(models.Model):
    """
    Physical or virtual monitoring sensor/station.
    """
    STATION_TYPES = [
        ('ground_gauge', 'Ground Rain Gauge'),
        ('radar_grid', 'Doppler Radar Pixel'),
        ('satellite_grid', 'Satellite Ingestion Node'),
        ('nwp_node', 'NWP Grid Point'),
    ]

    name = models.CharField(max_length=120)
    station_type = models.CharField(max_length=30, choices=STATION_TYPES, default='ground_gauge')
    latitude = models.FloatField()
    longitude = models.FloatField()
    region = models.ForeignKey(Region, on_delete=models.SET_NULL, null=True, blank=True, related_name='stations')
    active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} [{self.station_type}]"


class Observation(models.Model):
    """
    Raw and fused environmental inputs across satellite, radar, gauge, and weather models.
    Separates raw metrics from processed data. Supports missing values and sensor failure.
    """
    QUALITY_FLAGS = [
        ('nominal', 'Good Quality - All Sources Active'),
        ('partial', 'Partial Quality - Some Sensors Imputed/Missing'),
        ('degraded', 'Degraded - Key Data Missing'),
    ]

    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name='observations')
    timestamp = models.DateTimeField(default=timezone.now, db_index=True)

    # Satellite
    sat_rain_mm_hr = models.FloatField(null=True, blank=True, help_text="Satellite estimated rain rate (mm/hr)")
    sat_cloud_top_temp_k = models.FloatField(null=True, blank=True, help_text="Cloud-top brightness temperature (Kelvin)")

    # Doppler Radar
    radar_dbz = models.FloatField(null=True, blank=True, help_text="Max radar reflectivity factor (dBZ)")

    # Ground Observations
    gauge_rain_1h_mm = models.FloatField(null=True, blank=True, help_text="Ground rain gauge past 1h (mm)")
    gauge_rain_24h_mm = models.FloatField(null=True, blank=True, help_text="Ground rain gauge past 24h (mm)")
    humidity_pct = models.FloatField(null=True, blank=True, help_text="Relative humidity (%)")
    soil_moisture = models.FloatField(null=True, blank=True, help_text="Volumetric soil moisture fraction (0.0 - 1.0)")

    # Numerical Weather Prediction (NWP)
    nwp_rain_next_3h_mm = models.FloatField(null=True, blank=True, help_text="Forecast rainfall for next 3 hours (mm)")

    # Data Quality & Provenance
    quality_flag = models.CharField(max_length=20, choices=QUALITY_FLAGS, default='nominal')
    is_simulated = models.BooleanField(default=False, help_text="Explicitly flags whether synthetic/demo data was used")
    data_source = models.CharField(max_length=100, default='', blank=True, help_text="Named origin of this observation (e.g. 'Open-Meteo + Simulated Components')")
    fetched_at = models.DateTimeField(null=True, blank=True, help_text="Timestamp when data was fetched from external API")

    class Meta:
        ordering = ['-timestamp']
        indexes = [
            models.Index(fields=['region', 'timestamp']),
        ]

    def __str__(self):
        return f"Obs for {self.region.name} at {self.timestamp:%Y-%m-%d %H:%M}"


class Prediction(models.Model):
    """
    AI/ML predicted 3-hour rainfall, warning category, and hydrological inundation estimate.
    """
    ALERT_LEVELS = [
        (0, 'Green - Normal / No Flood Risk'),
        (1, 'Yellow - Watch / Rain Likely'),
        (2, 'Orange - Warning / Heavy Rain & Street Flooding'),
        (3, 'Red - Critical Emergency / Severe Inundation'),
    ]

    observation = models.ForeignKey(
        Observation,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='predictions'
    )
    region = models.ForeignKey(Region, on_delete=models.CASCADE, related_name='predictions')
    created_at = models.DateTimeField(default=timezone.now, db_index=True)

    # Prediction outputs
    rain_next_3h_mm = models.FloatField(help_text="Predicted cumulative rain in next 3 hours (mm)")
    alert_level = models.IntegerField(choices=ALERT_LEVELS, default=0)
    alert_probability = models.FloatField(default=0.85, help_text="Model confidence probability (0.0 to 1.0)")

    # Hydrological Inundation estimation
    runoff_mm = models.FloatField(default=0.0, help_text="Surface runoff generated (SCS-CN model)")
    inundation_depth_cm = models.FloatField(default=0.0, help_text="Estimated average low-lying water depth (cm)")
    flooded_area_pct = models.FloatField(default=0.0, help_text="Estimated percentage of region area inundated")

    # Transparency & Versioning
    model_version = models.CharField(max_length=50, default='rf-v1.0.0')
    explanation = models.JSONField(
        default=dict,
        help_text="Dictionary detailing source agreement, sensor weights, and factor contributions"
    )

    class Meta:
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['region', 'created_at']),
            models.Index(fields=['alert_level']),
        ]

    def __str__(self):
        return f"{self.region.name} - Level {self.alert_level} ({self.rain_next_3h_mm:.1f} mm) @ {self.created_at:%H:%M}"


class Subscriber(models.Model):
    """
    Citizen or authority subscriber for emergency notifications.
    No login required for citizens to sign up.
    """
    LANG_CHOICES = [
        ('en', 'English'),
        ('hi', 'Hindi'),
        ('pa', 'Punjabi'),
    ]
    CHANNELS = [
        ('sms', 'SMS'),
        ('whatsapp', 'WhatsApp'),
        ('push', 'Web Push'),
        ('console', 'Console/Log Test Channel'),
    ]

    name = models.CharField(max_length=120, blank=True, default='')
    phone = models.CharField(max_length=20, unique=True)
    language = models.CharField(max_length=5, choices=LANG_CHOICES, default='en')
    channel = models.CharField(max_length=20, choices=CHANNELS, default='sms')
    active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.phone} ({self.get_language_display()})"


class SavedPlace(models.Model):
    """
    Personalized places saved by a subscriber (e.g. Home, School, Farm).
    """
    subscriber = models.ForeignKey(Subscriber, on_delete=models.CASCADE, related_name='saved_places')
    label = models.CharField(max_length=80, help_text="e.g. Home, School, Shop, Farm")
    latitude = models.FloatField()
    longitude = models.FloatField()
    region = models.ForeignKey(Region, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"{self.label} ({self.subscriber.phone})"


class Alert(models.Model):
    """
    Sent emergency bulletin / alert broadcast.
    """
    prediction = models.ForeignKey(Prediction, on_delete=models.SET_NULL, null=True, blank=True, related_name='alerts')
    region = models.ForeignKey(Region, on_delete=models.CASCADE, null=True, blank=True, related_name='alerts')
    level = models.IntegerField(default=0)
    message_en = models.TextField(help_text="Plain language message in English")
    message_hi = models.TextField(help_text="Plain language message in Hindi")
    message_pa = models.TextField(help_text="Plain language message in Punjabi")
    created_at = models.DateTimeField(default=timezone.now)
    sent_by = models.CharField(max_length=100, default='System / Automated Trigger')

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Level {self.level} Alert - {self.created_at:%Y-%m-%d %H:%M}"


class AlertDelivery(models.Model):
    """
    Audit log of dispatched messages to subscribers.
    """
    STATUS_CHOICES = [
        ('queued', 'Queued'),
        ('sent', 'Sent / Delivered'),
        ('failed', 'Failed'),
    ]

    alert = models.ForeignKey(Alert, on_delete=models.CASCADE, related_name='deliveries')
    subscriber = models.ForeignKey(Subscriber, on_delete=models.CASCADE, related_name='deliveries')
    channel = models.CharField(max_length=20, default='sms')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='sent')
    details = models.TextField(blank=True, default='')
    sent_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"Delivery to {self.subscriber.phone} [{self.status}]"


class CitizenReport(models.Model):
    """
    Crowdsourced flood reporting from citizens.
    """
    WATER_LEVEL_CHOICES = [
        ('ankle', 'Ankle Deep (~10-15 cm)'),
        ('knee', 'Knee Deep (~40-50 cm)'),
        ('waist', 'Waist Deep or higher (>90 cm)'),
    ]

    latitude = models.FloatField()
    longitude = models.FloatField()
    region = models.ForeignKey(Region, on_delete=models.SET_NULL, null=True, blank=True, related_name='citizen_reports')
    photo = models.ImageField(upload_to='citizen_reports/%Y/%m/', null=True, blank=True)
    water_level = models.CharField(max_length=20, choices=WATER_LEVEL_CHOICES, default='ankle')
    description = models.CharField(max_length=255, blank=True, default='')
    reported_at = models.DateTimeField(default=timezone.now)
    verified = models.BooleanField(default=False)
    verified_by = models.CharField(max_length=100, blank=True, default='')

    class Meta:
        ordering = ['-reported_at']

    def __str__(self):
        return f"Report {self.water_level} at ({self.latitude:.4f}, {self.longitude:.4f}) - Verified: {self.verified}"


class Shelter(models.Model):
    """
    Designated safe relief shelters.
    """
    name = models.CharField(max_length=150)
    address = models.CharField(max_length=255, blank=True, default='')
    latitude = models.FloatField()
    longitude = models.FloatField()
    capacity = models.IntegerField(default=200, help_text="Number of people accommodated")
    contact_phone = models.CharField(max_length=30, blank=True, default='')
    region = models.ForeignKey(Region, on_delete=models.SET_NULL, null=True, blank=True, related_name='shelters')
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.name} (Cap: {self.capacity})"


class MLModel(models.Model):
    """
    Machine Learning model registry and version log.
    """
    version = models.CharField(max_length=50, unique=True)
    algorithm = models.CharField(max_length=100, default='RandomForestRegressor + Classifier')
    trained_at = models.DateTimeField(default=timezone.now)
    metrics = models.JSONField(default=dict, help_text="MAE, RMSE, F1, Accuracy metrics")
    file_path = models.CharField(max_length=255, help_text="Path to persisted joblib file")
    is_active = models.BooleanField(default=True)

    def __str__(self):
        return f"Model {self.version} ({self.algorithm})"
