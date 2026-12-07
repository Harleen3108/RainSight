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

  const levelConfig = {
    0: {
      gradientFrom: 'from-emerald-50',
      gradientTo: 'to-emerald-50/30',
      border: 'border-emerald-200',
      iconBg: 'bg-emerald-500',
      iconShadow: 'shadow-emerald-500/30',
      pillBg: 'bg-emerald-500',
      labelColor: 'text-emerald-700',
      messageColor: 'text-emerald-950',
      metricBg: 'bg-white',
      icon: ShieldCheck,
      statusLabel: t('levels.0'),
      glowClass: '',
    },
    1: {
      gradientFrom: 'from-amber-50',
      gradientTo: 'to-yellow-50/30',
      border: 'border-amber-200',
      iconBg: 'bg-amber-500',
      iconShadow: 'shadow-amber-500/30',
      pillBg: 'bg-amber-500',
      labelColor: 'text-amber-700',
      messageColor: 'text-amber-950',
      metricBg: 'bg-white',
      icon: AlertTriangle,
      statusLabel: t('levels.1'),
      glowClass: '',
    },
    2: {
      gradientFrom: 'from-orange-50',
      gradientTo: 'to-amber-50/30',
      border: 'border-orange-200',
      iconBg: 'bg-orange-500',
      iconShadow: 'shadow-orange-500/30',
      pillBg: 'bg-orange-500',
      labelColor: 'text-orange-700',
      messageColor: 'text-orange-950',
      metricBg: 'bg-white',
      icon: AlertOctagon,
      statusLabel: t('levels.2'),
      glowClass: '',
    },
    3: {
      gradientFrom: 'from-rose-50',
      gradientTo: 'to-red-50/50',
      border: 'border-rose-300',
      iconBg: 'bg-rose-600',
      iconShadow: 'shadow-rose-600/35',
      pillBg: 'bg-rose-600',
      labelColor: 'text-rose-700',
      messageColor: 'text-rose-950',
      metricBg: 'bg-white',
      icon: Siren,
      statusLabel: t('levels.3'),
      glowClass: 'shadow-rose-200',
    },
  };

  const cfg = levelConfig[level] ?? levelConfig[0];
  const Icon = cfg.icon;

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border-2 ${cfg.border} bg-gradient-to-br ${cfg.gradientFrom} ${cfg.gradientTo} p-5 sm:p-7 shadow-lg ${cfg.glowClass} animate-fade-in transition-all`}
    >
      {/* Subtle background watermark */}
      <div className="absolute -right-6 -top-6 opacity-[0.04] pointer-events-none select-none">
        <Icon className="w-36 h-36 text-current" />
      </div>

      {/* Top row: region + level pill */}
      <div className="flex items-start justify-between mb-4 relative">
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl ${cfg.iconBg} text-white shadow-lg ${cfg.iconShadow} ${level >= 3 ? 'animate-pulse' : ''}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest block">
              {regionName || 'Selected Location'}
            </span>
            <span className={`text-sm font-bold ${cfg.labelColor} block leading-tight mt-0.5`}>
              {cfg.statusLabel}
            </span>
          </div>
        </div>

        <span className={`${cfg.pillBg} text-white text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm`}>
          Level {level}
        </span>
      </div>

      {/* Main action message */}
      <div className="relative mb-5">
        <p className={`font-display text-xl sm:text-[22px] font-bold leading-snug ${cfg.messageColor} text-balance`}>
          "{primaryMessage || 'Normal weather conditions. No flood risk in this area.'}"
        </p>
      </div>

      {/* Metrics strip */}
      <div className="grid grid-cols-3 gap-2 pt-4 border-t border-slate-200/60">
        <div className={`${cfg.metricBg} rounded-xl p-3 border border-slate-100 shadow-sm`}>
          <div className="flex items-center gap-1 mb-1">
            <Droplets className="w-3.5 h-3.5 text-sky-500" />
            <span className="text-[10px] font-semibold text-slate-500 leading-none">{t('alert.forecast_3h')}</span>
          </div>
          <span className="text-lg font-bold text-slate-900 font-display block leading-none">
            {rainNext3h.toFixed(1)}<span className="text-xs font-medium text-slate-400 ml-0.5">mm</span>
          </span>
        </div>

        <div className={`${cfg.metricBg} rounded-xl p-3 border border-slate-100 shadow-sm`}>
          <div className="flex items-center gap-1 mb-1">
            <Waves className="w-3.5 h-3.5 text-cyan-600" />
            <span className="text-[10px] font-semibold text-slate-500 leading-none">{t('alert.flood_depth')}</span>
          </div>
          <span className="text-lg font-bold text-slate-900 font-display block leading-none">
            {inundationDepth > 0 ? (
              <>{inundationDepth.toFixed(0)}<span className="text-xs font-medium text-slate-400 ml-0.5">cm</span></>
            ) : (
              <span className="text-sm font-semibold text-emerald-600">None</span>
            )}
          </span>
        </div>

        <div className={`${cfg.metricBg} rounded-xl p-3 border border-slate-100 shadow-sm`}>
          <div className="flex items-center gap-1 mb-1">
            <Percent className="w-3.5 h-3.5 text-amber-500" />
            <span className="text-[10px] font-semibold text-slate-500 leading-none">Inundated</span>
          </div>
          <span className="text-lg font-bold text-slate-900 font-display block leading-none">
            {floodedArea > 0 ? `${floodedArea.toFixed(1)}%` : '0%'}
          </span>
        </div>
      </div>
    </div>
  );
}
