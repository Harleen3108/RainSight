import React from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, MapPin, FileText } from 'lucide-react';
import { FadeUp } from './FadeUp';

const PROBLEMS = [
  {
    icon:    Clock,
    titleKey:'problem.p1_title',
    bodyKey: 'problem.p1_body',
    iconCls: 'bg-rose-100 dark:bg-rose-900/40 text-rose-600 dark:text-rose-400',
  },
  {
    icon:    MapPin,
    titleKey:'problem.p2_title',
    bodyKey: 'problem.p2_body',
    iconCls: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400',
  },
  {
    icon:    FileText,
    titleKey:'problem.p3_title',
    bodyKey: 'problem.p3_body',
    iconCls: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400',
  },
];

export default function Problem() {
  const { t } = useTranslation();

  return (
    <section id="problem" className="py-16 sm:py-24 bg-slate-50 dark:bg-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeUp className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 block mb-3">
            {t('problem.label')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white max-w-2xl mx-auto">
            {t('problem.heading')}
          </h2>
        </FadeUp>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PROBLEMS.map((p, i) => {
            const Icon = p.icon;
            return (
              <FadeUp key={p.titleKey} delay={i * 120}>
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-6 shadow-sm hover:shadow-md transition-shadow h-full">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${p.iconCls}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-semibold text-lg text-slate-900 dark:text-white mb-2">
                    {t(p.titleKey)}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {t(p.bodyKey)}
                  </p>
                </div>
              </FadeUp>
            );
          })}
        </div>
      </div>
    </section>
  );
}
