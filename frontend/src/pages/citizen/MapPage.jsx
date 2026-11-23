import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import RiskMap from '../../components/RiskMap';
import { Layers, Info, Building2, AlertTriangle } from 'lucide-react';

export default function MapPage() {
  const { t } = useTranslation();
  const [selectedRegionId, setSelectedRegionId] = useState(null);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-4 pb-24 md:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="p-2 bg-sky-100 text-sky-700 rounded-xl">
              <Layers className="w-5 h-5" />
            </span>
            <span>{t('nav.map')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Hyperlocal flood risk boundaries, water depths, emergency shelters, and verified citizen reports.
          </p>
        </div>

        {/* Legend pills */}
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 bg-white p-2 rounded-xl border border-slate-200">
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600" />
            <span>Shelters</span>
          </span>
          <span className="text-slate-300">|</span>
          <span className="flex items-center gap-1">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <span>Flood Reports</span>
          </span>
        </div>
      </div>

      {/* Main Map */}
      <RiskMap
        height="70vh"
        selectedRegionId={selectedRegionId}
        onSelectRegion={(id) => setSelectedRegionId(id)}
      />

      <div className="bg-sky-50 border border-sky-200 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-sky-800">
        <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
        <div>
          <span className="font-bold">Tip: </span>
          Click on any shaded region or marker to view the latest 3-hour rainfall projection, estimated street water depth, and shelter details.
        </div>
      </div>
    </div>
  );
}
