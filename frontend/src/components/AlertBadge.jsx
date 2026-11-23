import React from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, AlertTriangle, AlertOctagon, Siren, Droplets, Waves, Percent } from 'lucide-react';

export default function AlertBadge({
  level = 0,
  title = 'Normal',
  primaryMessage = '',
  rainNext3h = 0.0,
  inundationDepth = 0.0,
  floodedArea = 0.0,
  regionName = '',
}) {
  const { t } = useTranslation();

  // Dynamic theme config per level
  const levelConfig = {
    0: {
      bg: 'bg-emerald-500',
      lightBg: 'bg-emerald-50',
      border: 'border-emerald-200',
      text: 'text-emerald-950',
      badgeText: 'text-emerald-700',
      icon: ShieldCheck,
      statusLabel: t('levels.0'),
    },
    1: {
      bg: 'bg-amber-500',
      lightBg: 'bg-amber-50',
      border: 'border-amber-200',
      text: 'text-amber-950',
      badgeText: 'text-amber-700',
      icon: AlertTriangle,
      statusLabel: t('levels.1'),
    },
    2: {
      bg: 'bg-orange-500',
      lightBg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-950',
      badgeText: 'text-orange-700',
      icon: AlertOctagon,
      statusLabel: t('levels.2'),
    },
    3: {
      bg: 'bg-rose-600',
      lightBg: 'bg-rose-50',
      border: 'border-rose-300',
      text: 'text-rose-950',
      badgeText: 'text-rose-700',
      icon: Siren,
      statusLabel: t('levels.3'),
    },
  };

  const current = levelConfig[level] || levelConfig[0];
  const Icon = current.icon;

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border-2 ${current.border} ${current.lightBg} p-6 sm:p-8 shadow-xl shadow-slate-200/50 transition-all`}
    >
      {/* Top Status Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={`p-2.5 rounded-2xl ${current.bg} text-white shadow-md animate-pulse`}>
            <Icon className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs uppercase font-extrabold tracking-wider text-slate-500 block">
              {regionName || 'Selected Location'}
            </span>
            <span className={`text-base font-black tracking-tight ${current.badgeText}`}>
              {current.statusLabel}
            </span>
          </div>
        </div>

        {/* Level Indicator Pill */}
        <span
          className={`px-3.5 py-1 rounded-full text-xs font-black uppercase tracking-wider text-white ${current.bg} shadow-sm`}
        >
          Level {level}
        </span>
      </div>

      {/* Main Single-Sentence Plain-Language Action Message */}
      <div className="my-5">
        <h2 className={`text-xl sm:text-2xl font-black leading-snug tracking-tight ${current.text}`}>
          "{primaryMessage || 'Normal weather conditions in this area.'}"
        </h2>
      </div>

      {/* Core Hydrological Metrics Strip */}
      <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-200/80">
        <div className="bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-slate-100">
          <div className="flex items-center gap-1 text-slate-500 text-xs font-semibold mb-1">
            <Droplets className="w-3.5 h-3.5 text-sky-500" />
            <span>{t('alert.forecast_3h')}</span>
          </div>
          <span className="text-lg font-black text-slate-900 block">
            {rainNext3h.toFixed(1)} <span className="text-xs font-semibold text-slate-500">mm</span>
          </span>
        </div>

        <div className="bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-slate-100">
          <div className="flex items-center gap-1 text-slate-500 text-xs font-semibold mb-1">
            <Waves className="w-3.5 h-3.5 text-cyan-600" />
            <span>{t('alert.flood_depth')}</span>
          </div>
          <span className="text-lg font-black text-slate-900 block">
            {inundationDepth > 0 ? (
              <>
                {inundationDepth.toFixed(0)}{' '}
                <span className="text-xs font-semibold text-slate-500">cm</span>
              </>
            ) : (
              <span className="text-sm font-semibold text-emerald-600">None</span>
            )}
          </span>
        </div>

        <div className="bg-white/80 backdrop-blur-sm p-3 rounded-xl border border-slate-100">
          <div className="flex items-center gap-1 text-slate-500 text-xs font-semibold mb-1">
            <Percent className="w-3.5 h-3.5 text-amber-500" />
            <span>Inundated</span>
          </div>
          <span className="text-lg font-black text-slate-900 block">
            {floodedArea > 0 ? `${floodedArea.toFixed(1)}%` : '0%'}
          </span>
        </div>
      </div>
    </div>
  );
}
