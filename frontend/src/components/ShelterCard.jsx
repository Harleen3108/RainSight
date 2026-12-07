import React from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Phone, Users, MapPin, Navigation } from 'lucide-react';

export default function ShelterCard({ shelter }) {
  const { t } = useTranslation();

  if (!shelter) return null;

  const openGoogleMapsDirections = () => {
    if (shelter.latitude && shelter.longitude) {
      window.open(
        `https://www.google.com/maps/dir/?api=1&destination=${shelter.latitude},${shelter.longitude}`,
        '_blank'
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl border border-indigo-100">
            <Building2 className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
          </div>
          <div>
            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest block">
              {t('alert.nearest_shelter')}
            </span>
            <h4 className="font-semibold text-sm text-slate-900 leading-tight mt-0.5">{shelter.name}</h4>
          </div>
        </div>

        {shelter.capacity && (
          <span className="flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
            <Users className="w-3 h-3 text-slate-400" />
            {shelter.capacity}
          </span>
        )}
      </div>

      <p className="text-xs text-slate-500 mb-4 flex items-center gap-1.5">
        <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        <span className="truncate">{shelter.address || 'Designated flood safe centre'}</span>
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={openGoogleMapsDirections}
          className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-semibold rounded-xl transition-colors border border-sky-200"
        >
          <Navigation className="w-3.5 h-3.5" />
          <span>Safe Route</span>
        </button>

        {shelter.contact_phone ? (
          <a
            href={`tel:${shelter.contact_phone}`}
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-900 hover:bg-slate-700 text-white text-xs font-semibold rounded-xl transition-colors shadow-sm"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>{t('alert.call_shelter')}</span>
          </a>
        ) : (
          <button
            disabled
            className="flex items-center justify-center gap-1.5 py-2.5 px-3 bg-slate-100 text-slate-400 text-xs font-medium rounded-xl cursor-not-allowed"
          >
            <Phone className="w-3.5 h-3.5" />
            <span>No Phone Listed</span>
          </button>
        )}
      </div>
    </div>
  );
}
