import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp, CheckCircle2, Info, Cpu, Activity } from 'lucide-react';

export default function WhyAlert({ explanation = {}, confidencePct = 85, modelVersion = 'rf-v1.0.0' }) {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);

  const sourcesAgreed = explanation?.sources_agreed || [];
  const sourcesEvaluated = explanation?.sources_evaluated || ['radar', 'ground_gauge', 'satellite', 'nwp_forecast'];
  const keyFactors = explanation?.key_factors || [];
  const summary = explanation?.summary || 'Multi-source sensor consensus.';

  const sourceLabels = {
    radar: 'Doppler Radar (dBZ)',
    ground_gauge: 'Ground Rain Gauge',
    satellite: 'Satellite Cloud Convection',
    nwp_forecast: 'NWP Weather Model',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm transition-all">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-100 text-sky-700 rounded-xl">
            <Info className="w-5 h-5" />
          </div>
          <div>
            <span className="font-extrabold text-sm sm:text-base text-slate-900 block leading-tight">
              {t('alert.why_alert_btn')}
            </span>
            <span className="text-xs text-slate-500 block">
              {explanation?.source_agreement_ratio
                ? `${explanation.source_agreement_ratio} sources agree`
                : t('alert.why_alert_desc')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick Confidence Meter Pill */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1 rounded-full text-xs font-bold text-slate-700">
            <Activity className="w-3.5 h-3.5 text-sky-600" />
            <span>{confidencePct}%</span>
          </div>
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-slate-400" />
          ) : (
            <ChevronDown className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-2 border-t border-slate-100 bg-slate-50/50 space-y-4 text-xs sm:text-sm">
          {/* Confidence Meter Bar */}
          <div>
            <div className="flex justify-between items-center mb-1 text-xs font-bold text-slate-700">
              <span>{t('alert.confidence')}</span>
              <span className="text-sky-700">{confidencePct}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${
                  confidencePct >= 80 ? 'bg-emerald-500' : confidencePct >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                }`}
                style={{ width: `${confidencePct}%` }}
              />
            </div>
          </div>

          {/* Sources Agreement Checklist */}
          <div>
            <span className="font-extrabold text-slate-800 text-xs uppercase tracking-wider block mb-2">
              {t('alert.sources_agreed')}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {sourcesEvaluated.map((src) => {
                const agreed = sourcesAgreed.includes(src);
                return (
                  <div
                    key={src}
                    className={`flex items-center gap-2 p-2 rounded-xl border text-xs font-semibold ${
                      agreed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-500'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${agreed ? 'text-emerald-600' : 'text-slate-300'}`}
                    />
                    <span className="truncate">{sourceLabels[src] || src}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Key Contributing Factors */}
          {keyFactors.length > 0 && (
            <div>
              <span className="font-extrabold text-slate-800 text-xs uppercase tracking-wider block mb-1.5">
                {t('alert.key_factors')}
              </span>
              <ul className="space-y-1 text-slate-600">
                {keyFactors.map((factor, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <span className="text-sky-600 font-bold">•</span>
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Footer with Model Version */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500 font-medium">
            <span className="flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-slate-400" />
              <span>Model: {modelVersion}</span>
            </span>
            <span>{summary}</span>
          </div>
        </div>
      )}
    </div>
  );
}
