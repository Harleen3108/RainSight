import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Droplets, Globe, Menu, X } from 'lucide-react';
import { DEMO_URL } from '../data/content';

const LANGS = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'HI' },
  { code: 'pa', label: 'PA' },
];

const NAV_LINKS = [
  { href: '#how-it-works', key: 'nav.how' },
  { href: '#features',     key: 'nav.features' },
  { href: '#authorities',  key: 'nav.authorities' },
  { href: '#faq',          key: 'nav.faq' },
];

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const changeLang = (code) => {
    i18n.changeLanguage(code);
    localStorage.setItem('fs_lang', code);
    setMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-sm border-b border-slate-200'
          : 'bg-transparent'
      }`}
    >
      {/* Blue accent line */}
      <div className="h-0.5 bg-gradient-to-r from-blue-700 via-sky-500 to-blue-700" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Logo */}
        <a href="#" aria-label="FloodSaathi home" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-800 to-blue-600 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
            <Droplets className="w-4 h-4 text-white" />
          </div>
          <span className="font-display font-bold text-[17px] text-blue-900 leading-none">
            {t('app_name')}
          </span>
        </a>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="px-3.5 py-2 text-sm font-medium text-slate-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
            >
              {t(l.key)}
            </a>
          ))}
        </nav>

        {/* Right controls */}
        <div className="flex items-center gap-2">
          {/* Language switch */}
          <div className="hidden sm:flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
            <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 shrink-0" />
            {LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => changeLang(l.code)}
                aria-label={`Switch to ${l.label}`}
                className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md transition-all ${
                  i18n.language === l.code
                    ? 'bg-white text-blue-700 shadow-sm font-bold'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* CTA */}
          <a
            href={DEMO_URL}
            className="hidden sm:flex items-center px-4 py-2 bg-blue-800 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg shadow-sm transition-colors"
          >
            {t('nav.cta')}
          </a>

          {/* Mobile hamburger */}
          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Open menu"
            aria-expanded={menuOpen}
            className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1 shadow-lg">
          {NAV_LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setMenuOpen(false)}
              className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg transition-colors"
            >
              {t(l.key)}
            </a>
          ))}

          {/* Language switch – mobile */}
          <div className="flex items-center gap-1 pt-2 border-t border-slate-100">
            {LANGS.map((l) => (
              <button
                key={l.code}
                onClick={() => changeLang(l.code)}
                className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  i18n.language === l.code
                    ? 'bg-blue-800 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>

          <a
            href={DEMO_URL}
            className="block mt-2 w-full text-center py-3 bg-blue-800 hover:bg-blue-700 text-white text-sm font-semibold rounded-lg transition-colors"
          >
            {t('nav.cta')}
          </a>
        </div>
      )}
    </header>
  );
}
