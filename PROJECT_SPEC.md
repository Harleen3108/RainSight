# RainWatch: AI/ML Heavy Rainfall Early Warning & Inundation Prediction System

> **Instructions for Claude:** Read this whole file first. Then build the project phase by phase
> (see "Build Order"). Finish and test each phase before starting the next. If a Django project
> already exists in this folder, extend it instead of starting over. Keep everything simple and easy
> to use. After each phase, run the tests, then give me a short summary of what was done and what is next.

---

## 1. Project summary

A web-based early warning system that **fuses satellite, radar, ground-station and weather-model (NWP)
data**, uses **AI/ML to predict heavy rainfall for the next 3 hours**, and then **estimates where
flooding (inundation) will happen and how deep**. It delivers **simple, plain-language, action-based
alerts** to citizens and a one-page dashboard to authorities.

**One-line pitch:** *A hyperlocal, plain-language flood early warning that tells people exactly what to
do, in their language, even on a basic phone.*

### Why it matters
Warnings today are often district-level, technical ("orange alert, 65 mm") and arrive too late. People
need to know: *Will my street flood? When? What should I do?*

### Who uses it
- **Citizens**: see risk for their area, get alerts, report flooding.
- **Authorities / municipal staff / disaster managers**: monitor risk, send alerts, view reports.
- **Others (future)**: farmers, transport, hospitals, schools, insurers.

---

## 2. What makes it different from existing systems

| Existing systems | This project |
|---|---|
| District-level warnings | **Ward / street-level** flood risk |
| Technical terms (mm, dBZ, colour codes only) | **Plain-language, action-based** messages ("Move your car now") |
| Describes the weather | **Impact-based**: what will happen (roads blocked, water in homes) |
| English only, needs smartphone | **Local languages (English, Hindi, Punjabi)** + SMS fallback |
| One-way information | **Citizen reports** feed back into the system |
| Same alert for everyone | **Personalised**: alerts for the user's saved places (home, school, farm) |
| No explanation | **"Why this alert?"** shows which sources agree + a **confidence meter** |
| Prediction only | **Safe route and nearest shelter** suggestions |
| Needs good internet | **Lightweight PWA**, works offline with the last cached alert |

---

## 3. Features

### 3.1 Citizen side (max 3 screens: Home, Map, Report)
1. **Home screen**: big colour badge (Green / Yellow / Orange / Red) plus ONE sentence of advice,
   e.g. "Heavy rain in 2 hours. Your street may flood. Move your vehicle."
2. **Auto-detect or choose location** (district > ward).
3. **Flood risk map** with shaded risk areas and flooded roads (Leaflet + OpenStreetMap).
4. **Saved places**: up to 3 (home, school, farm) with alerts for each.
5. **Alert subscription** by SMS / WhatsApp / push, in the chosen language (no login needed to view alerts;
   phone number only to subscribe).
6. **What to do now**: short safety steps, nearest shelter, safe route.
7. **Report flooding**: one button, photo + location + water level (ankle / knee / waist).
8. **"Why this alert?"** expandable section with confidence meter and which data sources agreed.
9. **Emergency numbers** with one-tap call.
10. **Language switch** (English / Hindi / Punjabi).
11. **PWA**: installable, works on weak networks, shows last cached alert offline.

### 3.2 Authority dashboard (one page: map left, ranked list right)
1. **Risk-ranked list** of regions, highest risk first.
2. **Rain forecast (next 3 h)** with confidence.
3. **Inundation estimate**: depth (cm) and flooded area (%).
4. **One-click "Send alert"** to selected regions (preview the message first).
5. **Citizen report feed** on the map, with verify / reject.
6. **Region detail page**: trend chart, latest fused observation from each source.
7. **History and reports**: past events, prediction accuracy, downloadable PDF/CSV.
8. **Role-based access** (admin, operator, viewer).

### 3.3 Behind the scenes
1. **Data fusion** of satellite, radar, ground observations and NWP forecast.
2. **ML prediction** of 3-hour rainfall and alert level with confidence.
3. **Inundation model**: SCS Curve Number runoff + drainage/terrain adjustment.
4. **Automatic data refresh** every 15-30 minutes (scheduled job).
5. **Model retraining** using past events and verified citizen reports.
6. **Model versioning**: every prediction stores which model version produced it.
7. **Data quality flags** (sensors fail; missing data must not crash anything).
8. **JSON API** for other apps.

---

## 4. Tech stack

| Part | Technology |
|---|---|
| Language / backend | **Python 3 + Django**, Django REST Framework |
| Database | **SQLite** for development; **PostgreSQL (+ PostGIS later)** for production |
| ML | **scikit-learn** (Random Forest), optionally **XGBoost**; Pandas, NumPy, joblib |
| Weather data | **Open-Meteo API** (free, no key) for forecast and rain; NASA GPM IMERG / IMD data as later upgrade; `xarray` for gridded files |
| Frontend | **React (Vite) + Tailwind CSS**, built as a **PWA** (`vite-plugin-pwa`) |
| Frontend libraries | `react-router` (pages), **TanStack Query** (API data), **react-leaflet + OpenStreetMap** (maps), **Recharts** (charts), **react-i18next** (English/Hindi/Punjabi), `lucide-react` (icons) |
| API auth | Django REST Framework + **JWT** for authority login (citizens need no login); `django-cors-headers` |
| Background jobs | **Celery + Redis** (or Django management command + cron for the simple version) |
| Alerts | **Twilio / MSG91** (SMS), WhatsApp API, Firebase push. **Build a "console/log" fake sender first** so it works without paid keys |
| Deployment | **Docker + Docker Compose** |
| Testing | Django test framework / pytest |

**Future scope (document only, do not build now):** PyTorch ConvLSTM radar nowcasting, HEC-RAS /
LISFLOOD-FP hydraulic flood modelling, IVR voice alerts, Cell Broadcast, CAP alert format.

---

### 4.1 Architecture (decoupled)

```
React + Tailwind (Vite PWA)  <--- JSON over HTTPS --->  Django + DRF API  --->  Database (SQLite/PostgreSQL)
   frontend/                                               backend/               ML models, Celery jobs
```

- **`backend/`**: Django project (models, ML, REST API, scheduled jobs, alert sending). Django serves
  NO HTML pages for the product; only the API and `/admin/`.
- **`frontend/`**: React app created with Vite. Talks to the backend only through the REST API.
- Dev: Django on `localhost:8000`, Vite on `localhost:5173` (Vite proxy to `/api`, CORS enabled).
- Prod: build the React app (`npm run build`) and serve it via Nginx or Django static files.
- Suggested frontend structure:
  ```
  frontend/src/
    pages/        Home, Map, Report, Login, admin/Dashboard, admin/RegionDetail, admin/Reports
    components/   AlertBadge, ConfidenceMeter, WhyAlert, RiskMap, LanguageSwitch, ReportForm, ...
    api/          API client + TanStack Query hooks
    i18n/         en.json, hi.json, pa.json
    hooks/        useGeolocation, useSavedPlaces (localStorage)
  ```
- Tailwind: mobile-first, large text, high-contrast alert colours (green/yellow/orange/red) defined once
  in `tailwind.config.js`; support light and dark mode.

### 4.2 REST API endpoints (minimum)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/regions/` | List regions with latest alert level |
| GET | `/api/regions/<id>/` | Region detail, latest prediction, history, "why this alert" |
| GET | `/api/alerts/current/?lat=&lon=` | Plain-language alert for a location (citizen home screen) |
| GET | `/api/map/risk/` | GeoJSON of regions with risk level / flood depth |
| GET | `/api/shelters/` | Shelters (optionally nearest to lat/lon) |
| POST | `/api/reports/` | Submit citizen flood report (photo, location, water level) |
| POST | `/api/subscribe/` | Subscribe phone/language/places to alerts |
| POST | `/api/predict/` | Manual prediction from the four sources (existing) |
| POST | `/api/auth/login/` | Authority login (JWT) |
| POST | `/api/alerts/send/` | Authority sends alert (auth required) |
| GET/PATCH | `/api/reports/` `/api/reports/<id>/verify/` | Authority views / verifies reports |
| GET | `/api/history/` | Past events and prediction accuracy |

## 5. Data sources (inputs to fuse)

| Source | Variables |
|---|---|
| Satellite | rain rate (mm/hr), cloud-top temperature (K) |
| Radar | max reflectivity (dBZ), converted with Marshall-Palmer Z = 200 R^1.6 |
| Ground observations | rain gauge 1 h and 24 h (mm), humidity (%), soil moisture (0-1) |
| NWP model | forecast rain next 3 h (mm) |
| Static / terrain | elevation, slope, land use / SCS curve number, drainage capacity |

**Real vs demo data:** Use Open-Meteo for real rain/forecast values where possible. Where a source
(radar, satellite) is not freely available, use clearly labelled **simulated/demo data** and mark it in
the UI. Never present simulated data as real.

---

## 6. Database design

Core tables (Django models):

```
Region(id, name, latitude, longitude, boundary [optional polygon], elevation_m, slope_pct,
       curve_number, drainage_capacity_mm_hr, area_km2, population)
Station(id, type, location, region, active)
Observation(id, region, timestamp, sat_rain_mm_hr, sat_cloud_top_temp_k, radar_dbz,
            gauge_rain_1h_mm, gauge_rain_24h_mm, humidity_pct, soil_moisture,
            nwp_rain_next_3h_mm, quality_flag, is_simulated)
Prediction(id, observation, region, created_at, rain_next_3h_mm, alert_level (0-3),
           alert_probability, runoff_mm, inundation_depth_cm, flooded_area_pct,
           model_version, explanation [JSON: which sources agreed])
Subscriber(id, name, phone, language, channel, created_at)
SavedPlace(id, subscriber, label, latitude, longitude, region)
Alert(id, prediction, level, message_en, message_hi, message_pa, created_at, sent_by)
AlertDelivery(id, alert, subscriber, channel, status, sent_at)
CitizenReport(id, latitude, longitude, photo, water_level, reported_at, verified)
Shelter(id, name, location, capacity, region)
MLModel(id, version, trained_at, metrics [JSON], file_path)
```

Indexes: `(region, timestamp)` on Observation and Prediction. Keep raw and processed data separate.
Allow nulls for missing sensor data.

---

## 7. Alert levels and messages

3-hour rain thresholds (simplified, IMD-style):

| Level | Colour | 3 h rain | Example plain-language message |
|---|---|---|---|
| 0 | Green | < 15 mm | "No flood risk. Normal day." |
| 1 | Yellow | 15-35 mm | "Rain likely. Stay aware. Avoid low roads." |
| 2 | Orange | 35-65 mm | "Heavy rain soon. Water may collect on low streets. Move vehicles to higher ground." |
| 3 | Red | > 65 mm | "Flooding likely in about 2 hours. Move valuables upstairs. Avoid underpasses. Be ready to leave." |

Messages must be short, action-based and available in English, Hindi and Punjabi. Alerts include the
region name, the time window, and one clear action.

---

## 8. Build order (do one phase at a time)

**Phase 1: Core (may already exist)**
Django project + `warning` app (in `backend/`), models, fusion (Marshall-Palmer + blending), Random
Forest models, SCS-CN inundation, JSON API, `train_model` and `seed_demo` commands, tests. (An older
version with Django-template pages may exist; those pages get replaced by React in Phase 3.)

**Phase 2: Real data feed**
Fetch real rain/forecast from Open-Meteo for each region on a schedule
(`python manage.py fetch_data`). Mark simulated vs real fields. Handle API failures gracefully.

**Phase 3: REST API + React/Tailwind frontend**
First convert the backend to a Django REST Framework API (see 4.2) with CORS and tests; keep `/admin/`.
Then create `frontend/` with Vite + React + Tailwind. Build the citizen screens: Home (colour badge + one
sentence), Map (react-leaflet risk map), location picker/auto-detect, saved places (localStorage),
language switch (react-i18next: English/Hindi/Punjabi), mobile-first design, large text, "More details"
collapsed. Move the existing authority dashboard (risk-ranked list + map, region detail with Recharts
trend chart, manual prediction form) into React under an `/admin` route.

**Phase 4: Alerts**
Message generator (plain language, 3 languages), subscribe form, alert sending service with a
**console/log sender by default** and a pluggable Twilio/MSG91 sender configured via environment
variables. Authority "Send alert" button with message preview. Store AlertDelivery status.

**Phase 5: Citizen reports + shelters**
Report-flooding form (photo, location, water level), reports shown on the map, authority verify/reject,
shelters on the map, nearest-shelter suggestion.

**Phase 6: Trust features**
"Why this alert?" panel (which sources agreed), confidence meter, prediction vs reality history page,
model version shown on each prediction.

**Phase 7: PWA + polish**
`vite-plugin-pwa` manifest + service worker, offline cached last alert, JWT login with role-based access
(admin/operator/viewer) on the React admin routes, loading/error/empty states on every screen,
accessibility pass (contrast, labels, keyboard), CSV/PDF report export.

**Phase 8: Production readiness**
Celery + Redis scheduled jobs, PostgreSQL settings, Dockerfiles (backend + frontend build) +
docker-compose, `.env` handling, README with setup steps for both `backend/` and `frontend/`.

---

## 9. Rules for building

- **Keep it simple and easy to use.** Citizens get max 3 screens, no login needed to view alerts.
- Mobile-first, large text, colours + icons, one main message at a time.
- Use a clean, consistent design; no clutter.
- Never hard-code secrets; use environment variables.
- Always handle missing data and API failures without crashing.
- Clearly label demo/simulated data.
- Add tests for every phase and run them before moving on (`python manage.py test` for the backend;
  Vitest + React Testing Library for key frontend components; `npm run build` must pass).
- Frontend: functional components + hooks, keep components small, no heavy UI frameworks beyond Tailwind,
  every API call needs loading and error states, and all user-facing text goes through i18n files.
- Keep code readable with short comments; this is an assignment, so it must be explainable.
- Update `README.md` after each phase (how to run, what was added).
- After each phase, summarise what was built and ask whether to continue to the next phase.

---

## 10. Assignment write-up notes (for documentation)

- **Problem statement:** Floods cause loss of life largely because warnings are late, district-level and
  technical.
- **Objectives:** integrate four data sources; predict 3 h rainfall; estimate inundation; deliver
  simple local-language alerts; collect citizen feedback.
- **Novelty:** hyperlocal + impact-based + plain-language + multilingual + explainable + citizen feedback loop.
- **Limitations to state honestly:** training data is synthetic in the prototype; inundation uses simple
  hydrology (not a full hydraulic model); radar/satellite feeds need official data access; false alarms
  can reduce trust.
- **Future scope:** deep-learning nowcasting, HEC-RAS / LISFLOOD-FP, IVR voice alerts, Cell Broadcast,
  integration with state disaster management systems.
