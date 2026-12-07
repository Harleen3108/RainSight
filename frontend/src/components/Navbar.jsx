import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  CloudRain, MapPin, AlertCircle, ShieldAlert, Bell,
  LayoutDashboard, Menu, X,
} from 'lucide-react';
import LanguageSwitch from './LanguageSwitch';
import LocationPickerModal from './LocationPickerModal';
import { useAppLocation } from '../context/LocationContext';

export default function Navbar() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { location, saveLocation } = useAppLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [locModalOpen, setLocModalOpen] = useState(false);

  const navItems = [
    { to: '/home', label: t('nav.home'), icon: CloudRain },
    { to: '/map', label: t('nav.map'), icon: MapPin },
    { to: '/report', label: t('nav.report'), icon: AlertCircle },
    { to: '/subscribe', label: t('nav.subscribe'), icon: Bell },
  ];

  const handleLocationSelect = (loc) => {
    saveLocation(loc);
    setLocModalOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/98 backdrop-blur-lg border-b border-slate-200/80 shadow-sm">
        {/* Sky accent bar */}
        <div className="h-0.5 bg-gradient-to-r from-sky-500 via-cyan-400 to-sky-600" />

        <div className="w-full max-w-[1600px] mx-auto px-5 xl:px-8 h-[60px] flex items-center justify-between gap-3">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 group shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 flex items-center justify-center text-white shadow-md shadow-sky-500/25 group-hover:scale-105 transition-all duration-200">
              <ShieldAlert style={{ width: '18px', height: '18px' }} />
            </div>
            <div className="leading-none hidden sm:block">
              <span className="font-display font-bold text-[17px] text-slate-900 tracking-tight block">
                {t('app_name')}
              </span>
              <span className="text-[9px] font-semibold text-sky-600 tracking-widest uppercase block mt-0.5">
                Early Flood Alert
              </span>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-0.5 flex-1 justify-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                      isActive
                        ? 'bg-sky-50 text-sky-700 font-semibold'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Location chip */}
            <button
              onClick={() => setLocModalOpen(true)}
              className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 hover:bg-sky-50 border border-slate-200 hover:border-sky-200 text-slate-600 hover:text-sky-700 text-xs font-semibold rounded-xl transition-all"
              title="Change location"
            >
              <MapPin className="w-3.5 h-3.5" />
              <span className="max-w-[120px] truncate">
                {location ? location.name : 'Set location'}
              </span>
            </button>

            <LanguageSwitch />

            <Link
              to="/admin"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white hover:bg-slate-700 text-xs font-semibold rounded-lg shadow-sm transition-all"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">{t('nav.admin')}</span>
            </Link>

            {/* Mobile hamburger */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-slate-500 hover:text-slate-800 rounded-lg"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile dropdown menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive ? 'bg-sky-50 text-sky-700' : 'text-slate-700 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  {item.label}
                </NavLink>
              );
            })}
            <button
              onClick={() => { setLocModalOpen(true); setMobileOpen(false); }}
              className="w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <MapPin className="w-4 h-4 text-sky-600" />
              {location ? `Location: ${location.name}` : 'Set my location'}
            </button>
          </div>
        )}
      </header>

      {/* Mobile bottom tab bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/98 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex justify-around items-center shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[11px] font-medium transition-all ${
                  isActive ? 'text-sky-600 bg-sky-50' : 'text-slate-400 hover:text-slate-700'
                }`
              }
            >
              <Icon className="w-5 h-5" />
              <span className="font-semibold">{item.label}</span>
            </NavLink>
          );
        })}
      </div>

      {/* Location picker modal */}
      {locModalOpen && (
        <LocationPickerModal
          onLocationSelect={handleLocationSelect}
          onClose={() => setLocModalOpen(false)}
        />
      )}
    </>
  );
}
