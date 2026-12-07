import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Crosshair, X, Loader2, AlertCircle } from 'lucide-react';

export default function LocationPickerModal({ onLocationSelect, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState('');
  const debounceRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 80);
  }, []);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }

    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const isPin = /^\d{5,6}$/.test(q);
        const url = isPin
          ? `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(q)}&countrycodes=in&format=json&addressdetails=1&limit=6`
          : `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&countrycodes=in&format=json&addressdetails=1&limit=8&featuretype=city`;

        const res = await fetch(url, {
          headers: { 'Accept-Language': 'en', 'User-Agent': 'RainWatch-FloodAlert/1.0' },
        });
        const data = await res.json();
        setResults(data);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const formatResult = (item) => {
    const a = item.address || {};
    const city = a.city || a.town || a.village || a.municipality || a.county || '';
    const district = a.county || a.state_district || '';
    const state = a.state || '';
    const pincode = a.postcode || '';

    const primary = city || item.display_name.split(',')[0].trim();
    const secondary = [district !== city && district, state, pincode].filter(Boolean).join(', ');

    return { primary, secondary };
  };

  const handleSelect = (item) => {
    const a = item.address || {};
    const { primary } = formatResult(item);
    onLocationSelect({
      lat: parseFloat(item.lat),
      lon: parseFloat(item.lon),
      name: primary,
      district: a.county || a.state_district || a.state || '',
      state: a.state || '',
      pincode: a.postcode || '',
    });
  };

  const handleGPS = () => {
    setGpsError('');
    if (!navigator.geolocation) {
      setGpsError('GPS not supported by your browser.');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&format=json&addressdetails=1`,
            { headers: { 'Accept-Language': 'en', 'User-Agent': 'RainWatch-FloodAlert/1.0' } }
          );
          const data = await res.json();
          const a = data.address || {};
          onLocationSelect({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            name: a.city || a.town || a.village || a.suburb || 'Your Location',
            district: a.county || a.state_district || '',
            state: a.state || '',
            pincode: a.postcode || '',
          });
        } catch {
          onLocationSelect({
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            name: 'Current Location',
            district: '',
            state: '',
            pincode: '',
          });
        }
        setGpsLoading(false);
      },
      (err) => {
        setGpsLoading(false);
        setGpsError(
          err.code === 1
            ? 'Location permission denied. Please search manually.'
            : 'Could not detect GPS. Please search manually.'
        );
      },
      { timeout: 10000, enableHighAccuracy: true }
    );
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      onClick={onClose}
    >
      {/* Blurred backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" />

      <div
        className="relative bg-white rounded-3xl shadow-2xl w-full max-w-lg animate-slide-up overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sky accent bar */}
        <div className="h-1 bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-600" />

        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-3">
          <div>
            <h2 className="text-xl font-display font-bold text-slate-900 flex items-center gap-2">
              <span className="p-1.5 bg-sky-100 text-sky-600 rounded-lg">
                <MapPin className="w-4 h-4" />
              </span>
              Where are you?
            </h2>
            <p className="text-xs text-slate-500 mt-1 ml-0.5">
              Search your city, district, village, or 6-digit pincode — India only
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-700 rounded-xl hover:bg-slate-100 transition-colors mt-0.5"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search input */}
        <div className="px-6 pb-3">
          <div className="relative">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              style={{ width: '17px', height: '17px' }}
            />
            <input
              ref={inputRef}
              type="text"
              placeholder="e.g. Phagwara, Bangalore, 560001, Jalandhar..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-9 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-sky-500 focus:outline-none focus:bg-white transition-all"
            />
            {loading && (
              <Loader2 className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-500 animate-spin" />
            )}
            {!loading && query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 text-slate-400 hover:text-slate-600"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Results list */}
        <div className="px-6 max-h-56 overflow-y-auto">
          {results.length > 0 ? (
            <div className="space-y-0.5 pb-2">
              {results.map((item, idx) => {
                const { primary, secondary } = formatResult(item);
                return (
                  <button
                    key={idx}
                    onClick={() => handleSelect(item)}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-sky-50 text-left transition-colors group"
                  >
                    <MapPin className="w-4 h-4 text-slate-300 group-hover:text-sky-500 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <span className="text-sm font-semibold text-slate-800 group-hover:text-sky-800 block leading-tight truncate">
                        {primary}
                      </span>
                      {secondary && (
                        <span className="text-xs text-slate-400 block truncate leading-tight mt-0.5">
                          {secondary}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          ) : query.trim().length >= 2 && !loading ? (
            <p className="text-xs text-slate-400 py-5 text-center">
              No results for &ldquo;{query}&rdquo; in India — try a different spelling
            </p>
          ) : null}
        </div>

        {/* GPS section */}
        <div className="px-6 pb-6 pt-2">
          {results.length === 0 && (
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-slate-100" />
              <span className="text-xs text-slate-400 font-medium">or</span>
              <div className="flex-1 h-px bg-slate-100" />
            </div>
          )}

          {gpsError && (
            <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 p-2.5 rounded-xl mb-3">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 text-amber-500" />
              <span>{gpsError}</span>
            </div>
          )}

          <button
            onClick={handleGPS}
            disabled={gpsLoading}
            className="w-full flex items-center justify-center gap-2 py-3 bg-sky-600 hover:bg-sky-700 disabled:opacity-60 text-white font-bold text-sm rounded-xl shadow-md shadow-sky-600/20 transition-all"
          >
            <Crosshair className={`w-4 h-4 ${gpsLoading ? 'animate-spin' : ''}`} />
            <span>{gpsLoading ? 'Detecting your location...' : 'Use my GPS location'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
