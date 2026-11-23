# RainWatch (RainSight)
### AI/ML Heavy Rainfall Early Warning & Hyperlocal Inundation Prediction System

RainWatch is a web-based flood early warning platform that **fuses satellite, radar, ground-station, and weather-model (NWP) data**, uses **machine learning (Random Forest) to predict 3-hour rainfall**, and calculates **street-level flood inundation depth**. It delivers **plain-language, action-based alerts** to citizens in English, Hindi, and Punjabi, alongside a one-page command dashboard for municipal authorities.

---

## Architecture Overview

```
RainSight/
├── backend/                   # Python 3 + Django REST Framework API
│   ├── rainwatch/             # Settings, URLs, CORS & media routing
│   ├── warning/               # Domain models, serializers, views, tests
│   │   ├── services/          # Modular business & scientific logic
│   │   │   ├── fusion.py      # Marshall-Palmer (Z=200*R^1.6) & sensor blending
│   │   │   ├── ml.py          # Random Forest inference & explainability engine
│   │   │   ├── inundation.py  # SCS Curve Number runoff & ponding depth model
│   │   │   ├── open_meteo.py  # Live weather ingestion from Open-Meteo
│   │   │   └── alerts.py      # Trilingual (EN, HI, PA) messages & dispatchers
│   │   └── management/        # train_model, seed_demo, fetch_data commands
│   └── ml_models/             # Persisted joblib model pipelines
│
└── frontend/                  # React + Vite + Tailwind CSS PWA
    └── src/
        ├── api/               # API client connecting to Django backend
        ├── components/        # AlertBadge, WhyAlert, RiskMap, ShelterCard, etc.
        ├── hooks/             # useGeolocation, useSavedPlaces (localStorage)
        ├── i18n/              # English, Hindi, Punjabi translations
        └── pages/
            ├── citizen/       # Home (Badge + Action), Map (Leaflet), Report, Subscribe
            └── admin/         # Dashboard (Ranked list + Map), RegionDetail, Reports, Sandbox
```

---

## Getting Started

### 1. Run the Backend (Django + DRF)

```powershell
# Open terminal 1
cd backend

# Install dependencies (if not already installed)
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Train ML models & seed demonstration data
python manage.py train_model
python manage.py seed_demo

# Start the Django API server
python manage.py runserver 8000
```
- API Base: `http://localhost:8000/api/`
- Django Admin: `http://localhost:8000/admin/`

---

### 2. Run the Frontend (React + Vite)

```powershell
# Open terminal 2
cd frontend

# Start the Vite development server
npm run dev
```
- Open `http://localhost:5173` in your browser.

---

## Key Features

### Citizen Application (3 Simple Screens)
1. **Home Screen (`/`)**:
   - High-contrast, color-coded alert badge (**Green**, **Yellow**, **Orange**, **Red**).
   - **One single sentence of actionable advice** (e.g. *"Heavy rain approaching in 2 hours. Move vehicles to higher ground."*).
   - Auto-detect GPS or select ward/region.
   - Collapsible **"Why this alert?"** panel with a confidence meter and multi-source agreement checklist.
   - Nearest emergency shelter card with direct call and directions.
   - Saved places (Home, School, Work/Farm) stored in `localStorage`.
   - One-tap emergency calls (112, 1077, 108).
   - Instant language toggle (**English**, **हिंदी**, **ਪੰਜਾਬੀ**).
2. **Flood Risk Map (`/map`)**:
   - Interactive Leaflet map displaying colored region flood zones, water depths, emergency shelters, and verified citizen reports.
3. **Report Flooding (`/report`)**:
   - One-button citizen reporting form with water level selection (*Ankle*, *Knee*, *Waist*), photo upload, and GPS tagging.
4. **Subscribe (`/subscribe`)**:
   - Free SMS / WhatsApp alert subscription (no login required).

### Authority Dashboard (`/admin`)
1. **Command Dashboard (`/admin`)**:
   - Left: Live interactive risk map with report pins.
   - Right: Risk-ranked list of regions (highest risk first) with 3h rain forecast, inundation depth, and confidence.
   - One-click **"Send Alert"** modal with trilingual message preview before dispatching.
2. **Region Detail View (`/admin/regions/:id`)**:
   - Telemetry trend chart comparing Doppler Radar (dBZ), Rain Gauge (mm), Satellite (mm/hr), and NWP forecast.
   - Regional hydrological parameters (SCS Curve Number, drainage throughput, elevation, slope).
3. **Citizen Report Verification (`/admin/reports`)**:
   - Queue of incoming crowdsourced reports with Verify / Reject actions.
4. **Prediction Simulator Sandbox (`/admin/predict`)**:
   - Interactive stress-test tool allowing operators to adjust radar dBZ, rain gauge, satellite, and NWP sliders to see real-time AI/ML and inundation outputs.

---

## Verification & Testing

- **Backend automated test suite**:
  ```powershell
  python backend/manage.py test warning.tests
  ```
  *(19 passing unit & integration tests covering fusion, SCS-CN hydrology, ML, and API endpoints).*
- **Frontend build test**:
  ```powershell
  npm run build
  ```
  *(Bundles cleanly with Vite with 0 errors).*
