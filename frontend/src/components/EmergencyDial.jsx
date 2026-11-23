import React from 'react';
import { useTranslation } from 'react-i18next';
import { PhoneCall, Shield, HeartPulse, LifeBuoy } from 'lucide-react';

export default function EmergencyDial() {
  const { t } = useTranslation();

  const emergencyNumbers = [
    { title: 'National Emergency', number: '112', icon: Shield, bg: 'bg-rose-50 text-rose-700 border-rose-200' },
    { title: 'Disaster Control', number: '1077', icon: LifeBuoy, bg: 'bg-amber-50 text-amber-700 border-amber-200' },
    { title: 'Ambulance', number: '108', icon: HeartPulse, bg: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-3">
        <PhoneCall className="w-5 h-5 text-rose-500" />
        <h4 className="font-extrabold text-sm sm:text-base text-slate-900">
          {t('alert.emergency_call')}
        </h4>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {emergencyNumbers.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.number}
              href={`tel:${item.number}`}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all hover:scale-105 active:scale-95 ${item.bg}`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-base font-black tracking-tight">{item.number}</span>
              <span className="text-[10px] font-semibold opacity-80 leading-tight">{item.title}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
