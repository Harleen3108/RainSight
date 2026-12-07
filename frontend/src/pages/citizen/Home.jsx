import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchCurrentAlert, fetchRegions } from '../../api/client';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useSavedPlaces } from '../../hooks/useSavedPlaces';
import { useAppLocation } from '../../context/LocationContext';
import AlertBadge from '../../components/AlertBadge';
import WhyAlert from '../../components/WhyAlert';
import ShelterCard from '../../components/ShelterCard';
import SavedPlaces from '../../components/SavedPlaces';
import EmergencyDial from '../../components/EmergencyDial';
import LocationPickerModal from '../../components/LocationPickerModal';
import { Crosshair, MapPin, AlertCircle, RefreshCw, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Home() {
  const { t, i18n } = useTranslation();
  const { location: appLocation, saveLocation } = useAppLocation();

  const [alertData, setAlertData] = useState(null);
  const [regions, setRegions] = useState([]);
  const [selectedRegionId, setSelectedRegionId] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [locModalOpen, setLocModalOpen] = useState(false);

  const { coords, loading: locating, error: geoError, detectLocation } = useGeolocation();
  const { places, addPlace, removePlace } = useSavedPlaces();

  // Load regions list on mount
  useEffect(() => {
    fetchRegions(false)
      .then((data) => {
        setRegions(data || []);
        if (data && data.length > 0) setSelectedRegionId(data[0].id);
      })
      .catch(console.error);
  }, []);

  const loadAlert = async (overrideLat, overrideLon) => {
    try {
      setRefreshing(true);
      const params = { lang: i18n.language };

      // Priority: GPS coords > saved app location > dropdown region
      if (overrideLat) {
        params.lat = overrideLat;
        params.lon = overrideLon;
      } else if (coords) {
        params.lat = coords.latitude;
        params.lon = coords.longitude;
      } else if (appLocation) {
        params.lat = appLocation.lat;
        params.lon = appLocation.lon;
      } else if (selectedRegionId) {
        const found = regions.find((r) => String(r.id) === String(selectedRegionId));
        if (found) { params.lat = found.latitude; params.lon = found.longitude; }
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
    if (regions.length > 0 || coords || appLocation) {
      loadAlert();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedRegionId, coords, i18n.language, regions, appLocation]);

  const handleSelectSavedPlace = (lat, lon) => {
    setLoading(true);
    fetchCurrentAlert({ lat, lon, lang: i18n.language })
      .then((data) => {
        setAlertData(data);
        if (data.region) setSelectedRegionId(data.region.id);
      })
      .finally(() => setLoading(false));
  };

  const handleAppLocationSelect = (loc) => {
    saveLocation(loc);
    setLocModalOpen(false);
    loadAlert(loc.lat, loc.lon);
  };

  // Displayed location label
  const locationLabel = appLocation?.name || coords
    ? `GPS: ${coords?.latitude?.toFixed(3)}, ${coords?.longitude?.toFixed(3)}`
    : regions.find((r) => String(r.id) === String(selectedRegionId))?.name || 'Select area';

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 xl:px-8 py-6 pb-24 md:pb-8">
      {/* ── Location bar ── */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm px-4 py-3 flex flex-wrap gap-3 items-center justify-between mb-6">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <MapPin className="w-5 h-5 text-sky-600 shrink-0" />
          <button
            onClick={() => setLocModalOpen(true)}
            className="flex items-center gap-1 text-sm font-bold text-slate-800 hover:text-sky-700 transition-colors truncate"
          >
            <span className="truncate">{appLocation ? appLocation.name : (regions.find((r) => String(r.id) === String(selectedRegionId))?.name || 'Select area')}</span>
            <ChevronDown className="w-4 h-4 shrink-0 text-slate-400" />
          </button>
        </div>

        {/* Region dropdown fallback */}
        <div className="hidden lg:block">
          <select
            value={selectedRegionId}
            onChange={(e) => setSelectedRegionId(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          >
            {regions.map((reg) => (
              <option key={reg.id} value={reg.id}>
                {reg.name}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={detectLocation}
            disabled={locating}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold rounded-xl border border-sky-200 transition-colors disabled:opacity-50"
          >
            <Crosshair className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{locating ? t('alert.gps_locating') : t('alert.auto_detect')}</span>
          </button>
          <button
            onClick={() => loadAlert()}
            disabled={refreshing}
            className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {geoError && (
        <div className="text-xs bg-amber-50 text-amber-800 p-2.5 rounded-xl border border-amber-200 flex items-center gap-2 mb-4">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>{geoError}. Showing selected ward instead.</span>
        </div>
      )}

      {/* ── Main content — 2-column on large screens ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left column — alert badge + why + quick actions */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-5">
          {loading ? (
            <div className="bg-white rounded-3xl p-14 text-center border border-slate-200 shadow-sm animate-pulse">
              <div className="w-14 h-14 bg-slate-200 rounded-2xl mx-auto mb-4" />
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
                regionName={appLocation?.name || alertData.region?.name}
              />
              <WhyAlert
                explanation={alertData.why_this_alert}
                confidencePct={alertData.prediction?.confidence_pct || 85}
                modelVersion={alertData.prediction?.model_version}
                dataProvenance={alertData.data_provenance}
              />
            </>
          ) : (
            <div className="p-6 text-center text-slate-500 bg-white rounded-2xl border border-slate-200">
              No alert available. Try selecting a different area.
            </div>
          )}

          {/* Quick action cards */}
          <div className="grid grid-cols-2 gap-3">
            <Link
              to="/map"
              className="p-5 bg-white hover:bg-sky-50 rounded-2xl border border-slate-200 hover:border-sky-200 shadow-sm flex flex-col items-center text-center group transition-all"
            >
              <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">🗺️</span>
              <span className="font-semibold text-sm text-slate-900">{t('nav.map')}</span>
              <span className="text-[11px] text-slate-400 mt-0.5">View risk zones & shelters</span>
            </Link>
            <Link
              to="/report"
              className="p-5 bg-white hover:bg-amber-50 rounded-2xl border border-slate-200 hover:border-amber-200 shadow-sm flex flex-col items-center text-center group transition-all"
            >
              <span className="text-3xl mb-2 group-hover:scale-110 transition-transform">📢</span>
              <span className="font-semibold text-sm text-slate-900">{t('nav.report')}</span>
              <span className="text-[11px] text-slate-400 mt-0.5">Report water on your street</span>
            </Link>
          </div>
        </div>

        {/* Right column — shelter + saved places + emergency */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-5">
          {alertData?.nearest_shelter && (
            <ShelterCard shelter={alertData.nearest_shelter} />
          )}
          <SavedPlaces
            places={places}
            onAddPlace={addPlace}
            onRemovePlace={removePlace}
            onSelectPlace={handleSelectSavedPlace}
          />
          <EmergencyDial />
        </div>
      </div>

      {/* Location picker modal */}
      {locModalOpen && (
        <LocationPickerModal
          onLocationSelect={handleAppLocationSelect}
          onClose={() => setLocModalOpen(false)}
        />
      )}
    </div>
  );
}
