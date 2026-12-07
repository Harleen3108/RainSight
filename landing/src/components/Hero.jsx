import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Zap, MapPin, Globe, Smartphone,
  ShieldAlert, AlertOctagon, Info, Droplets, Bell,
} from 'lucide-react';
import { DEMO_URL } from '../data/content';

/* ─── Realistic iPhone-style phone mockup ─── */
function PhoneMockup() {
  return (
    <div className="relative mx-auto select-none" style={{ width: '272px' }}>

      {/* Ambient glow layers */}
      <div style={{
        position: 'absolute', inset: '-40px',
        background: 'radial-gradient(ellipse, rgba(59,130,246,0.18) 0%, transparent 70%)',
        borderRadius: '50%', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', bottom: '-20px', right: '-20px',
        width: '160px', height: '160px',
        background: 'rgba(14,165,233,0.12)',
        borderRadius: '50%', filter: 'blur(28px)', pointerEvents: 'none',
      }} />

      {/* ── Phone outer body ── */}
      <div
        style={{
          position: 'relative', zIndex: 10,
          background: 'linear-gradient(160deg, #2e2e2e 0%, #181818 55%, #111 100%)',
          borderRadius: '50px',
          padding: '13px',
          boxShadow: `
            0 0 0 1.5px rgba(255,255,255,0.10),
            0 70px 140px -30px rgba(0,0,0,0.65),
            0 30px 60px -20px rgba(0,0,0,0.35),
            inset 0 2px 0 rgba(255,255,255,0.14),
            inset 0 -1px 0 rgba(0,0,0,0.6)
          `,
        }}
      >
        {/* Silent toggle – left */}
        <div style={{
          position: 'absolute', left: '-4px', top: '88px',
          width: '4px', height: '22px',
          background: 'linear-gradient(90deg,#0d0d0d,#2a2a2a)',
          borderRadius: '3px 0 0 3px',
          boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.06)',
        }} />
        {/* Volume up – left */}
        <div style={{
          position: 'absolute', left: '-4px', top: '124px',
          width: '4px', height: '38px',
          background: 'linear-gradient(90deg,#0d0d0d,#2a2a2a)',
          borderRadius: '3px 0 0 3px',
          boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.06)',
        }} />
        {/* Volume down – left */}
        <div style={{
          position: 'absolute', left: '-4px', top: '174px',
          width: '4px', height: '38px',
          background: 'linear-gradient(90deg,#0d0d0d,#2a2a2a)',
          borderRadius: '3px 0 0 3px',
          boxShadow: 'inset -1px 0 0 rgba(255,255,255,0.06)',
        }} />
        {/* Power button – right */}
        <div style={{
          position: 'absolute', right: '-4px', top: '132px',
          width: '4px', height: '58px',
          background: 'linear-gradient(270deg,#0d0d0d,#2a2a2a)',
          borderRadius: '0 3px 3px 0',
          boxShadow: 'inset 1px 0 0 rgba(255,255,255,0.06)',
        }} />

        {/* ── Screen bezel ── */}
        <div
          style={{
            background: '#000',
            borderRadius: '38px',
            overflow: 'hidden',
            height: '550px',
            position: 'relative',
            boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.04)',
          }}
        >
          {/* ── Display content ── */}
          <div
            style={{
              background: '#f0f4ff',
              height: '100%',
              borderRadius: '38px',
              overflow: 'hidden',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            {/* Glass glare overlay */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '55%',
              background: 'linear-gradient(170deg, rgba(255,255,255,0.09) 0%, transparent 100%)',
              borderRadius: '38px 38px 0 0',
              pointerEvents: 'none', zIndex: 20,
            }} />

            {/* Dynamic island pill */}
            <div style={{
              position: 'absolute', top: '13px', left: '50%',
              transform: 'translateX(-50%)',
              width: '96px', height: '28px',
              background: '#000', borderRadius: '22px',
              zIndex: 15,
            }} />

            {/* ── Status bar ── */}
            <div style={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              padding: '15px 22px 0', height: '48px',
              position: 'relative', zIndex: 10,
            }}>
              <span style={{ fontSize: '13px', fontWeight: '700', color: '#0f172a', letterSpacing: '-0.4px' }}>
                9:41
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                {/* Cellular signal */}
                <svg width="16" height="11" viewBox="0 0 16 11" fill="none" style={{ flexShrink: 0 }}>
                  {[0,1,2,3].map((i) => (
                    <rect
                      key={i} rx="0.6"
                      x={i * 4} y={11 - (i + 1) * 2.75}
                      width="3" height={(i + 1) * 2.75}
                      fill={i < 3 ? '#0f172a' : '#cbd5e1'}
                    />
                  ))}
                </svg>
                {/* WiFi */}
                <svg width="14" height="11" viewBox="0 0 14 11" fill="none">
                  <circle cx="7" cy="9.5" r="1.3" fill="#0f172a"/>
                  <path d="M3.5 6.5a5 5 0 0 1 7 0" stroke="#0f172a" strokeWidth="1.4" strokeLinecap="round" fill="none"/>
                  <path d="M1 4a8.5 8.5 0 0 1 12 0" stroke="#0f172a" strokeWidth="1.4" strokeLinecap="round" fill="none"/>
                </svg>
                {/* Battery */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '1px' }}>
                  <div style={{
                    width: '23px', height: '11px',
                    border: '1.5px solid #0f172a', borderRadius: '3px',
                    padding: '1.5px', display: 'flex', alignItems: 'center',
                  }}>
                    <div style={{ width: '72%', height: '100%', background: '#16a34a', borderRadius: '1.5px' }} />
                  </div>
                  <div style={{ width: '2px', height: '5px', background: '#0f172a', borderRadius: '0 1.5px 1.5px 0' }} />
                </div>
              </div>
            </div>

            {/* ── App header ── */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '6px 16px 8px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '32px', height: '32px',
                  background: 'linear-gradient(135deg, #1e40af, #2563eb)',
                  borderRadius: '10px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 2px 8px rgba(37,99,235,0.35)',
                }}>
                  <ShieldAlert style={{ width: '15px', height: '15px', color: '#fff' }} />
                </div>
                <div>
                  <div style={{ fontSize: '14px', fontWeight: '800', color: '#0f172a', letterSpacing: '-0.4px', lineHeight: 1.1 }}>
                    RainWatch
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '3px', marginTop: '1px' }}>
                    <MapPin style={{ width: '8px', height: '8px', color: '#64748b' }} />
                    <span style={{ fontSize: '9px', color: '#64748b', fontWeight: '500' }}>Ludhiana, Punjab</span>
                  </div>
                </div>
              </div>
              {/* Notification bell */}
              <div style={{
                width: '30px', height: '30px',
                background: '#fff',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 1px 4px rgba(0,0,0,0.1)',
                position: 'relative',
              }}>
                <Bell style={{ width: '13px', height: '13px', color: '#475569' }} />
                <div style={{
                  position: 'absolute', top: '5px', right: '5px',
                  width: '7px', height: '7px',
                  background: '#ef4444', borderRadius: '50%',
                  border: '1.5px solid white',
                }} />
              </div>
            </div>

            {/* ── Scroll content area ── */}
            <div style={{
              flex: 1, padding: '0 10px 10px',
              display: 'flex', flexDirection: 'column', gap: '7px',
              overflow: 'hidden',
            }}>

              {/* Alert card */}
              <div style={{
                background: 'linear-gradient(140deg, #c2410c, #ea580c 50%, #f97316)',
                borderRadius: '20px',
                padding: '13px',
                boxShadow: '0 6px 20px rgba(234,88,12,0.4)',
                position: 'relative', overflow: 'hidden',
                flexShrink: 0,
              }}>
                {/* bg circles */}
                <div style={{
                  position: 'absolute', top: '-24px', right: '-24px',
                  width: '90px', height: '90px',
                  background: 'rgba(255,255,255,0.1)', borderRadius: '50%',
                }} />
                <div style={{
                  position: 'absolute', bottom: '-16px', left: '-16px',
                  width: '60px', height: '60px',
                  background: 'rgba(255,255,255,0.07)', borderRadius: '50%',
                }} />

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px', marginBottom: '8px' }}>
                  <div style={{
                    width: '34px', height: '34px',
                    background: 'rgba(255,255,255,0.22)',
                    borderRadius: '12px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    flexShrink: 0,
                  }}>
                    <AlertOctagon style={{ width: '17px', height: '17px', color: '#fff' }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: '9px', color: 'rgba(255,255,255,0.7)',
                      fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.6px',
                    }}>Heavy Rain Warning</div>
                    <div style={{
                      fontSize: '15px', fontWeight: '800', color: '#fff',
                      letterSpacing: '-0.5px', lineHeight: 1.1, marginTop: '1px',
                    }}>Level 2 · Warning</div>
                  </div>
                  <div style={{
                    background: 'rgba(0,0,0,0.3)', color: '#fff',
                    fontSize: '11px', fontWeight: '800',
                    padding: '3px 8px', borderRadius: '20px', flexShrink: 0,
                    letterSpacing: '0.3px',
                  }}>L2</div>
                </div>

                <p style={{
                  fontSize: '11px', color: 'rgba(255,255,255,0.88)',
                  fontWeight: '500', lineHeight: 1.45, margin: 0,
                }}>
                  Heavy rain in 2 hrs. Street flooding possible — move vehicle to high ground now.
                </p>

                <div style={{
                  marginTop: '8px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                }}>
                  <span style={{ fontSize: '8.5px', color: 'rgba(255,255,255,0.55)', fontWeight: '500' }}>
                    Issued 10 min ago
                  </span>
                  <div style={{
                    background: 'rgba(255,255,255,0.18)',
                    borderRadius: '20px', padding: '2px 8px',
                    fontSize: '8.5px', color: '#fff', fontWeight: '600',
                  }}>
                    Next: 50 min
                  </div>
                </div>
              </div>

              {/* Metric strip */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', flexShrink: 0 }}>
                {[
                  { label: '3h Rain',     value: '48 mm', icon: '🌧️', accent: '#2563eb' },
                  { label: 'Flood Depth', value: '14 cm', icon: '💧', accent: '#0891b2' },
                  { label: 'Risk Area',   value: '31%',   icon: '📍', accent: '#dc2626' },
                ].map((m) => (
                  <div key={m.label} style={{
                    background: '#fff',
                    borderRadius: '14px',
                    padding: '8px 5px 7px',
                    textAlign: 'center',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                  }}>
                    <div style={{ fontSize: '14px', marginBottom: '2px' }}>{m.icon}</div>
                    <div style={{
                      fontSize: '13px', fontWeight: '800', color: m.accent,
                      letterSpacing: '-0.4px', lineHeight: 1,
                    }}>{m.value}</div>
                    <div style={{
                      fontSize: '7.5px', color: '#94a3b8',
                      fontWeight: '500', marginTop: '2px', lineHeight: 1.2,
                    }}>{m.label}</div>
                  </div>
                ))}
              </div>

              {/* Why alert card */}
              <div style={{
                background: '#fff',
                borderRadius: '14px',
                padding: '8px 10px',
                display: 'flex', alignItems: 'center', gap: '8px',
                boxShadow: '0 1px 4px rgba(0,0,0,0.07)',
                flexShrink: 0,
              }}>
                <div style={{
                  width: '30px', height: '30px',
                  background: '#eff6ff',
                  borderRadius: '9px',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                }}>
                  <Info style={{ width: '14px', height: '14px', color: '#2563eb' }} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: '10px', fontWeight: '700', color: '#0f172a' }}>Why this alert?</div>
                  <div style={{ fontSize: '8.5px', color: '#94a3b8', marginTop: '1px' }}>3 of 4 sources agree</div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontSize: '13px', fontWeight: '800', color: '#2563eb' }}>87%</div>
                  <div style={{
                    width: '38px', height: '3.5px',
                    background: '#e2e8f0', borderRadius: '2px',
                    overflow: 'hidden', marginTop: '2px',
                  }}>
                    <div style={{ width: '87%', height: '100%', background: '#2563eb', borderRadius: '2px' }} />
                  </div>
                </div>
              </div>

              {/* Emergency strip */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '5px', flexShrink: 0 }}>
                {[
                  { n: '112',  label: 'Emergency', bg: '#fff1f2', color: '#be123c', border: '#fecdd3' },
                  { n: '1077', label: 'Disaster',  bg: '#fffbeb', color: '#b45309', border: '#fde68a' },
                  { n: '108',  label: 'Ambulance', bg: '#f0fdf4', color: '#15803d', border: '#bbf7d0' },
                ].map((e) => (
                  <div key={e.n} style={{
                    background: e.bg, border: `1px solid ${e.border}`,
                    borderRadius: '11px', padding: '7px 4px', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: '13px', fontWeight: '800', color: e.color, letterSpacing: '-0.3px' }}>
                      {e.n}
                    </div>
                    <div style={{ fontSize: '7.5px', fontWeight: '500', color: e.color, opacity: 0.75 }}>
                      {e.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Home indicator ── */}
            <div style={{ display: 'flex', justifyContent: 'center', paddingBottom: '10px', flexShrink: 0 }}>
              <div style={{
                width: '96px', height: '4px',
                background: 'rgba(0,0,0,0.2)',
                borderRadius: '2px',
              }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── Floating badge: AI Active ── */}
      <div style={{
        position: 'absolute', top: '72px', right: '-22px',
        background: '#fff', borderRadius: '14px',
        padding: '7px 11px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.13)',
        display: 'flex', alignItems: 'center', gap: '6px',
        zIndex: 20,
      }}>
        <div style={{ width: '8px', height: '8px', background: '#22c55e', borderRadius: '50%', flexShrink: 0 }} />
        <span style={{ fontSize: '10px', fontWeight: '700', color: '#0f172a', whiteSpace: 'nowrap' }}>AI Active</span>
      </div>

      {/* ── Floating badge: Accuracy ── */}
      <div style={{
        position: 'absolute', bottom: '110px', left: '-24px',
        background: '#fff', borderRadius: '14px',
        padding: '8px 11px',
        boxShadow: '0 4px 20px rgba(0,0,0,0.13)',
        zIndex: 20, textAlign: 'center',
      }}>
        <div style={{ fontSize: '15px', fontWeight: '800', color: '#2563eb', lineHeight: 1, letterSpacing: '-0.5px' }}>87%</div>
        <div style={{ fontSize: '8px', color: '#94a3b8', marginTop: '2px', fontWeight: '500' }}>Accuracy</div>
      </div>

      {/* Decorative rain drops */}
      {[
        { style: { top: '-16px', right: '18px' }, sz: 20, op: 0.4 },
        { style: { top: '28px',  right: '-14px' }, sz: 14, op: 0.28 },
        { style: { top: '-6px',  left: '10px' },  sz: 12, op: 0.22 },
      ].map((d, i) => (
        <div key={i} style={{
          position: 'absolute', width: d.sz, height: d.sz, opacity: d.op, ...d.style,
        }}>
          <Droplets style={{ width: '100%', height: '100%', color: '#3b82f6' }} />
        </div>
      ))}
    </div>
  );
}

/* ─── Hero section ─── */
export default function Hero() {
  const { t } = useTranslation();

  return (
    <section
      id="hero"
      className="relative overflow-hidden pt-24 pb-16 sm:pt-32 sm:pb-24"
      aria-label="Hero section"
    >
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-sky-50 pointer-events-none" />
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[320px] bg-blue-200/25 rounded-full blur-3xl pointer-events-none" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-8 items-center">

          {/* Left: copy */}
          <div className="text-center lg:text-left space-y-6 lg:max-w-xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-blue-100 text-blue-800 text-xs font-semibold px-3.5 py-1.5 rounded-full border border-blue-200">
              <Zap className="w-3.5 h-3.5 shrink-0" />
              {t('hero.badge')}
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[52px] font-display font-bold text-slate-900 leading-[1.12]">
              {t('hero.headline')}
            </h1>

            {/* Subtext */}
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              {t('hero.subtext')}
            </p>

            {/* CTA buttons */}
            <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
              <a
                href={DEMO_URL}
                className="px-6 py-3 bg-blue-800 hover:bg-blue-700 text-white font-semibold rounded-xl shadow-md shadow-blue-800/20 transition-all hover:scale-105 active:scale-100 text-sm"
              >
                {t('hero.cta1')}
              </a>
              <a
                href="#how-it-works"
                className="px-6 py-3 bg-white text-slate-700 font-semibold rounded-xl border border-slate-300 hover:bg-slate-50 transition-all text-sm shadow-sm"
              >
                {t('hero.cta2')}
              </a>
            </div>

            {/* Trust signals */}
            <div className="flex flex-wrap gap-4 justify-center lg:justify-start text-xs text-slate-500 pt-1">
              {[
                { icon: MapPin,     key: 'hero.trust1' },
                { icon: Globe,      key: 'hero.trust2' },
                { icon: Smartphone, key: 'hero.trust3' },
              ].map(({ icon: Icon, key }) => (
                <div key={key} className="flex items-center gap-1.5 font-medium">
                  <Icon className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  {t(key)}
                </div>
              ))}
            </div>

            {/* Disclaimer */}
            <p className="text-[11px] text-slate-400 italic">
              {t('hero.disclaimer')}
            </p>
          </div>

          {/* Right: phone mockup */}
          <div className="flex justify-center lg:justify-end">
            <div className="animate-float">
              <PhoneMockup />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
