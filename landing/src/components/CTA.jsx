import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Github } from 'lucide-react';
import { DEMO_URL, GITHUB_URL } from '../data/content';
import { FadeUp } from './FadeUp';

export default function CTA() {
  const { t } = useTranslation();

  return (
    <section
      id="cta"
      className="py-16 sm:py-24 bg-gradient-to-br from-blue-900 via-blue-800 to-blue-950 dark:from-blue-950 dark:via-slate-900 dark:to-slate-950"
      aria-label="Call to action"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
        <FadeUp>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-white mb-5 leading-tight">
            {t('cta.heading')}
          </h2>
          <p className="text-blue-200 dark:text-slate-300 text-base sm:text-lg mb-8 max-w-xl mx-auto leading-relaxed">
            {t('cta.body')}
          </p>

          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href={DEMO_URL}
              className="flex items-center gap-2 px-7 py-3.5 bg-white hover:bg-blue-50 text-blue-900 font-semibold rounded-xl shadow-lg shadow-blue-900/40 transition-all hover:scale-105 active:scale-100 text-sm"
            >
              {t('cta.btn1')}
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href={GITHUB_URL}
              className="flex items-center gap-2 px-7 py-3.5 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-xl border border-white/20 transition-all text-sm"
            >
              <Github className="w-4 h-4" />
              {t('cta.btn2')}
            </a>
          </div>

          <p className="text-blue-300/70 dark:text-slate-500 text-xs mt-8 italic">
            {t('cta.note')}
          </p>
        </FadeUp>
      </div>
    </section>
  );
}
