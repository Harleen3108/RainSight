import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { fetchRiskMapGeoJSON, fetchShelters, fetchCitizenReports } from '../api/client';
import { Waves, Building2, AlertTriangle, ShieldCheck } from 'lucide-react';

// Custom Map Marker Icons using Leaflet divIcon
const createCustomIcon = (bgColor, iconText) => {
  return L.divIcon({
    className: 'custom-leaflet-icon',
    html: `
      <div style="
        background-color: ${bgColor};
        width: 30px;
        height: 30px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 900;
        font-size: 14px;
        border: 2px solid white;
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.25);
      ">
        ${iconText}
      </div>
    `,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });
};

const shelterIcon = createCustomIcon('#4f46e5', '🏛️');
const reportIconAnkle = createCustomIcon('#eab308', '💧');
const reportIconKnee = createCustomIcon('#f97316', '⚠️');
const reportIconWaist = createCustomIcon('#dc2626', '🚨');

function RecenterMap({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.setView(center, zoom || 11);
    }
  }, [center, zoom, map]);
  return null;
}

export default function RiskMap({
  height = '500px',
  center = [31.1048, 75.7744], // Central Punjab coordinates
  zoom = 9,
  onSelectRegion,
  selectedRegionId = null,
}) {
  const [geoData, setGeoData] = useState(null);
  const [shelters, setShelters] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadMapLayers() {
      try {
        const [geo, sh, rep] = await Promise.all([
          fetchRiskMapGeoJSON(),
          fetchShelters().catch(() => []),
          fetchCitizenReports().catch(() => []),
        ]);
        setGeoData(geo);
        setShelters(sh || []);
        setReports(rep?.results || rep || []);
      } catch (err) {
        console.error('Failed to load map data', err);
      } finally {
        setLoading(false);
      }
    }
    loadMapLayers();
  }, []);

  const geoJsonStyle = (feature) => {
    const props = feature.properties || {};
    const color = props.color || '#22c55e';
    const isSelected = selectedRegionId && props.region_id === selectedRegionId;

    return {
      fillColor: color,
      weight: isSelected ? 3 : 1.5,
      opacity: 1,
      color: isSelected ? '#0f172a' : '#ffffff',
      dashArray: isSelected ? '' : '3',
      fillOpacity: isSelected ? 0.65 : 0.45,
    };
  };

  const onEachFeature = (feature, layer) => {
    const props = feature.properties || {};
    const level = props.alert_level || 0;

    layer.on({
      click: () => {
        if (onSelectRegion) onSelectRegion(props.region_id);
      },
    });

    const popupContent = `
      <div style="font-family: inherit; font-size: 13px; min-width: 170px;">
        <h4 style="font-weight: 800; font-size: 14px; margin: 0 0 4px 0; color: #0f172a;">${props.name}</h4>
        <div style="display: inline-block; padding: 2px 8px; border-radius: 9999px; font-weight: 800; font-size: 10px; color: white; background-color: ${props.color}; margin-bottom: 8px;">
          Level ${level}: ${props.level_title}
        </div>
        <p style="margin: 2px 0; color: #475569;"><b>3h Rain:</b> ${Number(props.rain_next_3h_mm).toFixed(1)} mm</p>
        <p style="margin: 2px 0; color: #475569;"><b>Flood Depth:</b> ${Number(props.inundation_depth_cm).toFixed(0)} cm</p>
        <p style="margin: 2px 0; color: #475569;"><b>Flooded Area:</b> ${Number(props.flooded_area_pct).toFixed(1)}%</p>
      </div>
    `;
    layer.bindPopup(popupContent);
  };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm" style={{ height }}>
      {loading && (
        <div className="absolute inset-0 z-20 bg-white/70 backdrop-blur-sm flex items-center justify-center">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
            <div className="w-5 h-5 border-2 border-sky-600 border-t-transparent rounded-full animate-spin" />
            <span>Loading Flood Risk Overlay...</span>
          </div>
        </div>
      )}

      {/* Map Legend Floating Widget */}
      <div className="absolute bottom-4 left-4 z-[400] bg-white/95 backdrop-blur-sm p-3 rounded-xl border border-slate-200 shadow-md text-xs font-bold text-slate-700">
        <div className="text-[11px] uppercase font-extrabold text-slate-500 mb-1.5">Flood Risk Levels</div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-emerald-500" />
            <span>Green (Normal)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500" />
            <span>Yellow (Watch)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-orange-500" />
            <span>Orange (Warning)</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-rose-600" />
            <span>Red (Emergency)</span>
          </div>
        </div>
      </div>

      <MapContainer center={center} zoom={zoom} scrollWheelZoom={false} className="w-full h-full">
        <RecenterMap center={center} zoom={zoom} />
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Polygons from Risk GeoJSON */}
        {geoData && <GeoJSON data={geoData} style={geoJsonStyle} onEachFeature={onEachFeature} />}

        {/* Shelter Markers */}
        {shelters.map((sh) => (
          <Marker key={`sh-${sh.id}`} position={[sh.latitude, sh.longitude]} icon={shelterIcon}>
            <Popup>
              <div className="text-xs">
                <p className="font-extrabold text-slate-900 text-sm">{sh.name}</p>
                <p className="text-slate-600">Capacity: {sh.capacity} people</p>
                {sh.contact_phone && (
                  <p className="text-sky-700 font-bold mt-1">📞 {sh.contact_phone}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Citizen Flood Reports */}
        {reports.map((rep) => {
          let icon = reportIconAnkle;
          if (rep.water_level === 'knee') icon = reportIconKnee;
          if (rep.water_level === 'waist') icon = reportIconWaist;

          return (
            <Marker key={`rep-${rep.id}`} position={[rep.latitude, rep.longitude]} icon={icon}>
              <Popup>
                <div className="text-xs">
                  <div className="font-black text-rose-600 uppercase text-[10px] mb-0.5">
                    Citizen Report ({rep.water_level_display || rep.water_level})
                  </div>
                  <p className="font-bold text-slate-800">{rep.description || 'Flooding reported'}</p>
                  <p className="text-slate-500 text-[10px] mt-1">
                    Verified: {rep.verified ? '✅ By Municipal Team' : '⏳ Pending'}
                  </p>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
