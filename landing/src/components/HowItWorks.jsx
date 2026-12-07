import React from 'react';
import { useTranslation } from 'react-i18next';
import { Database, Cpu, Waves, Bell, Satellite, Radio, Gauge, CloudRain } from 'lucide-react';
import { FadeUp } from './FadeUp';

const STEPS = [
  {
    num:     '01',
    icon:    Database,
    titleKey:'how.s1_title',
    bodyKey: 'how.s1_body',
    iconCls: 'bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300',
    numCls:  'text-blue-200 dark:text-blue-800',
  },
  {
    num:     '02',
    icon:    Cpu,
    titleKey:'how.s2_title',
    bodyKey: 'how.s2_body',
    iconCls: 'bg-violet-100 dark:bg-violet-900/50 text-violet-700 dark:text-violet-300',
    numCls:  'text-violet-200 dark:text-violet-800',
  },
  {
    num:     '03',
    icon:    Waves,
    titleKey:'how.s3_title',
    bodyKey: 'how.s3_body',
    iconCls: 'bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300',
    numCls:  'text-cyan-200 dark:text-cyan-800',
  },
  {
    num:     '04',
    icon:    Bell,
    titleKey:'how.s4_title',
    bodyKey: 'how.s4_body',
    iconCls: 'bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300',
    numCls:  'text-emerald-200 dark:text-emerald-800',
  },
];

const DATA_SOURCES = [
  { icon: Satellite,  label: 'Satellite',          sub: 'Rain rate (mm/hr)',      cls: 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-200 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300' },
  { icon: Radio,      label: 'Doppler Radar',       sub: 'Reflectivity (dBZ)',     cls: 'bg-rose-50 dark:bg-rose-900/30 border-rose-200 dark:border-rose-700 text-rose-700 dark:text-rose-300' },
  { icon: Gauge,      label: 'Ground Gauge',         sub: 'Rain 1 h / 24 h (mm)',  cls: 'bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-300' },
  { icon: CloudRain,  label: 'NWP Model',            sub: '3 h forecast (mm)',     cls: 'bg-sky-50 dark:bg-sky-900/30 border-sky-200 dark:border-sky-700 text-sky-700 dark:text-sky-300' },
];

export default function HowItWorks() {
  const { t } = useTranslation();

  return (
    <section id="how-it-works" className="py-16 sm:py-24 bg-white dark:bg-slate-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeUp className="text-center mb-14">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 block mb-3">
            {t('how.label')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white max-w-2xl mx-auto">
            {t('how.heading')}
          </h2>
        </FadeUp>

        {/* 4 step cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-14">
          {STEPS.map((step, i) => {
            const Icon = step.icon;
            return (
              <FadeUp key={step.num} delay={i * 100}>
                <div className="relative bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm hover:shadow-md transition-shadow h-full overflow-hidden">
                  {/* Large step number watermark */}
                  <div className={`absolute -top-3 -right-1 text-7xl font-black select-none pointer-events-none ${step.numCls}`}>
                    {step.num}
                  </div>

                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 relative z-10 ${step.iconCls}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white mb-2 relative z-10">
                    {t(step.titleKey)}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed relative z-10">
                    {t(step.bodyKey)}
                  </p>
                </div>
              </FadeUp>
            );
          })}
        </div>

        {/* Data sources diagram */}
        <FadeUp>
          <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 text-center mb-6">
              {t('how.sources_label')}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-3">
              {/* Four sources */}
              <div className="grid grid-cols-2 sm:grid-cols-1 gap-2 sm:w-auto">
                {DATA_SOURCES.map((src) => {
                  const Icon = src.icon;
                  return (
                    <div
                      key={src.label}
                      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-xs font-semibold ${src.cls}`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="font-bold leading-none">{src.label}</div>
                        <div className="text-[10px] opacity-70 mt-0.5 font-normal">{src.sub}</div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Arrow */}
              <div className="text-slate-400 dark:text-slate-600 rotate-90 sm:rotate-0 text-2xl font-light select-none">
                →
              </div>

              {/* AI Engine */}
              <div className="bg-blue-800 text-white rounded-2xl px-6 py-5 text-center shadow-lg shadow-blue-900/30">
                <Cpu className="w-7 h-7 mx-auto mb-2 text-blue-200" />
                <div className="font-display font-bold text-sm leading-tight">AI Fusion</div>
                <div className="text-xs text-blue-200 mt-0.5">Random Forest</div>
              </div>

              {/* Arrow */}
              <div className="text-slate-400 dark:text-slate-600 rotate-90 sm:rotate-0 text-2xl font-light select-none">
                →
              </div>

              {/* Output */}
              <div className="bg-emerald-700 text-white rounded-2xl px-6 py-5 text-center shadow-lg shadow-emerald-900/30">
                <Bell className="w-7 h-7 mx-auto mb-2 text-emerald-200" />
                <div className="font-display font-bold text-sm leading-tight">Your Alert</div>
                <div className="text-xs text-emerald-200 mt-0.5">Plain language</div>
              </div>
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
