import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ArrowRight, Satellite, Radio, Gauge, BrainCircuit,
  Users, Building2, Menu, X,
} from 'lucide-react';
import LanguageSwitch from '../components/LanguageSwitch';
import LocationPickerModal from '../components/LocationPickerModal';
import { useAppLocation } from '../context/LocationContext';

// ── Design tokens ────────────────────────────────────────────────────────────
const C = {
  paper:  '#f6f2ea',
  card:   '#fffdf8',
  ink:    '#1d2433',
  mute:   '#6b7280',
  line:   '#e3dccd',
  blue:   '#1d6fb5',
  green:  '#2f8f5b',
  red:    '#d43a2c',
  amber:  '#e0a21b',
  orange: '#e07a1f',
};
const SERIF = 'Fraunces, Georgia, serif';
const wrap  = { maxWidth: '1180px', margin: '0 auto', padding: '0 24px' };
const sec   = { borderTop: `1px solid ${C.line}`, padding: '92px 0' };

// ── Static data ───────────────────────────────────────────────────────────────
const TICKER = [
  { area: 'Phagwara',   level: 'Red',    msg: 'Flooding likely in ~2 h. Move valuables upstairs.' },
  { area: 'Jalandhar',  level: 'Orange', msg: 'Heavy rain soon. Avoid underpasses.' },
  { area: 'Ludhiana',   level: 'Yellow', msg: 'Watch active. Stay alert.' },
  { area: 'Patiala',    level: 'Green',  msg: 'No immediate risk. Conditions stable.' },
  { area: 'Amritsar',   level: 'Yellow', msg: 'Moderate rain expected in 3 h.' },
  { area: 'Chandigarh', level: 'Green',  msg: 'All clear. No warnings active.' },
  { area: 'Hoshiarpur', level: 'Orange', msg: 'River levels rising. Avoid low-lying roads.' },
];
const LEVEL_COLOR = { Red: C.red, Orange: C.orange, Yellow: C.amber, Green: C.green };

const STEPS = [
  { n: '01', title: 'Collect',  desc: 'Satellite cloud-tops, radar echoes, ground rain-gauges and the forecast model are pulled in together.' },
  { n: '02', title: 'Fuse',     desc: 'Radar is turned into rain-rate and blended with gauges and satellite into one trusted rainfall number.' },
  { n: '03', title: 'Predict',  desc: "A gradient-boosted model trained on historical flood events scores each district's risk for the next 3 hours." },
  { n: '04', title: 'Alert',    desc: 'One colour, one sentence, delivered by SMS in your language — before the water arrives.' },
];

const DATA_SRCS = [
  { Icon: Satellite,   title: 'Satellite',       desc: 'Cloud-top temperature and rain estimates. Colder tops mean stronger storms.' },
  { Icon: Radio,       title: 'Radar',           desc: 'Echo strength in dBZ, converted to rainfall rate with the Marshall–Palmer formula.' },
  { Icon: Gauge,       title: 'Rain gauges',     desc: 'Ground truth: how much rain actually reached the soil in the last hour.' },
  { Icon: BrainCircuit,title: 'Forecast model',  desc: 'Numerical weather prediction for the coming hours, used as the outside opinion.' },
];

const ALERT_LEVELS = [
  { bg: C.green,   name: 'Green',  label: 'All clear', mm: '< 15 mm / h',   desc: 'No significant flooding expected. Normal activities advised.',                             dark: false },
  { bg: '#d9a21a', name: 'Yellow', label: 'Watch',     mm: '15–35 mm / h',  desc: 'Moderate rainfall. Monitor conditions. Avoid low-lying areas.',                           dark: true  },
  { bg: C.orange,  name: 'Orange', label: 'Warning',   mm: '35–65 mm / h',  desc: 'Heavy rain. Flooding possible in some areas. Restrict movement.',                         dark: false },
  { bg: C.red,     name: 'Red',    label: 'Severe',    mm: '> 65 mm / h',   desc: 'Extreme flooding imminent. Move to safe ground immediately.',                             dark: false },
];

// ── Reusable sub-components ──────────────────────────────────────────────────
function DropSVG() {
  return (
    <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true">
      <path d="M16 3C16 3 6 14.5 6 20a10 10 0 0 0 20 0C26 14.5 16 3 16 3Z" fill="#1d6fb5" />
      <path d="M17.5 11l-5 8h4l-1.5 6 6-9h-4.2Z" fill="#fffdf8" />
    </svg>
  );
}

function Btn({ children, onClick, ghost, extraStyle }) {
  return (
    <button
      onClick={onClick}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1.5px)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = ''; }}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: '8px',
        padding: '12px 22px', borderRadius: '999px', fontFamily: 'inherit',
        fontWeight: 600, fontSize: '14.5px', cursor: 'pointer',
        background: ghost ? 'transparent' : C.ink,
        color:      ghost ? C.ink          : '#fff',
        border:     ghost ? '1.5px solid #c9c0ac' : 'none',
        transition: 'transform .15s',
        ...extraStyle,
      }}
    >
      {children}
    </button>
  );
}

function SectionHead({ sub, h2, body }) {
  return (
    <div style={{ maxWidth: '620px', marginBottom: '46px' }}>
      <small style={{ fontWeight: 600, letterSpacing: '.07em', textTransform: 'uppercase', color: C.blue, fontSize: '12.5px' }}>{sub}</small>
      <h2 style={{ fontFamily: SERIF, fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.08, margin: '10px 0 12px', fontSize: 'clamp(28px,4vw,42px)' }}>{h2}</h2>
      {body && <p style={{ color: '#4a5262', margin: 0, lineHeight: 1.6 }}>{body}</p>}
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function Landing() {
  const navigate = useNavigate();
  const { saveLocation } = useAppLocation();
  const [modalOpen,   setModalOpen]   = useState(false);
  const [pendingRoute,setPendingRoute] = useState('/home');
  const [mobileOpen,  setMobileOpen]  = useState(false);

  const go = (to) => { setPendingRoute(to); setModalOpen(true); setMobileOpen(false); };
  const handleLocationSelect = (loc) => { saveLocation(loc); setModalOpen(false); navigate(pendingRoute); };

  const NAV_LINKS = [
    ['#how',    'How it works'],
    ['#data',   'Data sources'],
    ['#alerts', 'Alert levels'],
    ['#who',    'For you'],
    ['#honest', 'Status'],
  ];

  return (
    <>
      {/* ── Keyframes & utility classes ── */}
      <style>{`
        @keyframes rw-marquee { to { transform: translateX(-50%); } }
        .rw-tick { display: inline-block; animation: rw-marquee 42s linear infinite; white-space: nowrap; padding: 13px 0; font-size: 14px; }
        .rw-src  { transition: transform .2s, box-shadow .2s; }
        .rw-src:hover { transform: translateY(-3px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
        .rw-nav-a { color: #6b7280; text-decoration: none; font-size: 14.5px; font-weight: 500; transition: color .2s; }
        .rw-nav-a:hover { color: #1d2433; }
        .rw-mob-link { display: block; padding: 10px 0; color: #1d2433; text-decoration: none; font-weight: 500; border-bottom: 1px solid #e3dccd; }
      `}</style>

      <div style={{ background: C.paper, color: C.ink, fontFamily: "'Instrument Sans', system-ui, sans-serif", fontSize: '16px', lineHeight: 1.55, minHeight: '100vh' }}>

        {/* ════════════════════════════════════════
            NAVBAR
        ════════════════════════════════════════ */}
        <nav style={{ position: 'sticky', top: 0, zIndex: 50, background: 'rgba(246,242,234,.92)', backdropFilter: 'blur(8px)', borderBottom: `1px solid ${C.line}` }}>
          <div style={{ ...wrap, height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>

            {/* Logo */}
            <a href="#top" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none', color: C.ink, flexShrink: 0 }}>
              <DropSVG />
              <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: '21px' }}>RainWatch</span>
            </a>

            {/* Desktop nav links */}
            <ul className="hidden lg:flex" style={{ gap: '28px', listStyle: 'none', margin: 0, padding: 0 }}>
              {NAV_LINKS.map(([href, label]) => (
                <li key={href}><a href={href} className="rw-nav-a">{label}</a></li>
              ))}
            </ul>

            {/* Right side */}
            <div className="flex items-center gap-2.5" style={{ flexShrink: 0 }}>
              {/* Language switcher — hidden on small screens */}
              <div className="hidden md:block">
                <LanguageSwitch />
              </div>

              {/* Dashboard CTA */}
              <button
                onClick={() => navigate('/admin')}
                onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
                onMouseLeave={e => { e.currentTarget.style.transform = ''; }}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', padding: '10px 18px', borderRadius: '999px', background: C.ink, color: '#fff', fontWeight: 600, fontSize: '14px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', transition: 'transform .15s' }}
              >
                <LayoutDashboard size={15} color="#f1c06b" />
                Dashboard
              </button>

              {/* Mobile hamburger */}
              <button
                className="lg:hidden"
                onClick={() => setMobileOpen(!mobileOpen)}
                style={{ display: 'flex', padding: '7px', background: 'none', border: 'none', cursor: 'pointer', color: C.ink }}
              >
                {mobileOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>

          {/* Mobile dropdown */}
          {mobileOpen && (
            <div style={{ background: C.card, borderTop: `1px solid ${C.line}`, padding: '8px 24px 16px' }}>
              {NAV_LINKS.map(([href, label]) => (
                <a key={href} href={href} className="rw-mob-link" onClick={() => setMobileOpen(false)}>{label}</a>
              ))}
              <div style={{ marginTop: '14px' }}>
                <LanguageSwitch />
              </div>
            </div>
          )}
        </nav>

        {/* ════════════════════════════════════════
            HERO
        ════════════════════════════════════════ */}
        <section id="top" style={{ padding: '72px 0 48px' }}>
          <div style={{ ...wrap }}>
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.25fr] gap-11 items-center">

              {/* Left — copy */}
              <div>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '12.5px', fontWeight: 600, letterSpacing: '.07em', textTransform: 'uppercase', color: C.blue, marginBottom: '14px' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: C.red, flexShrink: 0 }} />
                  Heavy-rain early warning · Punjab pilot
                </span>

                <h1 style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 'clamp(38px,5vw,62px)', margin: '0 0 18px', lineHeight: 1.08 }}>
                  Know before the{' '}
                  <em style={{ fontStyle: 'italic', color: C.blue }}>water</em> does.
                </h1>

                <p style={{ fontSize: '18px', color: '#4a5262', maxWidth: '460px', margin: '0 0 26px', lineHeight: 1.6 }}>
                  RainWatch blends satellite, radar, rain-gauge and forecast-model data to tell you — in plain words — when heavy rain is coming and which streets may flood.
                </p>

                <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
                  <Btn onClick={() => go('/home')}>Check my area <ArrowRight size={16} /></Btn>
                  <Btn ghost onClick={() => go('/subscribe')}>Get free SMS alerts</Btn>
                </div>

                <div style={{ display: 'flex', gap: '28px' }}>
                  {[['3 h', 'ahead forecast'], ['4', 'data sources fused'], ['1 tap', 'to understand']].map(([b, s]) => (
                    <div key={s}>
                      <b style={{ fontFamily: SERIF, fontSize: '22px', display: 'block', color: C.ink }}>{b}</b>
                      <span style={{ fontSize: '13px', color: C.mute }}>{s}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right — stylised map card */}
              <div style={{ background: '#1a2335', borderRadius: '16px', overflow: 'hidden', border: `1px solid ${C.line}`, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
                <div style={{ position: 'relative', height: '340px', background: 'linear-gradient(135deg,#1e2d4a 0%,#162236 50%,#0d1a2e 100%)' }}>
                  {/* Map grid + rivers */}
                  <svg viewBox="0 0 400 340" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.4 }}>
                    {[0,1,2,3,4,5].map(i => <line key={`h${i}`} x1="0" y1={i*68} x2="400" y2={i*68} stroke="#2a4a6e" strokeWidth="0.5" />)}
                    {[0,1,2,3,4,5,6,7].map(i => <line key={`v${i}`} x1={i*57} y1="0" x2={i*57} y2="340" stroke="#2a4a6e" strokeWidth="0.5" />)}
                    <path d="M20 160 Q80 140 140 170 Q200 200 260 160 Q320 120 380 150" stroke="#1d6fb5" strokeWidth="2.5" fill="none" opacity="0.7" />
                    <path d="M60 220 Q120 200 160 230 Q200 250 240 220" stroke="#1d6fb5" strokeWidth="1.5" fill="none" opacity="0.4" />
                    <ellipse cx="200" cy="175" rx="70" ry="30" fill="#1d6fb5" opacity="0.12" />
                  </svg>

                  {/* Alert markers */}
                  {[
                    { top: '44px',  left:  '72px',  bg: C.red,     tc: '#fff',      label: '⚠ Red · Phagwara'   },
                    { top: '100px', right: '56px',  bg: C.orange,  tc: '#fff',      label: '● Orange · Jalandhar' },
                    { bottom:'72px',left:  '86px',  bg: '#d9a21a', tc: C.ink,       label: '● Yellow · Ludhiana'  },
                  ].map(({ bg, tc, label, ...pos }, i) => (
                    <div key={i} style={{ position: 'absolute', ...pos, backgroundColor: bg, color: tc, borderRadius: '8px', padding: '5px 10px', fontSize: '12px', fontWeight: 700, boxShadow: `0 4px 12px ${bg}66` }}>
                      {label}
                    </div>
                  ))}

                  {/* Clock */}
                  <div style={{ position: 'absolute', bottom: '16px', right: '16px', background: 'rgba(0,0,0,0.5)', color: '#93c5fd', borderRadius: '8px', padding: '4px 10px', fontSize: '13px', fontWeight: 700, fontFamily: 'monospace' }}>
                    +2:30 h
                  </div>

                  {/* Legend */}
                  <div style={{ position: 'absolute', top: '16px', right: '16px', background: 'rgba(10,20,40,0.78)', backdropFilter: 'blur(4px)', borderRadius: '10px', padding: '10px 14px', fontSize: '12px', color: '#d1d5db' }}>
                    <b style={{ display: 'block', marginBottom: '6px', color: '#fff' }}>Live replay · Sutlej basin</b>
                    {[[C.red, 'Storm cell & track'], [C.blue, 'Rivers · flood spread']].map(([color, lbl]) => (
                      <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '3px' }}>
                        <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: color, flexShrink: 0 }} />
                        {lbl}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            TICKER
        ════════════════════════════════════════ */}
        <div style={{ borderTop: `1px solid ${C.line}`, borderBottom: `1px solid ${C.line}`, background: C.card, overflow: 'hidden', whiteSpace: 'nowrap' }}>
          <div className="rw-tick">
            {[...TICKER, ...TICKER].map((item, i) => (
              <span key={i} style={{ margin: '0 32px', color: '#4a5262' }}>
                <span style={{ display: 'inline-block', width: '10px', height: '10px', borderRadius: '50%', background: LEVEL_COLOR[item.level], marginRight: '8px', verticalAlign: 'middle' }} />
                <b style={{ color: C.ink }}>{item.area}</b>
                {' — '}
                {item.level} · {item.msg}
              </span>
            ))}
          </div>
        </div>

        {/* ════════════════════════════════════════
            HOW IT WORKS
        ════════════════════════════════════════ */}
        <section id="how" style={{ ...sec }}>
          <div style={{ ...wrap }}>
            <SectionHead
              sub="How it works"
              h2="From a satellite pixel to a message on your phone"
              body="Four steps, running again every few minutes. Nothing for you to set up."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5" style={{ position: 'relative' }}>
              {/* connector line — desktop only */}
              <div className="hidden lg:block" style={{ position: 'absolute', top: '24px', left: '12.5%', right: '12.5%', height: '1px', background: `linear-gradient(90deg, ${C.blue}, ${C.blue}44)`, zIndex: 0 }} />
              {STEPS.map((s) => (
                <div key={s.n} style={{ position: 'relative', zIndex: 1 }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: C.card, border: `2px solid ${C.blue}`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px', boxShadow: `0 2px 8px ${C.blue}22` }}>
                    <span style={{ fontFamily: SERIF, fontWeight: 700, fontSize: '16px', color: C.blue }}>{s.n}</span>
                  </div>
                  <h3 style={{ fontFamily: SERIF, fontSize: '20px', marginBottom: '8px', color: C.ink, fontWeight: 700 }}>{s.title}</h3>
                  <p style={{ color: '#4a5262', fontSize: '14.5px', margin: 0, lineHeight: 1.6 }}>{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            DATA SOURCES
        ════════════════════════════════════════ */}
        <section id="data" style={{ ...sec, background: C.card }}>
          <div style={{ ...wrap }}>
            <SectionHead
              sub="Data sources"
              h2="Four pairs of eyes on the same sky"
              body="One source can be wrong. Four rarely are wrong in the same way."
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {DATA_SRCS.map(({ Icon, title, desc }) => (
                <div key={title} className="rw-src" style={{ background: C.paper, borderRadius: '14px', padding: '24px', border: `1px solid ${C.line}` }}>
                  <div style={{ width: '52px', height: '52px', background: `${C.blue}18`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
                    <Icon size={26} color={C.blue} />
                  </div>
                  <h3 style={{ fontFamily: SERIF, fontSize: '18px', marginBottom: '8px', color: C.ink, fontWeight: 700 }}>{title}</h3>
                  <p style={{ color: '#4a5262', fontSize: '14.5px', margin: 0, lineHeight: 1.6 }}>{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            ALERT LEVELS
        ════════════════════════════════════════ */}
        <section id="alerts" style={{ ...sec }}>
          <div style={{ ...wrap }}>
            <SectionHead
              sub="Alert levels"
              h2="One colour. One sentence. No jargon."
              body="Every alert resolves to one of four colours. If you can read a traffic light, you understand RainWatch."
            />
            <div className="grid grid-cols-2 md:grid-cols-4" style={{ borderRadius: '18px', overflow: 'hidden', border: `1px solid ${C.line}` }}>
              {ALERT_LEVELS.map((al) => (
                <div key={al.name} style={{ background: al.bg, padding: '26px 22px 24px', color: al.dark ? '#2b2208' : '#fff', minHeight: '220px', position: 'relative' }}>
                  <h3 style={{ fontFamily: SERIF, fontSize: '26px', margin: 0, fontWeight: 700 }}>{al.name}</h3>
                  <div style={{ fontWeight: 600, fontSize: '14px', margin: '6px 0 14px', opacity: 0.9 }}>{al.mm}</div>
                  <p style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.5 }}>{al.desc}</p>
                  <div style={{ position: 'absolute', bottom: '14px', right: '14px', fontSize: '11px', fontWeight: 700, opacity: 0.6, textTransform: 'uppercase', letterSpacing: '.06em' }}>{al.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            FOR YOU
        ════════════════════════════════════════ */}
        <section id="who" style={{ ...sec, background: C.card }}>
          <div style={{ ...wrap }}>
            <SectionHead
              sub="Built for two kinds of people"
              h2="One for the street, one for the control room"
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Citizens */}
              <div style={{ background: C.paper, borderRadius: '16px', padding: '32px', border: `1px solid ${C.line}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ width: '44px', height: '44px', background: `${C.blue}18`, borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Users size={22} color={C.blue} />
                  </div>
                  <h3 style={{ fontFamily: SERIF, fontSize: '22px', color: C.ink, fontWeight: 700, margin: 0 }}>Citizens</h3>
                </div>
                <ul style={{ color: '#4a5262', fontSize: '14.5px', lineHeight: 1.7, paddingLeft: '18px', margin: '0 0 24px' }}>
                  <li>Search your area and see flood risk on a live map</li>
                  <li>Free SMS alerts in English, Hindi and Punjabi</li>
                  <li>Works on any phone — no app, no internet needed</li>
                  <li>Report waterlogging with a photo from your street</li>
                </ul>
                <Btn onClick={() => go('/home')} extraStyle={{ padding: '10px 20px', fontSize: '14px' }}>
                  Check my area <ArrowRight size={15} />
                </Btn>
              </div>

              {/* Authorities */}
              <div style={{ background: C.ink, borderRadius: '16px', padding: '32px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ width: '44px', height: '44px', background: 'rgba(255,255,255,0.08)', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Building2 size={22} color="#f1c06b" />
                  </div>
                  <h3 style={{ fontFamily: SERIF, fontSize: '22px', color: '#fff', fontWeight: 700, margin: 0 }}>Authorities</h3>
                </div>
                <ul style={{ color: '#94a3b8', fontSize: '14.5px', lineHeight: 1.7, paddingLeft: '18px', margin: '0 0 24px' }}>
                  <li>One dashboard with risk ranked by region and confidence</li>
                  <li>Verify or reject citizen flood reports</li>
                  <li>Send, edit or cancel alerts with a manual override</li>
                  <li>Charts of rainfall, alerts and delivery status</li>
                </ul>
                <button
                  onClick={() => navigate('/admin')}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = ''; }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '10px 20px', borderRadius: '999px', background: '#f1c06b', color: C.ink, fontWeight: 600, fontSize: '14px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', transition: 'transform .15s' }}
                >
                  <LayoutDashboard size={15} />
                  Open command centre
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            PROJECT STATUS
        ════════════════════════════════════════ */}
        <section id="honest" style={{ ...sec }}>
          <div style={{ ...wrap }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-start">
              <div>
                <small style={{ fontWeight: 600, letterSpacing: '.07em', textTransform: 'uppercase', color: C.blue, fontSize: '12.5px' }}>Project status</small>
                <h2 style={{ fontFamily: SERIF, fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.08, margin: '10px 0 16px', fontSize: 'clamp(26px,4vw,38px)' }}>Honest about what is real today</h2>
                <p style={{ color: '#4a5262', margin: 0, fontSize: '16px', lineHeight: 1.65 }}>
                  RainWatch is a student project for INT253. The fusion, prediction, flood and alert pipeline runs end to end. Next, real live feeds replace the demo inputs.
                </p>
              </div>
              <div style={{ border: '1.5px dashed #c9b88f', borderRadius: '16px', padding: '24px', background: '#fbf6e8' }}>
                <b style={{ fontFamily: SERIF, fontSize: '19px', display: 'block', marginBottom: '14px', color: C.ink }}>What's real right now</b>
                <ul style={{ color: '#4a5262', fontSize: '14.5px', lineHeight: 1.7, paddingLeft: '18px', margin: 0 }}>
                  <li>Multi-source fusion model running on demo data</li>
                  <li>Alert colour and sentence generation working</li>
                  <li>SMS delivery pipeline functional</li>
                  <li>Citizen report + authority verification flow complete</li>
                  <li>Live satellite / radar feed integration: in progress</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════
            FOOTER CTA
        ════════════════════════════════════════ */}
        <section style={{ padding: '72px 0', borderTop: `1px solid ${C.line}`, textAlign: 'center', background: C.card }}>
          <div style={{ ...wrap }}>
            <h2 style={{ fontFamily: SERIF, fontWeight: 700, letterSpacing: '-0.01em', lineHeight: 1.08, fontSize: 'clamp(26px,4vw,38px)', marginBottom: '12px' }}>Ready to check your area?</h2>
            <p style={{ color: C.mute, margin: '0 0 28px', fontSize: '15px' }}>Free · No sign-up · Works on any phone</p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '14px' }}>
              <Btn onClick={() => go('/home')}>Check my flood risk <ArrowRight size={16} /></Btn>
              <Btn ghost onClick={() => go('/subscribe')}>Get free SMS alerts</Btn>
              <Btn ghost onClick={() => navigate('/admin')} extraStyle={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                <LayoutDashboard size={15} />
                Authority dashboard
              </Btn>
            </div>
            <p style={{ color: '#c9c0ac', fontSize: '12.5px', margin: 0 }}>Works in English · हिंदी · ਪੰਜਾਬੀ</p>
          </div>
        </section>

        {/* ════════════════════════════════════════
            FOOTER
        ════════════════════════════════════════ */}
        <footer style={{ borderTop: `1px solid ${C.line}`, padding: '24px', textAlign: 'center', fontSize: '13px', color: C.mute }}>
          RainWatch · Harleen Kumari · INT253
          <span style={{ margin: '0 14px', opacity: 0.4 }}>·</span>
          Prototype. Not an official warning service.
        </footer>
      </div>

      {/* Location picker modal */}
      {modalOpen && (
        <LocationPickerModal
          onLocationSelect={handleLocationSelect}
          onClose={() => setModalOpen(false)}
        />
      )}
    </>
  );
}
