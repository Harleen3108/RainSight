import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { faqItems } from '../data/content';
import { FadeUp } from './FadeUp';

function FAQItem({ q, a, isOpen, onClick }) {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
      <button
        onClick={onClick}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
      >
        <span className="font-semibold text-sm text-slate-900 dark:text-white leading-snug">
          {q}
        </span>
        {isOpen
          ? <ChevronUp  className="w-4 h-4 text-slate-400 shrink-0" />
          : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
      </button>

      {isOpen && (
        <div className="px-5 pb-5 pt-1 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
            {a}
          </p>
        </div>
      )}
    </div>
  );
}

export default function FAQ() {
  const { t } = useTranslation();
  const [openIdx, setOpenIdx] = useState(0);

  const toggle = (i) => setOpenIdx(openIdx === i ? null : i);

  return (
    <section id="faq" className="py-16 sm:py-24 bg-white dark:bg-slate-950">
      <div className="max-w-3xl mx-auto px-4 sm:px-6">
        <FadeUp className="text-center mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 block mb-3">
            {t('faq.label')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white">
            {t('faq.heading')}
          </h2>
        </FadeUp>

        <FadeUp>
          <div className="space-y-3" role="list">
            {faqItems.map((item, i) => (
              <FAQItem
                key={i}
                q={item.q}
                a={item.a}
                isOpen={openIdx === i}
                onClick={() => toggle(i)}
              />
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
