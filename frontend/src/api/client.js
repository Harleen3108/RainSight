// In production VITE_API_BASE = https://your-app.onrender.com/api
const API_BASE = import.meta.env.VITE_API_BASE ?? '/api';

export async function fetchCurrentAlert({ lat, lon, lang = 'en' } = {}) {
  const params = new URLSearchParams();
  if (lat) params.append('lat', lat);
  if (lon) params.append('lon', lon);
  if (lang) params.append('lang', lang);

  const res = await fetch(`${API_BASE}/alerts/current/?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch current alert');
  return res.json();
}

export async function fetchRegions(ranked = true) {
  const res = await fetch(`${API_BASE}/regions/?ranked=${ranked}`);
  if (!res.ok) throw new Error('Failed to fetch regions');
  return res.json();
}

export async function fetchRegionDetail(regionId) {
  const res = await fetch(`${API_BASE}/regions/${regionId}/`);
  if (!res.ok) throw new Error('Failed to fetch region details');
  return res.json();
}

export async function fetchRiskMapGeoJSON() {
  const res = await fetch(`${API_BASE}/map/risk/`);
  if (!res.ok) throw new Error('Failed to fetch risk map GeoJSON');
  return res.json();
}

export async function fetchShelters({ lat, lon } = {}) {
  const params = new URLSearchParams();
  if (lat) params.append('lat', lat);
  if (lon) params.append('lon', lon);

  const res = await fetch(`${API_BASE}/shelters/?${params.toString()}`);
  if (!res.ok) throw new Error('Failed to fetch shelters');
  return res.json();
}

export async function submitCitizenReport(formData) {
  const res = await fetch(`${API_BASE}/reports/`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) throw new Error('Failed to submit citizen report');
  return res.json();
}

export async function fetchCitizenReports() {
  const res = await fetch(`${API_BASE}/reports/`);
  if (!res.ok) throw new Error('Failed to fetch citizen reports');
  return res.json();
}

export async function verifyCitizenReport(reportId, verified = true, verifiedBy = 'Authority') {
  const res = await fetch(`${API_BASE}/reports/${reportId}/verify/`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ verified, verified_by: verifiedBy }),
  });
  if (!res.ok) throw new Error('Failed to verify report');
  return res.json();
}

export async function subscribeAlerts(payload) {
  const res = await fetch(`${API_BASE}/subscribe/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Failed to subscribe');
  return res.json();
}

export async function manualPredict(payload) {
  const res = await fetch(`${API_BASE}/predict/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error('Prediction request failed');
  return res.json();
}

export async function sendAuthorityAlert(regionId, customMessage = '') {
  const res = await fetch(`${API_BASE}/alerts/send/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ region_id: regionId, custom_message: customMessage }),
  });
  if (!res.ok) throw new Error('Failed to broadcast alert');
  return res.json();
}

export async function fetchHistoryMetrics() {
  const res = await fetch(`${API_BASE}/history/`);
  if (!res.ok) throw new Error('Failed to fetch historical metrics');
  return res.json();
}
