import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { subscribeAlerts } from '../../api/client';
import { Bell, CheckCircle2, MessageSquare, Smartphone, ShieldCheck } from 'lucide-react';

export default function Subscribe() {
  const { t, i18n } = useTranslation();

  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [language, setLanguage] = useState(i18n.language || 'en');
  const [channel, setChannel] = useState('sms');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!phone.trim()) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      await subscribeAlerts({
        phone: phone.trim(),
        name: name.trim(),
        language,
        channel,
      });
      setSubmitted(true);
    } catch (err) {
      console.error(err);
      setErrorMsg('Subscription failed. Please check your phone number.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="max-w-md mx-auto px-4 py-12 text-center pb-24 md:pb-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mb-2">
            {t('subscribe.success')}
          </h2>
          <p className="text-sm text-slate-600 mb-6">
            Early flood warnings for your area will be delivered to <b>{phone}</b> via {channel.toUpperCase()}.
          </p>
          <button
            onClick={() => {
              setSubmitted(false);
              setPhone('');
              setName('');
            }}
            className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-sm text-sm"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto px-4 py-6 space-y-6 pb-24 md:pb-12">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span className="p-2 bg-sky-100 text-sky-700 rounded-xl">
            <Bell className="w-5 h-5" />
          </span>
          <span>{t('subscribe.title')}</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          {t('subscribe.subtitle')}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
            {t('subscribe.phone')} *
          </label>
          <input
            type="tel"
            required
            placeholder="e.g. +91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
            {t('subscribe.name')}
          </label>
          <input
            type="text"
            placeholder="e.g. Harpreet Singh"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-bold focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="en">English</option>
              <option value="hi">हिंदी (Hindi)</option>
              <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1">
              Channel
            </label>
            <select
              value={channel}
              onChange={(e) => setChannel(e.target.value)}
              className="w-full px-3 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 font-bold focus:ring-2 focus:ring-sky-500 focus:outline-none"
            >
              <option value="sms">SMS Text</option>
              <option value="whatsapp">WhatsApp</option>
              <option value="push">Web Push</option>
            </select>
          </div>
        </div>

        {errorMsg && (
          <div className="text-xs text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200 font-semibold">
            {errorMsg}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-sm rounded-xl shadow-md shadow-sky-600/20 transition-all disabled:opacity-50"
        >
          {submitting ? 'Subscribing...' : t('subscribe.submit')}
        </button>

        <p className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>No spam. Emergency warnings only. Free service.</span>
        </p>
      </form>
    </div>
  );
}
