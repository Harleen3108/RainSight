import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { subscribeAlerts } from '../../api/client';
import {
  Bell, CheckCircle2, ShieldCheck, MessageSquare,
  Smartphone, Globe2, Zap, Clock, Users,
} from 'lucide-react';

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
      await subscribeAlerts({ phone: phone.trim(), name: name.trim(), language, channel });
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
      <div className="w-full max-w-[1600px] mx-auto px-4 xl:px-8 py-16 text-center pb-24 md:pb-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-10 shadow-sm max-w-lg mx-auto">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-display font-bold text-slate-900 mb-2">{t('subscribe.success')}</h2>
          <p className="text-sm text-slate-600 mb-6">
            Early flood warnings for your area will be delivered to <b>{phone}</b> via {channel.toUpperCase()}.
            You can unsubscribe any time by replying STOP.
          </p>
          <button
            onClick={() => { setSubmitted(false); setPhone(''); setName(''); }}
            className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-sm text-sm"
          >
            Done
          </button>
        </div>
      </div>
    );
  }

  /* SMS preview text by language */
  const smsPreview = {
    en: 'FLOOD ALERT: Heavy rain approaching Phagwara (~84mm). Water may collect on streets. Move valuables upstairs. Avoid underpasses.',
    hi: 'बाढ़ चेतावनी: भारी बारिश की संभावना। सड़कों पर पानी भर सकता है। तुरंत वाहनों को ऊंचे स्थानों पर ले जाएं।',
    pa: 'ਹੜ੍ਹ ਚੇਤਾਵਨੀ: ਭਾਰੀ ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ। ਸੜਕਾਂ \'ਤੇ ਪਾਣੀ ਭਰ ਸਕਦਾ ਹੈ। ਕੀਮਤੀ ਸਮਾਨ ਉੱਪਰ ਰੱਖੋ।',
  };

  return (
    <div className="w-full max-w-[1600px] mx-auto px-4 xl:px-8 py-6 pb-24 md:pb-10">
      {/* Page header */}
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-display font-bold text-slate-900 flex items-center gap-2.5">
          <span className="p-2 bg-sky-100 text-sky-700 rounded-xl">
            <Bell className="w-6 h-6" />
          </span>
          {t('subscribe.title')}
        </h1>
        <p className="text-sm text-slate-500 mt-1 ml-0.5">{t('subscribe.subtitle')}</p>
      </div>

      {/* 2-column desktop layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">

        {/* Left — form */}
        <div className="lg:col-span-6 xl:col-span-5">
          <form onSubmit={handleSubmit} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                {t('subscribe.phone')} *
              </label>
              <input
                type="tel" required
                placeholder="e.g. +91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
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
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  Language
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-sky-500 focus:outline-none"
                >
                  <option value="en">English</option>
                  <option value="hi">हिंदी (Hindi)</option>
                  <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                  Channel
                </label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full px-3 py-2.5 text-sm rounded-xl border border-slate-300 font-semibold focus:ring-2 focus:ring-sky-500 focus:outline-none"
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
              type="submit" disabled={submitting}
              className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-extrabold text-sm rounded-xl shadow-md shadow-sky-600/20 transition-all disabled:opacity-50"
            >
              {submitting ? 'Subscribing...' : t('subscribe.submit')}
            </button>

            <p className="text-[11px] text-slate-400 text-center flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              No spam. Emergency warnings only. Free service.
            </p>
          </form>
        </div>

        {/* Right — info panel */}
        <div className="lg:col-span-6 xl:col-span-7 space-y-4">

          {/* SMS preview */}
          <div className="bg-slate-900 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Smartphone className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">SMS Preview — {language === 'pa' ? 'Punjabi' : language === 'hi' ? 'Hindi' : 'English'}</span>
            </div>
            <div className="bg-sky-600/20 border border-sky-500/30 rounded-xl p-3.5">
              <p className="text-sm text-sky-100 leading-relaxed">{smsPreview[language] || smsPreview.en}</p>
              <p className="text-[11px] text-sky-400 mt-2">— RainWatch Early Warning</p>
            </div>
            <p className="text-[11px] text-slate-500 mt-2.5">
              Switch the language selector to preview in Hindi or Punjabi.
            </p>
          </div>

          {/* Benefits grid */}
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: Zap,          color: 'bg-sky-50 text-sky-700',     title: '2-hour lead time',   desc: 'Alerts sent before flooding starts' },
              { icon: Globe2,       color: 'bg-emerald-50 text-emerald-700', title: '3 languages',    desc: 'English, Hindi, Punjabi' },
              { icon: Clock,        color: 'bg-amber-50 text-amber-700',  title: 'Free forever',       desc: 'No charges, ever' },
              { icon: Users,        color: 'bg-violet-50 text-violet-700',title: 'Works on any phone', desc: 'No smartphone or app needed' },
            ].map(({ icon: Icon, color, title, desc }) => (
              <div key={title} className={`${color} rounded-xl p-4 border border-current/10`}>
                <Icon className="w-5 h-5 mb-2 opacity-80" />
                <p className="text-sm font-bold leading-tight">{title}</p>
                <p className="text-xs opacity-70 mt-0.5">{desc}</p>
              </div>
            ))}
          </div>

          {/* Who else uses it */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-3">
              Who subscribes
            </h3>
            <div className="space-y-2.5 text-sm text-slate-700">
              {[
                { who: 'Shopkeepers in low-lying markets', note: 'Move stock before waterlogging starts' },
                { who: 'Grandparents on a basic phone', note: 'Grandson subscribes their number for them' },
                { who: 'Farmers with remote fields', note: 'Save a "Farm" location for field-specific alerts' },
                { who: 'Parents near a school', note: 'Orange alert = pick up child early' },
              ].map(({ who, note }) => (
                <div key={who} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">{who}</span>
                    <span className="text-slate-400"> — {note}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
