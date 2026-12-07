import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp, CheckCircle2, Info, Cpu, Activity } from 'lucide-react';

export default function WhyAlert({ explanation = {}, confidencePct = 85, modelVersion = 'rf-v1.0.0', dataProvenance = null }) {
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

  const confidenceColor =
    confidencePct >= 80 ? 'bg-emerald-500' : confidencePct >= 60 ? 'bg-amber-500' : 'bg-rose-500';
  const confidenceTextColor =
    confidencePct >= 80 ? 'text-emerald-700' : confidencePct >= 60 ? 'text-amber-700' : 'text-rose-600';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-4 flex items-center justify-between text-left hover:bg-slate-50/80 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-sky-50 text-sky-600 rounded-xl border border-sky-100">
            <Info className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
          </div>
          <div>
            <span className="font-semibold text-sm text-slate-900 block leading-tight">
              {t('alert.why_alert_btn')}
            </span>
            <span className="text-xs text-slate-400 block mt-0.5">
              {explanation?.source_agreement_ratio
                ? `${explanation.source_agreement_ratio} sources agree`
                : t('alert.why_alert_desc')}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${confidenceTextColor} bg-slate-100`}>
            <Activity className="w-3 h-3" />
            <span>{confidencePct}%</span>
          </div>
          {expanded
            ? <ChevronUp className="w-4 h-4 text-slate-400" />
            : <ChevronDown className="w-4 h-4 text-slate-400" />}
        </div>
      </button>

      {expanded && (
        <div className="px-5 pb-5 pt-3 border-t border-slate-100 bg-slate-50/40 space-y-4 animate-fade-in">
          {/* Confidence Bar */}
          <div>
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-xs font-semibold text-slate-600">{t('alert.confidence')}</span>
              <span className={`text-xs font-bold ${confidenceTextColor}`}>{confidencePct}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${confidenceColor}`}
                style={{ width: `${confidencePct}%` }}
              />
            </div>
          </div>

          {/* Sources Agreement */}
          <div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
              {t('alert.sources_agreed')}
            </span>
            <div className="grid grid-cols-2 gap-2">
              {sourcesEvaluated.map((src) => {
                const agreed = sourcesAgreed.includes(src);
                return (
                  <div
                    key={src}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-medium transition-colors ${
                      agreed
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-400'
                    }`}
                  >
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${agreed ? 'text-emerald-500' : 'text-slate-300'}`} />
                    <span className="truncate">{sourceLabels[src] || src}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Key Factors */}
          {keyFactors.length > 0 && (
            <div>
              <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                {t('alert.key_factors')}
              </span>
              <ul className="space-y-1">
                {keyFactors.map((factor, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                    <span className="text-sky-500 font-bold mt-0.5">•</span>
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Data provenance labels */}
          {dataProvenance && (
            <div className="bg-slate-50 rounded-xl p-3 border border-slate-200">
              <div className="flex items-center justify-between mb-2">
                {dataProvenance.is_live ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] font-bold rounded-full">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full inline-block" />
                    Live: Open-Meteo
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-slate-200 text-slate-500 text-[10px] font-bold rounded-full">
                    Demo data
                  </span>
                )}
                {dataProvenance.fetched_at && (
                  <span className="text-[10px] text-slate-400">
                    {new Date(dataProvenance.fetched_at).toLocaleTimeString()}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                <div>
                  <span className="text-emerald-600 font-semibold block mb-0.5">Real</span>
                  {(dataProvenance.real_fields || []).map((f) => (
                    <span key={f} className="block text-slate-500">{f}</span>
                  ))}
                </div>
                <div>
                  <span className="text-amber-600 font-semibold block mb-0.5">Simulated</span>
                  {(dataProvenance.simulated_fields || []).map((f) => (
                    <span key={f} className="block text-slate-500">{f}</span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-400 font-medium">
            <span className="flex items-center gap-1">
              <Cpu className="w-3 h-3" />
              <span>Model: {modelVersion}</span>
            </span>
            <span className="truncate ml-2">{summary}</span>
          </div>
        </div>
      )}
    </div>
  );
}
