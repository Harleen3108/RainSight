import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, Send, CheckCircle2, BarChart2, ArrowRight,
} from 'lucide-react';
import { mockRegions, DEMO_URL } from '../data/content';
import { FadeUp } from './FadeUp';

const BENEFIT_ICONS = [LayoutDashboard, Send, CheckCircle2, BarChart2];

const LEVEL_BADGE = {
  0: 'bg-emerald-500',
  1: 'bg-amber-500',
  2: 'bg-orange-500',
  3: 'bg-rose-600',
};

function DashboardMock() {
  return (
    <div className="rounded-2xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-900">
      {/* Header bar */}
      <div className="bg-slate-800 px-4 py-3 flex items-center justify-between border-b border-slate-700">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-amber-400 rounded-lg flex items-center justify-center shrink-0">
            <LayoutDashboard className="w-4 h-4 text-slate-900" />
          </div>
          <span className="text-white font-semibold text-sm">Flood Command Dashboard</span>
        </div>
        <span className="text-emerald-400 text-xs font-semibold flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          Live
        </span>
      </div>

      {/* Body: map left + list right */}
      <div className="grid grid-cols-5 divide-x divide-slate-700/60">
        {/* Map placeholder (3 cols) */}
        <div className="col-span-3 p-4">
          <div className="text-slate-500 text-[10px] uppercase tracking-wider mb-3">
            Punjab Risk Overlay
          </div>
          <div className="grid grid-cols-7 gap-1 opacity-70">
            {[0,0,1,1,2,0,0,
              0,1,2,3,2,1,0,
              1,2,3,3,2,1,0,
              0,1,2,2,1,0,0,
              0,0,1,1,0,0,0].map((lv, idx) => {
              const c = ['bg-emerald-900','bg-amber-900','bg-orange-900','bg-rose-900'];
              return <div key={idx} className={`h-5 rounded ${c[lv]}`} />;
            })}
          </div>
          <div className="flex gap-3 mt-3">
            {[['bg-emerald-500','Normal'],['bg-amber-500','Watch'],['bg-orange-500','Warning'],['bg-rose-600','Critical']].map(([cls,lbl]) => (
              <div key={lbl} className="flex items-center gap-1 text-[10px] text-slate-400">
                <span className={`w-2 h-2 rounded-full ${cls} shrink-0`} />
                {lbl}
              </div>
            ))}
          </div>
        </div>

        {/* Risk list (2 cols) */}
        <div className="col-span-2 p-4">
          <div className="text-slate-500 text-[10px] uppercase tracking-wider mb-3">
            Risk-Ranked Regions
          </div>
          <div className="space-y-2">
            {mockRegions.map((r) => (
              <div
                key={r.name}
                className="bg-slate-800/60 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <div className="text-white text-xs font-medium truncate">{r.name}</div>
                  <div className="text-slate-400 text-[10px]">{r.rain} · {r.depth}</div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className={`${LEVEL_BADGE[r.level]} text-white text-[9px] font-black px-1.5 py-0.5 rounded-full`}>
                    L{r.level}
                  </span>
                  <button className="bg-slate-700 hover:bg-slate-600 text-slate-300 text-[10px] px-2 py-0.5 rounded-md transition-colors flex items-center gap-0.5">
                    <Send className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ForAuthorities() {
  const { t } = useTranslation();

  const BENEFITS = [
    { key: 'auth.b1_title', bodyKey: 'auth.b1_body', icon: BENEFIT_ICONS[0] },
    { key: 'auth.b2_title', bodyKey: 'auth.b2_body', icon: BENEFIT_ICONS[1] },
    { key: 'auth.b3_title', bodyKey: 'auth.b3_body', icon: BENEFIT_ICONS[2] },
    { key: 'auth.b4_title', bodyKey: 'auth.b4_body', icon: BENEFIT_ICONS[3] },
  ];

  return (
    <section
      id="authorities"
      className="py-16 sm:py-24 bg-blue-950 dark:bg-slate-950"
      aria-label="For authorities"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <FadeUp className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-400 block mb-3">
            {t('auth.label')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white max-w-2xl mx-auto">
            {t('auth.heading')}
          </h2>
        </FadeUp>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Dashboard mock (7 cols) */}
          <FadeUp className="lg:col-span-7">
            <DashboardMock />
          </FadeUp>

          {/* Benefits list (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {BENEFITS.map((b, i) => {
              const Icon = b.icon;
              return (
                <FadeUp key={b.key} delay={i * 100}>
                  <div className="flex gap-4 items-start bg-blue-900/40 dark:bg-slate-800/40 rounded-2xl p-5 border border-blue-800/50 dark:border-slate-700">
                    <div className="w-9 h-9 bg-blue-800 dark:bg-slate-700 rounded-xl flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4.5 h-4.5 text-blue-200" style={{ width: '18px', height: '18px' }} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm text-white mb-1.5">
                        {t(b.key)}
                      </h3>
                      <p className="text-xs text-blue-200 dark:text-slate-400 leading-relaxed">
                        {t(b.bodyKey)}
                      </p>
                    </div>
                  </div>
                </FadeUp>
              );
            })}

            <FadeUp delay={400}>
              <a
                href={DEMO_URL}
                className="flex items-center justify-center gap-2 w-full py-3.5 bg-white dark:bg-slate-100 hover:bg-slate-100 text-blue-900 font-semibold text-sm rounded-xl transition-colors shadow-md mt-2"
              >
                Open the authority dashboard
                <ArrowRight className="w-4 h-4" />
              </a>
            </FadeUp>
          </div>
        </div>
      </div>
    </section>
  );
}
