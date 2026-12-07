import React from 'react';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

export default function LanguageSwitch() {
  const { i18n } = useTranslation();

  const changeLanguage = (lang) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('rainwatch_lang', lang);
  };

  const languages = [
    { code: 'en', label: 'EN' },
    { code: 'hi', label: 'HI' },
    { code: 'pa', label: 'PA' },
  ];

  return (
    <div className="flex items-center gap-0.5 bg-slate-100 p-0.5 rounded-lg border border-slate-200">
      <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 hidden sm:block shrink-0" />
      {languages.map((l) => (
        <button
          key={l.code}
          onClick={() => changeLanguage(l.code)}
          className={`px-2.5 py-1.5 text-[11px] font-semibold rounded-md transition-all duration-150 ${
            i18n.language === l.code
              ? 'bg-white text-sky-700 shadow-sm font-bold'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {l.label}
        </button>
      ))}
    </div>
  );
}
