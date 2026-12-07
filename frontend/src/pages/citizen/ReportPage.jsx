import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { submitCitizenReport } from '../../api/client';
import { useGeolocation } from '../../hooks/useGeolocation';
import {
  AlertCircle, Camera, CheckCircle2, Crosshair, MapPin, Send,
  Info, Users, Clock, Shield,
} from 'lucide-react';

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

  useEffect(() => { detectLocation(); }, [detectLocation]);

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
      const lat = coords ? coords.latitude : 30.901;
      const lon = coords ? coords.longitude : 75.857;
      formData.append('latitude', lat);
      formData.append('longitude', lon);
      formData.append('water_level', waterLevel);
      formData.append('description', description);
      if (photo) formData.append('photo', photo);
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
    { id: 'ankle', label: t('report.level_ankle'), icon: '💧', active: 'border-amber-400 bg-amber-50 text-amber-900 ring-2 ring-amber-300' },
    { id: 'knee',  label: t('report.level_knee'),  icon: '🌊', active: 'border-orange-400 bg-orange-50 text-orange-900 ring-2 ring-orange-300' },
    { id: 'waist', label: t('report.level_waist'), icon: '🚨', active: 'border-rose-400 bg-rose-50 text-rose-900 ring-2 ring-rose-300' },
  ];

  if (submitted) {
    return (
      <div className="w-full max-w-[1600px] mx-auto px-4 xl:px-8 py-16 text-center pb-24 md:pb-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-sm max-w-lg mx-auto">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-display font-bold text-slate-900 mb-2">{t('report.success')}</h2>
          <p className="text-sm text-slate-600 mb-6">
            Your report has been received by the municipal flood command centre.
            Once an officer verifies it, it will appear on the live community map to help others.
          </p>
          <button
            onClick={() => { setSubmitted(false); setDescription(''); setPhoto(null); setPhotoPreview(null); }}
            className="px-6 py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-sm transition-all"
          >
            Submit Another Report
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 xl:px-8 py-6 pb-24 md:pb-10">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 flex items-center gap-2.5">
          <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
            <AlertCircle className="w-6 h-6" />
          </span>
          {t('report.title')}
        </h1>
        <p className="text-sm text-slate-500 mt-1 ml-0.5">{t('report.subtitle')}</p>
      </div>

      {/* 2-column desktop layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left — form */}
        <div className="lg:col-span-7 xl:col-span-6">
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">

            {/* GPS indicator */}
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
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
              <button type="button" onClick={detectLocation}
                className="text-sky-600 hover:text-sky-700 font-bold flex items-center gap-1">
                <Crosshair className={`w-3.5 h-3.5 ${locating ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            {/* Water level */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                {t('report.water_level')} *
              </label>
              <div className="space-y-2">
                {levelOptions.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                      waterLevel === opt.id ? opt.active : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <input type="radio" name="waterLevel" value={opt.id}
                      checked={waterLevel === opt.id}
                      onChange={(e) => setWaterLevel(e.target.value)}
                      className="sr-only" />
                    <span className="text-xl">{opt.icon}</span>
                    <span className="text-sm font-semibold">{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                {t('report.description')}
              </label>
              <textarea rows="3" value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g. Underpass flooded near market gate. 2 cars stranded."
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none resize-none"
              />
            </div>

            {/* Photo upload */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                {t('report.photo')}
              </label>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer text-xs font-bold transition-colors">
                  <Camera className="w-4 h-4 text-slate-500" />
                  Choose Photo
                  <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                </label>
                {photo && <span className="text-xs text-emerald-600 font-bold truncate max-w-[180px]">{photo.name}</span>}
              </div>
              {photoPreview && (
                <div className="mt-3 relative w-36 h-28 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
                  <img src={photoPreview} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>

            {errorMsg && (
              <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200 font-semibold">
                {errorMsg}
              </div>
            )}

            <button type="submit" disabled={submitting}
              className="w-full py-3.5 bg-gradient-to-r from-sky-600 to-cyan-600 hover:from-sky-700 hover:to-cyan-700 text-white font-black text-sm rounded-2xl shadow-md shadow-sky-600/20 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {submitting ? t('report.submitting') : t('report.submit')}
            </button>
          </form>
        </div>

        {/* Right — info panel */}
        <div className="lg:col-span-5 xl:col-span-6 space-y-4">

          {/* What happens next */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2 mb-4">
              <Info className="w-4 h-4 text-sky-600" />
              What happens after you submit
            </h3>
            <ol className="space-y-3">
              {[
                { icon: Send,         color: 'text-sky-600 bg-sky-50',     text: 'Your report is instantly sent to the municipal flood command centre.' },
                { icon: Shield,       color: 'text-amber-600 bg-amber-50', text: 'An officer reviews and verifies the report with ground teams.' },
                { icon: MapPin,       color: 'text-emerald-600 bg-emerald-50', text: 'Once verified, it appears on the live public map as a warning marker.' },
                { icon: Users,        color: 'text-violet-600 bg-violet-50',  text: 'Your neighbours and commuters can see it and avoid that road.' },
              ].map(({ icon: Icon, color, text }, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${color}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  <p className="text-xs text-slate-600 leading-relaxed pt-0.5">{text}</p>
                </li>
              ))}
            </ol>
          </div>

          {/* Tips */}
          <div className="bg-sky-50 border border-sky-200 rounded-2xl p-5">
            <h3 className="font-bold text-sm text-sky-900 mb-3 flex items-center gap-2">
              <Camera className="w-4 h-4" />
              Tips for a useful report
            </h3>
            <ul className="space-y-2 text-xs text-sky-800">
              {[
                'Take a photo showing a recognisable landmark — a shop sign or road marker helps officers verify faster.',
                'Describe the exact street or crossing: "Near XYZ bus stop" is better than "my lane".',
                'Report even if water is ankle-deep — early data helps predict where it will rise next.',
                'If your phone has no signal, the report will queue and send automatically when you reconnect.',
              ].map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="text-sky-500 font-bold mt-0.5 shrink-0">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </div>

          {/* Live stats */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-center">
              <span className="text-2xl font-black text-slate-900 block">7</span>
              <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">Reports today</span>
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm text-center">
              <span className="text-2xl font-black text-emerald-600 block">4</span>
              <span className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">Verified</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
