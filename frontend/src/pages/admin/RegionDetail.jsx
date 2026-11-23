import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { fetchRegionDetail } from '../../api/client';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  ArrowLeft,
  Activity,
  Droplets,
  Radio,
  Satellite,
  Compass,
  Layers,
  Building,
  Info
} from 'lucide-react';

export default function RegionDetail() {
  const { id } = useParams();
  const [region, setRegion] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRegionDetail(id)
      .then((data) => setRegion(data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-slate-500">
        Loading region sensor telemetry & hydrological trend...
      </div>
    );
  }

  if (!region) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center">
        <p className="text-rose-600 font-bold mb-4">Region not found.</p>
        <Link to="/admin" className="text-sky-600 font-bold">
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  // Format observations for Recharts
  const chartData = (region.recent_observations || [])
    .slice()
    .reverse()
    .map((obs) => {
      const timeStr = new Date(obs.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      });
      return {
        time: timeStr,
        radar_dbz: obs.radar_dbz || 0,
        gauge_1h_mm: obs.gauge_rain_1h_mm || 0,
        sat_rain_mm_hr: obs.sat_rain_mm_hr || 0,
        nwp_3h_mm: obs.nwp_rain_next_3h_mm || 0,
      };
    });

  const latestPred = region.latest_prediction;

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 pb-24 md:pb-12">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Command Dashboard</span>
      </Link>

      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase font-extrabold text-slate-500 tracking-wider block">
            {region.district} District
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">{region.name}</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Centroid: {region.latitude.toFixed(4)}° N, {region.longitude.toFixed(4)}° E | Population: {region.population.toLocaleString()}
          </p>
        </div>

        {latestPred && (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <span className="text-[11px] font-bold text-slate-400 block uppercase">Latest Warning</span>
              <span className="text-base font-black text-slate-900">
                {latestPred.rain_next_3h_mm.toFixed(1)} mm / {latestPred.inundation_depth_cm.toFixed(0)} cm flood
              </span>
            </div>
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-black uppercase tracking-wider text-white ${
                latestPred.alert_level === 3
                  ? 'bg-rose-600'
                  : latestPred.alert_level === 2
                  ? 'bg-orange-500'
                  : latestPred.alert_level === 1
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}
            >
              Level {latestPred.alert_level}
            </span>
          </div>
        )}
      </div>

      {/* Hydrological & Terrain Static Parameters Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-extrabold uppercase text-slate-500 block">SCS Curve Number</span>
          <span className="text-xl font-black text-slate-900 mt-1 block">CN {region.curve_number}</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Impervious runoff coefficient</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-extrabold uppercase text-slate-500 block">Drainage Capacity</span>
          <span className="text-xl font-black text-slate-900 mt-1 block">
            {region.drainage_capacity_mm_hr} <span className="text-xs font-bold text-slate-400">mm/hr</span>
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Stormwater pumping throughput</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-extrabold uppercase text-slate-500 block">Topographic Slope</span>
          <span className="text-xl font-black text-slate-900 mt-1 block">{region.slope_pct}%</span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Low slope increases ponding</span>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
          <span className="text-[11px] font-extrabold uppercase text-slate-500 block">Catchment Area</span>
          <span className="text-xl font-black text-slate-900 mt-1 block">
            {region.area_km2} <span className="text-xs font-bold text-slate-400">km²</span>
          </span>
          <span className="text-[10px] text-slate-400 block mt-0.5">Elevation: {region.elevation_m}m</span>
        </div>
      </div>

      {/* Recharts Time-Series Trend */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-sm sm:text-base text-slate-900">
              Multi-Source Meteorological Ingestion Trend
            </h3>
            <p className="text-xs text-slate-500">
              Comparing Doppler Radar (dBZ), Rain Gauge (mm), Satellite (mm/hr), and NWP Forecast
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
            Past 6 Hours
          </span>
        </div>

        {chartData.length > 0 ? (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                    fontWeight: 'bold',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Line
                  type="monotone"
                  dataKey="radar_dbz"
                  name="Doppler Radar (dBZ)"
                  stroke="#ef4444"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="gauge_1h_mm"
                  name="Rain Gauge 1h (mm)"
                  stroke="#0284c7"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="sat_rain_mm_hr"
                  name="Satellite Rain (mm/hr)"
                  stroke="#8b5cf6"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="nwp_3h_mm"
                  name="NWP 3h Forecast (mm)"
                  stroke="#10b981"
                  strokeWidth={2}
                  strokeDasharray="4 4"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-48 flex items-center justify-center text-xs text-slate-400">
            No telemetry records logged yet.
          </div>
        )}
      </div>

      {/* Prediction History Table */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
        <h3 className="font-extrabold text-sm sm:text-base text-slate-900">Prediction History & Model Inference Log</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead>
              <tr className="border-b border-slate-200 font-extrabold text-slate-800">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Alert Level</th>
                <th className="py-2.5 px-3">3h Rain</th>
                <th className="py-2.5 px-3">Runoff</th>
                <th className="py-2.5 px-3">Flood Depth</th>
                <th className="py-2.5 px-3">Confidence</th>
                <th className="py-2.5 px-3">Model</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(region.prediction_history || []).map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-semibold text-slate-700">
                    {new Date(p.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase text-white ${
                        p.alert_level === 3
                          ? 'bg-rose-600'
                          : p.alert_level === 2
                          ? 'bg-orange-500'
                          : p.alert_level === 1
                          ? 'bg-amber-500'
                          : 'bg-emerald-500'
                      }`}
                    >
                      L{p.alert_level}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-bold text-slate-800">{p.rain_next_3h_mm.toFixed(1)} mm</td>
                  <td className="py-2.5 px-3">{p.runoff_mm.toFixed(1)} mm</td>
                  <td className="py-2.5 px-3 font-bold text-slate-800">{p.inundation_depth_cm.toFixed(0)} cm</td>
                  <td className="py-2.5 px-3">{Math.round(p.alert_probability * 100)}%</td>
                  <td className="py-2.5 px-3 text-slate-400 font-mono">{p.model_version}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
