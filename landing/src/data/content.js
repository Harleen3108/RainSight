// All structured data for the landing page.
// Copy lives in i18n/en.json; this file holds arrays and config.

export const DEMO_URL = '/app';
export const GITHUB_URL = '#'; // [PLACEHOLDER: add repo URL]

// ── Features grid ──────────────────────────────────────────────
export const features = [
  {
    icon: 'Map',
    title: 'Street-Level Flood Maps',
    body:  'See exactly which streets and wards are at risk — not just your whole district. Interactive Leaflet maps update in near-real time.',
  },
  {
    icon: 'Globe',
    title: 'Three Languages',
    body:  'Alerts in English, Hindi, and Punjabi. Residents on basic phones receive warnings via SMS — no app download required.',
  },
  {
    icon: 'HelpCircle',
    title: '"Why This Alert?"',
    body:  'Every warning shows which of the four data sources agreed, a confidence score, and the key factors that triggered it.',
  },
  {
    icon: 'MessageSquare',
    title: 'Citizen Flood Reports',
    body:  'Residents report local flooding with a photo and water level. Reports appear on the live map within seconds.',
  },
  {
    icon: 'Navigation',
    title: 'Safe Routes & Shelters',
    body:  'Get directions to the nearest emergency shelter with one-tap dial access. Available even at alert level 1.',
  },
  {
    icon: 'Smartphone',
    title: 'SMS / WhatsApp / Push',
    body:  'Subscribe with a phone number only. No login, no account. Choose your delivery channel and language once.',
  },
  {
    icon: 'Wifi',
    title: 'Works on Weak Networks',
    body:  'Built as a Progressive Web App (PWA). After your first visit, the last cached alert is available offline.',
  },
  {
    icon: 'BarChart2',
    title: 'Confidence Meter',
    body:  'A percentage score shows how certain the AI is. Building trust and informed caution — not unnecessary panic.',
  },
];

// ── Alert levels ────────────────────────────────────────────────
export const alertLevels = [
  {
    level:   0,
    name:    'Normal',
    color:   'emerald',
    rain:    '< 15 mm',
    bgLight: 'bg-emerald-50 dark:bg-emerald-950/30',
    border:  'border-emerald-300 dark:border-emerald-700',
    badge:   'bg-emerald-500',
    dot:     'bg-emerald-500',
    textKey: 'alerts.l0_msg',
    nameKey: 'alerts.l0_name',
  },
  {
    level:   1,
    name:    'Watch',
    color:   'amber',
    rain:    '15–35 mm',
    bgLight: 'bg-amber-50 dark:bg-amber-950/30',
    border:  'border-amber-300 dark:border-amber-700',
    badge:   'bg-amber-500',
    dot:     'bg-amber-500',
    textKey: 'alerts.l1_msg',
    nameKey: 'alerts.l1_name',
  },
  {
    level:   2,
    name:    'Warning',
    color:   'orange',
    rain:    '35–65 mm',
    bgLight: 'bg-orange-50 dark:bg-orange-950/30',
    border:  'border-orange-400 dark:border-orange-700',
    badge:   'bg-orange-500',
    dot:     'bg-orange-500',
    textKey: 'alerts.l2_msg',
    nameKey: 'alerts.l2_name',
  },
  {
    level:   3,
    name:    'Critical',
    color:   'rose',
    rain:    '> 65 mm',
    bgLight: 'bg-rose-50 dark:bg-rose-950/30',
    border:  'border-rose-400 dark:border-rose-700',
    badge:   'bg-rose-600',
    dot:     'bg-rose-600',
    textKey: 'alerts.l3_msg',
    nameKey: 'alerts.l3_name',
  },
];

// ── Comparison table ────────────────────────────────────────────
export const comparisonRows = [
  {
    feature: 'Flood risk granularity',
    them:    'District-level',
    us:      'Ward / street-level',
  },
  {
    feature: 'Alert language',
    them:    'English only',
    us:      'English, Hindi, Punjabi + SMS',
  },
  {
    feature: 'Alert type',
    them:    'Technical (mm, colour code)',
    us:      'Plain language, action-based',
  },
  {
    feature: 'Transparency',
    them:    'No explanation',
    us:      'Confidence meter + data sources',
  },
  {
    feature: 'Citizen input',
    them:    'One-way only',
    us:      'Crowdsourced reports improve accuracy',
  },
  {
    feature: 'Works offline',
    them:    'No',
    us:      'Yes — PWA caches last alert',
  },
];

// ── Tech stack ──────────────────────────────────────────────────
export const techStack = [
  { name: 'Python 3',       desc: 'Backend language',      cls: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300' },
  { name: 'Django REST',    desc: 'API framework',          cls: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300' },
  { name: 'scikit-learn',   desc: 'Random Forest ML',       cls: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300' },
  { name: 'React + Vite',   desc: 'Frontend',               cls: 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/40 dark:text-cyan-300' },
  { name: 'Tailwind CSS',   desc: 'Styling',                cls: 'bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300' },
  { name: 'SQLite / PG',    desc: 'Database',               cls: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300' },
  { name: 'Leaflet + OSM',  desc: 'Interactive maps',       cls: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300' },
  { name: 'Open-Meteo',     desc: 'Free weather data',      cls: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-300' },
  { name: 'SCS-CN Hydro',   desc: 'Inundation model',       cls: 'bg-teal-100 text-teal-800 dark:bg-teal-900/40 dark:text-teal-300' },
];

// ── FAQ ─────────────────────────────────────────────────────────
export const faqItems = [
  {
    q: 'How accurate are the flood predictions?',
    a: 'Our prototype Random Forest model achieves a Mean Absolute Error of around [PLACEHOLDER: 2–3 mm] on the test set, with [PLACEHOLDER: ~90%] accuracy on alert-level classification. We always display the confidence score on every alert so you can judge certainty for yourself.',
  },
  {
    q: 'What data sources does it use?',
    a: 'The system fuses four sources: satellite rain rate estimates, Doppler radar reflectivity (converted using the Marshall-Palmer equation), ground rain-gauge observations, and NWP forecasts from Open-Meteo. Where live feeds are unavailable, clearly labelled simulated data is used instead.',
  },
  {
    q: 'Does it cost anything to use?',
    a: 'The citizen app is completely free. Alert subscriptions (SMS/WhatsApp) would use a low-cost gateway such as MSG91 or Twilio; in this prototype, a console logger replaces actual message sending so no cost is incurred.',
  },
  {
    q: 'Which languages does it support?',
    a: 'The app supports English, Hindi, and Punjabi. Alert messages are automatically generated in all three; SMS alerts are sent in your preferred language. Switching takes one tap.',
  },
  {
    q: 'Is my location data private?',
    a: 'Your GPS coordinates are only used to find the nearest monitored region and are never stored. If you subscribe for alerts, only your phone number and language preference are saved. No account or identity verification is required.',
  },
  {
    q: 'Can it work on a basic mobile phone?',
    a: 'Yes. Any phone with a mobile browser can access the app. Registered subscribers receive alerts via SMS — no smartphone or mobile data needed after sign-up. The PWA also caches the last alert for offline viewing.',
  },
];

// ── Authority dashboard mock data ────────────────────────────────
export const mockRegions = [
  { name: 'Ludhiana W12',  level: 3, rain: '72 mm', depth: '24 cm' },
  { name: 'Jalandhar',     level: 2, rain: '48 mm', depth: '12 cm' },
  { name: 'Amritsar',      level: 1, rain: '22 mm', depth: '3 cm'  },
  { name: 'Patiala',       level: 0, rain: '8 mm',  depth: '0 cm'  },
];
