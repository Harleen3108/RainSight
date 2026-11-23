import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Bookmark, Trash2, Plus, MapPin } from 'lucide-react';

export default function SavedPlaces({ places = [], onAddPlace, onRemovePlace, onSelectPlace }) {
  const { t } = useTranslation();
  const [showAddModal, setShowAddModal] = useState(false);
  const [label, setLabel] = useState('');

  const handleAddCurrent = () => {
    if (!label.trim()) return;
    // Attempt to use current navigator position
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          onAddPlace(label.trim(), pos.coords.latitude, pos.coords.longitude, 'Saved GPS');
          setLabel('');
          setShowAddModal(false);
        },
        () => {
          // Fallback coords
          onAddPlace(label.trim(), 30.901, 75.857, 'Local Zone');
          setLabel('');
          setShowAddModal(false);
        }
      );
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Bookmark className="w-5 h-5 text-amber-500" />
          <h4 className="font-extrabold text-sm sm:text-base text-slate-900">
            {t('alert.saved_places')}
          </h4>
        </div>

        {places.length < 3 && (
          <button
            onClick={() => setShowAddModal(true)}
            className="text-xs font-bold text-sky-600 hover:text-sky-700 flex items-center gap-1 bg-sky-50 px-2.5 py-1 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t('alert.add_place')}</span>
          </button>
        )}
      </div>

      {places.length === 0 ? (
        <p className="text-xs text-slate-500 italic py-2">
          {t('alert.no_saved_places')}
        </p>
      ) : (
        <div className="space-y-2">
          {places.map((place) => (
            <div
              key={place.id}
              className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-100 transition-colors"
            >
              <button
                onClick={() => onSelectPlace && onSelectPlace(place.latitude, place.longitude)}
                className="flex items-center gap-2 text-left flex-1"
              >
                <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
                <div>
                  <span className="font-bold text-xs sm:text-sm text-slate-800 block">
                    {place.label}
                  </span>
                  <span className="text-[11px] text-slate-500 block truncate">
                    {place.regionName || `${place.latitude.toFixed(2)}, ${place.longitude.toFixed(2)}`}
                  </span>
                </div>
              </button>

              <button
                onClick={() => onRemovePlace(place.id)}
                className="p-1.5 text-slate-400 hover:text-rose-500 transition-colors"
                title="Remove place"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      {showAddModal && (
        <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
          <label className="block text-xs font-bold text-slate-700 mb-1">
            Place Label (e.g. Home, School, Farm, Shop)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              placeholder="e.g. Home"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <button
              onClick={handleAddCurrent}
              className="px-3 py-1.5 bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold rounded-lg shadow-sm"
            >
              Save GPS
            </button>
            <button
              onClick={() => setShowAddModal(false)}
              className="px-2 py-1.5 text-xs text-slate-500 hover:text-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
