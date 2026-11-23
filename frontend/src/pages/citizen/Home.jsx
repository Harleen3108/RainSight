import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchCurrentAlert, fetchRegions } from '../../api/client';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useSavedPlaces } from '../../hooks/useSavedPlaces';
import AlertBadge from '../../components/AlertBadge';
import WhyAlert from '../../components/WhyAlert';
import ShelterCard from '../../components/ShelterCard';
import SavedPlaces from '../../components/SavedPlaces';
import EmergencyDial from '../../components/EmergencyDial';
import { Crosshair, MapPin, AlertCircle, RefreshCw } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const { t, i18n } = useTranslation();
  const [alertData, setAlertData] = useState(null);
  const [regions, setRegions] = useState([]);
  const [selectedRegionId, setSelectedRegionId] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const { coords, loading: locating, error: geoError, detectLocation } = useGeolocation();
  const { places, addPlace, removePlace } = useSavedPlaces();

  // Load regions list on mount
  useEffect(() => {
    fetchRegions(false)
      .then((data) => {
        setRegions(data || []);
        if (data && data.length > 0) {
          setSelectedRegionId(data[0].id);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  // Fetch current alert when selectedRegionId, coords, or language changes
  const loadAlert = async () => {
    try {
      setRefreshing(true);
      let params = { lang: i18n.language };

      if (coords) {
        params.lat = coords.latitude;
        params.lon = coords.longitude;
      } else if (selectedRegionId) {
        const found = regions.find((r) => String(r.id) === String(selectedRegionId));
        if (found) {
          params.lat = found.latitude;
          params.lon = found.longitude;
        }
      }

      const res = await fetchCurrentAlert(params);
      setAlertData(res);
    } catch (err) {
      console.error('Failed to load alert', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    if (regions.length > 0 || coords) {
      loadAlert();
    }
  }, [selectedRegionId, coords, i18n.language, regions]);

  // When GPS detects coords, update alert
  const handleGpsDetect = () => {
    detectLocation();
  };

  const handleSelectSavedPlace = (lat, lon) => {
    setLoading(true);
    fetchCurrentAlert({ lat, lon, lang: i18n.language })
      .then((data) => {
        setAlertData(data);
        if (data.region) setSelectedRegionId(data.region.id);
      })
      .finally(() => setLoading(false));
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 space-y-6 pb-24 md:pb-12">
      {/* Location Selector & GPS Auto-detect */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="flex items-center gap-2 flex-1">
          <MapPin className="w-5 h-5 text-sky-600 shrink-0" />
          <select
            value={selectedRegionId}
            onChange={(e) => setSelectedRegionId(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 text-sm font-bold rounded-xl px-3 py-2 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            {regions.map((reg) => (
              <option key={reg.id} value={reg.id}>
                {reg.name} ({reg.district})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleGpsDetect}
            disabled={locating}
            className="flex items-center justify-center gap-1.5 px-3.5 py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold rounded-xl border border-sky-200 transition-colors shadow-sm disabled:opacity-50"
          >
            <Crosshair className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
            <span>{locating ? t('alert.gps_locating') : t('alert.auto_detect')}</span>
          </button>

          <button
            onClick={loadAlert}
            disabled={refreshing}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
            title="Refresh alert"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {geoError && (
        <div className="text-xs bg-amber-50 text-amber-800 p-2.5 rounded-xl border border-amber-200 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{geoError}. Showing selected ward instead.</span>
        </div>
      )}

      {/* Main Alert Badge */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm animate-pulse">
          <div className="w-12 h-12 bg-slate-200 rounded-2xl mx-auto mb-3" />
          <div className="h-6 w-3/4 bg-slate-200 rounded mx-auto mb-2" />
          <div className="h-4 w-1/2 bg-slate-100 rounded mx-auto" />
        </div>
      ) : alertData ? (
        <>
          <AlertBadge
            level={alertData.badge?.level}
            title={alertData.badge?.title}
            primaryMessage={alertData.primary_message}
            rainNext3h={alertData.prediction?.rain_next_3h_mm || 0}
            inundationDepth={alertData.prediction?.inundation_depth_cm || 0}
            floodedArea={alertData.prediction?.flooded_area_pct || 0}
            regionName={alertData.region?.name}
          />

          {/* Expandable "Why this alert?" */}
          <WhyAlert
            explanation={alertData.why_this_alert}
            confidencePct={alertData.prediction?.confidence_pct || 85}
            modelVersion={alertData.prediction?.model_version}
          />

          {/* Nearest Shelter Card */}
          {alertData.nearest_shelter && (
            <ShelterCard shelter={alertData.nearest_shelter} />
          )}
        </>
      ) : (
        <div className="p-6 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
          No alert available for this region.
        </div>
      )}

      {/* Quick Action Buttons for Citizen flow */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          to="/map"
          className="p-4 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center group transition-all"
        >
          <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">🗺️</span>
          <span className="font-extrabold text-sm text-slate-900">{t('nav.map')}</span>
          <span className="text-[11px] text-slate-500">View flooded roads & risk zones</span>
        </Link>

        <Link
          to="/report"
          className="p-4 bg-white hover:bg-slate-50 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center group transition-all"
        >
          <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">📢</span>
          <span className="font-extrabold text-sm text-slate-900">{t('nav.report')}</span>
          <span className="text-[11px] text-slate-500">Report water level on your street</span>
        </Link>
      </div>

      {/* Saved Places */}
      <SavedPlaces
        places={places}
        onAddPlace={addPlace}
        onRemovePlace={removePlace}
        onSelectPlace={handleSelectSavedPlace}
      />

      {/* Emergency Helpline One-Tap Dial */}
      <EmergencyDial />
    </div>
  );
}
