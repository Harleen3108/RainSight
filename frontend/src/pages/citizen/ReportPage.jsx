import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { submitCitizenReport } from '../../api/client';
import { useGeolocation } from '../../hooks/useGeolocation';
import { AlertCircle, Camera, CheckCircle2, Crosshair, MapPin, Send } from 'lucide-react';

export default function ReportPage() {
  const { t } = useTranslation();
  const { coords, loading: locating, detectLocation } = useGeolocation();

  const [waterLevel, setWaterLevel] = useState('ankle');
  const [description, setDescription] = useState('');
  const [photo, setPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Auto-trigger location detect on mount
  useEffect(() => {
    detectLocation();
  }, [detectLocation]);

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErrorMsg('');

    try {
      const formData = new FormData();
      // Default to Ludhiana coordinates if GPS blocked for testing
      const lat = coords ? coords.latitude : 30.901;
      const lon = coords ? coords.longitude : 75.857;

      formData.append('latitude', lat);
      formData.append('longitude', lon);
      formData.append('water_level', waterLevel);
      formData.append('description', description);
      if (photo) {
        formData.append('photo', photo);
      }

      await submitCitizenReport(formData);
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to submit report. Please check your network connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const levelOptions = [
    {
      id: 'ankle',
      label: t('report.level_ankle'),
      icon: '💧',
      color: 'border-amber-300 bg-amber-50 text-amber-900',
    },
    {
      id: 'knee',
      label: t('report.level_knee'),
      icon: '🌊',
      color: 'border-orange-300 bg-orange-50 text-orange-900',
    },
    {
      id: 'waist',
      label: t('report.level_waist'),
      icon: '🚨',
      color: 'border-rose-400 bg-rose-50 text-rose-900',
    },
  ];

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12 text-center pb-24 md:pb-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
            {t('report.success')}
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Your report is sent to the municipal flood command center and shown on the live community map.
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setDescription('');
              setPhoto(null);
              setPhotoPreview(null);
            }}
            className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-sm transition-all"
          >
            Submit Another Report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-6 space-y-6 pb-24 md:pb-12">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <AlertCircle className="w-5 h-5" />
          </span>
          <span>{t('report.title')}</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {t('report.subtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
        {/* Location Detection Indicator */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
            <span>
              {coords
                ? `GPS: ${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}`
                : locating
                ? 'Locating GPS position...'
                : 'Using local zone coordinates'}
            </span>
          </div>
          <button
            type="button"
            onClick={detectLocation}
            className="text-sky-600 hover:text-sky-700 font-bold flex items-center gap-1"
          >
            <Crosshair className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {/* Water Level Selector */}
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
            {t('report.water_level')} *
          </label>
          <div className="space-y-2">
            {levelOptions.map((opt) => (
              <label
                key={opt.id}
                className={`flex items-center gap-3 p-3 rounded-2xl border-2 cursor-pointer transition-all ${
                  waterLevel === opt.id
                    ? `${opt.color} ring-2 ring-sky-500 shadow-sm font-black`
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name="waterLevel"
                  value={opt.id}
                  checked={waterLevel === opt.id}
                  onChange={(e) => setWaterLevel(e.target.value)}
                  className="sr-only"
                />
                <span className="text-xl">{opt.icon}</span>
                <span className="text-xs sm:text-sm">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Description / Landmark */}
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
            {t('report.description')}
          </label>
          <textarea
            rows="3"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Underpass flooded near market gate. 2 cars stranded."
            className="w-full px-3.5 py-2.5 text-xs sm:text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        {/* Photo Upload */}
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
            {t('report.photo')}
          </label>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer text-xs font-bold transition-colors">
              <Camera className="w-4 h-4 text-slate-500" />
              <span>Choose Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="hidden"
              />
            </label>
            {photo && <span className="text-xs text-emerald-600 font-bold truncate">{photo.name}</span>}
          </div>
          {photoPreview && (
            <div className="mt-3 relative w-32 h-24 rounded-xl overflow-hidden border border-slate-200">
              <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200 font-semibold">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3.5 bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-700 hover:to-cyan-700 text-white font-black text-sm rounded-2xl shadow-md shadow-sky-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? t('report.submitting') : t('report.submit')}</span>
        </button>
      </form>
    </div>
  );
}
