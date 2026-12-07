import React from 'react';
import { useTranslation } from 'react-i18next';
import { PhoneCall, Shield, HeartPulse, LifeBuoy } from 'lucide-react';

export default function EmergencyDial() {
  const { t } = useTranslation();

  const emergencyNumbers = [
    {
      title: 'National Emergency',
      number: '112',
      icon: Shield,
      iconColor: 'text-rose-600',
      bg: 'bg-rose-50 hover:bg-rose-100 border-rose-200',
      numColor: 'text-rose-700',
    },
    {
      title: 'Disaster Control',
      number: '1077',
      icon: LifeBuoy,
      iconColor: 'text-amber-600',
      bg: 'bg-amber-50 hover:bg-amber-100 border-amber-200',
      numColor: 'text-amber-700',
    },
    {
      title: 'Ambulance',
      number: '108',
      icon: HeartPulse,
      iconColor: 'text-emerald-600',
      bg: 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200',
      numColor: 'text-emerald-700',
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-3.5">
        <PhoneCall className="w-4.5 h-4.5 text-rose-500" style={{ width: '18px', height: '18px' }} />
        <h4 className="font-semibold text-sm text-slate-900">{t('alert.emergency_call')}</h4>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {emergencyNumbers.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.number}
              href={`tel:${item.number}`}
              className={`flex flex-col items-center justify-center p-3 rounded-xl border text-center transition-all duration-150 hover:scale-105 active:scale-95 ${item.bg}`}
            >
              <Icon className={`w-5 h-5 mb-1.5 ${item.iconColor}`} />
              <span className={`text-base font-display font-bold ${item.numColor}`}>{item.number}</span>
              <span className="text-[10px] font-medium text-slate-500 leading-tight mt-0.5">{item.title}</span>
            </a>
          );
        })}
      </div>
    </div>
  );
}
