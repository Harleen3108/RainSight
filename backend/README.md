# RainWatch Backend

Structured, decoupled Django REST Framework backend for the AI/ML heavy rainfall early warning and inundation prediction system.

---

## Directory Structure

```
backend/
├── manage.py
├── requirements.txt
├── .env.example
├── rainwatch/                  # Django project configuration
│   ├── settings.py             # SQLite, DRF, CORS, media & ML models directory
│   ├── urls.py                 # Admin + /api/ routing
│   ├── wsgi.py
│   └── asgi.py
├── warning/                    # Core application
│   ├── models.py               # Database schema (Region, Station, Observation, Prediction, etc.)
│   ├── serializers.py          # DRF serializers with validation
│   ├── views.py                # REST API endpoints (citizen, authority, GeoJSON, reports)
│   ├── urls.py                 # /api/ endpoints routing
│   ├── admin.py                # Django Admin integration
│   ├── services/               # Modular domain & scientific logic
│   │   ├── fusion.py           # Marshall-Palmer (Z=200*R^1.6) & sensor blending
│   │   ├── ml.py               # Random Forest regression, classification, explainability
│   │   ├── inundation.py       # SCS-CN runoff & flood depth/area calculation
│   │   ├── open_meteo.py       # Live Open-Meteo weather client with fallbacks
│   │   └── alerts.py           # Multilingual (EN, HI, PA) messages & dispatchers
│   ├── management/commands/    # Management tools
│   │   ├── train_model.py      # Train and register Random Forest model
│   │   ├── seed_demo.py        # Seed realistic regions, stations, shelters, reports
│   │   └── fetch_data.py       # Live weather ingestion from Open-Meteo
│   └── tests/                  # Automated test suite
│       ├── test_fusion.py      # Marshall-Palmer & sensor blending tests
│       ├── test_inundation.py  # Hydrology & depth tests
│       ├── test_ml.py          # ML model & explainability tests
│       └── test_api.py         # DRF endpoints tests
└── ml_models/                  # Persisted joblib model artifacts
```

---

## Quickstart

### 1. Install Dependencies
```powershell
pip install -r requirements.txt
```

### 2. Apply Database Migrations
```powershell
python manage.py migrate
```

### 3. Train Machine Learning Models
```powershell
python manage.py train_model
```

### 4. Seed Realistic Demonstration Data
```powershell
python manage.py seed_demo
```

### 5. Run Ingestion from Open-Meteo (Optional / Live Weather)
```powershell
python manage.py fetch_data
```

### 6. Run the Test Suite
```powershell
python manage.py test warning.tests
```

### 7. Start the Development Server
```powershell
python manage.py runserver 8000
```
The API is available at `http://localhost:8000/api/` and the Django Admin at `http://localhost:8000/admin/`.

---

## Key REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/alerts/current/?lat=&lon=&lang=` | Hyperlocal alert badge, plain-language action advice, nearest shelter |
| `GET` | `/api/regions/` | List regions ranked by risk with latest predictions |
| `GET` | `/api/regions/<id>/` | Detailed region metrics, 12h observation trend, prediction history |
| `GET` | `/api/map/risk/` | GeoJSON FeatureCollection for Leaflet risk maps |
| `GET` | `/api/shelters/?lat=&lon=` | Emergency relief shelters sorted by proximity |
| `POST` | `/api/reports/` | Submit crowdsourced citizen flood report (photo, water level) |
| `GET` | `/api/reports/` | List citizen reports (authority view) |
| `PATCH` | `/api/reports/<id>/verify/` | Verify/reject citizen flood report |
| `POST` | `/api/subscribe/` | Citizen alert subscription (phone, language: `en`/`hi`/`pa`, saved places) |
| `POST` | `/api/predict/` | Manual 4-source data fusion & ML prediction simulation |
| `POST` | `/api/alerts/send/` | Authority broadcast alert trigger |
| `GET` | `/api/history/` | Event history, level distribution, and model metrics |
