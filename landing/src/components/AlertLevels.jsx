import React from 'react';
import { useTranslation } from 'react-i18next';
import { ShieldCheck, AlertTriangle, AlertOctagon, Siren, Droplets } from 'lucide-react';
import { alertLevels } from '../data/content';
import { FadeUp } from './FadeUp';

const ICONS = [ShieldCheck, AlertTriangle, AlertOctagon, Siren];
const RAIN_RANGES = ['< 15 mm', '15–35 mm', '35–65 mm', '> 65 mm'];

export default function AlertLevels() {
  const { t } = useTranslation();

  return (
    <section id="alert-levels" className="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeUp className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 block mb-3">
            {t('alerts.label')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white max-w-xl mx-auto">
            {t('alerts.heading')}
          </h2>
        </FadeUp>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
          {alertLevels.map((al, i) => {
            const Icon = ICONS[i];
            return (
              <FadeUp key={al.level} delay={i * 100}>
                <div
                  className={`rounded-2xl border-2 p-5 h-full flex flex-col hover:scale-[1.02] transition-transform cursor-default ${al.bgLight} ${al.border}`}
                >
                  {/* Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${al.badge} text-white shadow-sm`}>
                      <Icon className="w-4.5 h-4.5" style={{ width: '18px', height: '18px' }} />
                    </div>
                    <span className={`${al.badge} text-white text-[10px] font-black px-2.5 py-1 rounded-full`}>
                      Level {al.level}
                    </span>
                  </div>

                  {/* Level name */}
                  <h3 className="font-display font-bold text-base text-slate-900 dark:text-white mb-2">
                    {t(al.nameKey)}
                  </h3>

                  {/* Rain range */}
                  <div className="flex items-center gap-1.5 mb-3">
                    <Droplets className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                    <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                      {t('alerts.rain_label')}: {RAIN_RANGES[i]}
                    </span>
                  </div>

                  {/* Plain-language message */}
                  <p className="text-sm text-slate-700 dark:text-slate-300 italic leading-relaxed mt-auto">
                    "{t(al.textKey)}"
                  </p>
                </div>
              </FadeUp>
            );
          })}
        </div>

        <FadeUp>
          <p className="text-center text-xs text-slate-400 dark:text-slate-500 max-w-xl mx-auto">
            {t('alerts.note')}
          </p>
        </FadeUp>
      </div>
    </section>
  );
}
