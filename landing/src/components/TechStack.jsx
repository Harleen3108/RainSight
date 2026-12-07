import React from 'react';
import { useTranslation } from 'react-i18next';
import { techStack } from '../data/content';
import { FadeUp } from './FadeUp';

export default function TechStack() {
  const { t } = useTranslation();

  return (
    <section id="tech-stack" className="py-14 sm:py-20 bg-slate-50 dark:bg-slate-900">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <FadeUp className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 block mb-3">
            {t('tech.label')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 dark:text-white">
            {t('tech.heading')}
          </h2>
        </FadeUp>

        <FadeUp>
          <div className="flex flex-wrap justify-center gap-3">
            {techStack.map((item) => (
              <div
                key={item.name}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs font-semibold shadow-sm ${item.cls} border-current/20`}
              >
                <span className="font-bold">{item.name}</span>
                <span className="opacity-60 font-normal hidden sm:inline">— {item.desc}</span>
              </div>
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
