import React from 'react';
import { useTranslation } from 'react-i18next';
import { X, Check } from 'lucide-react';
import { comparisonRows } from '../data/content';
import { FadeUp } from './FadeUp';

export default function Comparison() {
  const { t } = useTranslation();

  return (
    <section id="compare" className="py-16 sm:py-24 bg-white dark:bg-slate-950">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <FadeUp className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-blue-700 dark:text-blue-400 block mb-3">
            {t('compare.label')}
          </span>
          <h2 className="text-3xl sm:text-4xl font-display font-bold text-slate-900 dark:text-white max-w-2xl mx-auto">
            {t('compare.heading')}
          </h2>
        </FadeUp>

        <FadeUp>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <table className="w-full text-sm" role="table">
              <thead>
                <tr className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
                  <th
                    scope="col"
                    className="text-left px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 w-1/3"
                  >
                    {t('compare.col_feature')}
                  </th>
                  <th
                    scope="col"
                    className="text-left px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 w-1/3"
                  >
                    {t('compare.col_them')}
                  </th>
                  <th
                    scope="col"
                    className="text-left px-5 py-3.5 text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-400 w-1/3"
                  >
                    {t('compare.col_us')}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {comparisonRows.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={i % 2 === 0 ? 'bg-white dark:bg-slate-950' : 'bg-slate-50/60 dark:bg-slate-900/60'}
                  >
                    <td className="px-5 py-4 font-medium text-slate-700 dark:text-slate-300 text-sm">
                      {row.feature}
                    </td>
                    <td className="px-5 py-4">
                      <span className="flex items-start gap-2 text-slate-500 dark:text-slate-500 text-sm">
                        <X className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                        {row.them}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className="flex items-start gap-2 text-slate-800 dark:text-slate-200 text-sm font-medium">
                        <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" aria-hidden="true" />
                        {row.us}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}
