import React from 'react';
import { useTranslation } from 'react-i18next';
import { Droplets } from 'lucide-react';
import { DEMO_URL, GITHUB_URL } from '../data/content';

const LINKS = [
  { href: '#how-it-works', key: 'nav.how' },
  { href: '#features',     key: 'nav.features' },
  { href: '#authorities',  key: 'nav.authorities' },
  { href: '#faq',          key: 'nav.faq' },
];

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="bg-slate-950 dark:bg-black border-t border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-800 to-blue-600 flex items-center justify-center">
                <Droplets className="w-4 h-4 text-white" />
              </div>
              <span className="font-display font-bold text-white text-[17px]">
                {t('app_name')}
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
              {t('footer.tagline')}
            </p>
          </div>

          {/* Nav links */}
          <div>
            <h4 className="text-slate-300 font-semibold text-xs uppercase tracking-widest mb-4">
              {t('footer.links_title')}
            </h4>
            <ul className="space-y-2.5">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    className="text-slate-400 hover:text-white text-sm transition-colors"
                  >
                    {t(l.key)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-slate-300 font-semibold text-xs uppercase tracking-widest mb-4">
              Quick links
            </h4>
            <ul className="space-y-2.5">
              <li>
                <a href={DEMO_URL} className="text-slate-400 hover:text-white text-sm transition-colors">
                  Try the demo →
                </a>
              </li>
              <li>
                <a href={GITHUB_URL} className="text-slate-400 hover:text-white text-sm transition-colors">
                  Source code (GitHub)
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>{t('footer.copy')}</p>
          <p className="text-center sm:text-right italic">
            {t('footer.disclaimer')}
          </p>
        </div>
      </div>
    </footer>
  );
}
