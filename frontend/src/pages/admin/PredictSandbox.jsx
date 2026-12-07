import React, { useState, useEffect } from 'react';
import { manualPredict, fetchRegions } from '../../api/client';
import { ArrowLeft, Sliders, Play, Droplets, Waves, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function PredictSandbox() {
  const [regions, setRegions] = useState([]);
  const [selectedRegionId, setSelectedRegionId] = useState('');

  // 4 Source Inputs
  const [satRain, setSatRain] = useState(15.0);
  const [cloudTemp, setCloudTemp] = useState(230.0);
  const [radarDbz, setRadarDbz] = useState(42.0);
  const [gauge1h, setGauge1h] = useState(12.0);
  const [gauge24h, setGauge24h] = useState(35.0);
  const [humidity, setHumidity] = useState(88.0);
  const [soilMoisture, setSoilMoisture] = useState(0.72);
  const [nwp3h, setNwp3h] = useState(45.0);

  const [result, setResult] = useState(null);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    fetchRegions(false).then((regs) => {
      setRegions(regs || []);
      if (regs && regs.length > 0) setSelectedRegionId(regs[0].id);
    });
  }, []);

  const handleSimulate = async () => {
    setRunning(true);
    try {
      const res = await manualPredict({
        region_id: selectedRegionId ? Number(selectedRegionId) : null,
        sat_rain_mm_hr: Number(satRain),
        sat_cloud_top_temp_k: Number(cloudTemp),
        radar_dbz: Number(radarDbz),
        gauge_rain_1h_mm: Number(gauge1h),
        gauge_rain_24h_mm: Number(gauge24h),
        humidity_pct: Number(humidity),
        soil_moisture: Number(soilMoisture),
        nwp_rain_next_3h_mm: Number(nwp3h),
      });
      setResult(res);
    } catch (e) {
      console.error(e);
      alert('Simulation failed.');
    } finally {
      setRunning(false);
    }
  };

  // Run initial simulation
  useEffect(() => {
    if (selectedRegionId) {
      handleSimulate();
    }
  }, [selectedRegionId]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 pb-24 md:pb-12">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Command Dashboard</span>
      </Link>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <span className="p-2 bg-sky-100 text-sky-700 rounded-xl">
            <Sliders className="w-5 h-5" />
          </span>
          <span className="font-display">Manual Prediction & Stress-Testing Sandbox</span>
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Simulate hypothetical extreme storm scenarios across Radar, Rain Gauges, Satellite, and NWP forecasts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Controls Column (7 cols) */}
        <div className="md:col-span-7 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2">
            Sensor & Model Input Parameters
          </h3>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Target Watershed Region</label>
            <select
              value={selectedRegionId}
              onChange={(e) => setSelectedRegionId(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 text-xs sm:text-sm font-bold rounded-xl px-3 py-2"
            >
              {regions.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name} (CN={r.curve_number}, Slope={r.slope_pct}%)
                </option>
              ))}
            </select>
          </div>

          {/* Radar Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>Doppler Radar Reflectivity</span>
              <span className="text-rose-600">{radarDbz} dBZ</span>
            </div>
            <input
              type="range"
              min="0"
              max="65"
              step="1"
              value={radarDbz}
              onChange={(e) => setRadarDbz(e.target.value)}
              className="w-full"
            />
            <span className="text-[10px] text-slate-400 block">Marshall-Palmer converts dBZ to rain rate</span>
          </div>

          {/* Rain Gauge 1h Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>Ground Rain Gauge (Past 1 Hour)</span>
              <span className="text-sky-600">{gauge1h} mm</span>
            </div>
            <input
              type="range"
              min="0"
              max="60"
              step="0.5"
              value={gauge1h}
              onChange={(e) => setGauge1h(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Satellite Rain Rate Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>Satellite Rain Rate (IR / Microwave)</span>
              <span className="text-purple-600">{satRain} mm/hr</span>
            </div>
            <input
              type="range"
              min="0"
              max="50"
              step="0.5"
              value={satRain}
              onChange={(e) => setSatRain(e.target.value)}
              className="w-full"
            />
          </div>

          {/* NWP 3h Forecast Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>NWP Weather Model (Next 3h Rain)</span>
              <span className="text-emerald-600">{nwp3h} mm</span>
            </div>
            <input
              type="range"
              min="0"
              max="120"
              step="1"
              value={nwp3h}
              onChange={(e) => setNwp3h(e.target.value)}
              className="w-full"
            />
          </div>

          {/* Soil Moisture Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-bold">
              <span>Soil Moisture Saturation</span>
              <span className="text-amber-600">{Math.round(soilMoisture * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.1"
              max="1.0"
              step="0.05"
              value={soilMoisture}
              onChange={(e) => setSoilMoisture(e.target.value)}
              className="w-full"
            />
          </div>

          <button
            onClick={handleSimulate}
            disabled={running}
            className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs sm:text-sm rounded-xl shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" />
            <span>{running ? 'Running ML Pipeline...' : 'Run Fusion & Inundation Simulation'}</span>
          </button>
        </div>

        {/* Results Column (5 cols) */}
        <div className="md:col-span-5 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-extrabold text-sm uppercase tracking-wider text-slate-700 border-b border-slate-100 pb-2">
            Inferred AI/ML & Flood Output
          </h3>

          {result ? (
            <div className="space-y-4">
              {/* Alert Badge Result */}
              <div
                className="p-4 rounded-2xl border text-center shadow-sm"
                style={{
                  backgroundColor: `${result.prediction.alert_color}15`,
                  borderColor: result.prediction.alert_color,
                }}
              >
                <span
                  className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider text-white inline-block mb-2"
                  style={{ backgroundColor: result.prediction.alert_color }}
                >
                  Level {result.prediction.alert_level}: {result.prediction.level_title}
                </span>
                <span className="text-3xl font-black text-slate-900 block">
                  {result.prediction.rain_next_3h_mm.toFixed(1)}{' '}
                  <span className="text-sm font-bold text-slate-500">mm (3h)</span>
                </span>
                <span className="text-xs font-bold text-slate-600 block mt-1">
                  Confidence Probability: {Math.round(result.prediction.alert_probability * 100)}%
                </span>
              </div>

              {/* Inundation Metrics */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
                <span className="font-extrabold uppercase text-slate-700 block text-[11px]">
                  Hydrological Inundation (SCS-CN)
                </span>
                <div className="flex justify-between">
                  <span className="text-slate-500">Direct Runoff (Q):</span>
                  <span className="font-bold text-slate-800">{result.inundation.runoff_mm} mm</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Net Excess Water:</span>
                  <span className="font-bold text-slate-800">{result.inundation.net_excess_mm} mm</span>
                </div>
                <div className="flex justify-between border-t border-slate-200 pt-1 text-sm font-black">
                  <span className="text-slate-900">Est. Street Depth:</span>
                  <span className="text-sky-700">{result.inundation.inundation_depth_cm} cm</span>
                </div>
                <div className="flex justify-between text-sm font-black">
                  <span className="text-slate-900">Flooded Ward Area:</span>
                  <span className="text-amber-600">{result.inundation.flooded_area_pct}%</span>
                </div>
              </div>

              {/* Source Agreement Explanation */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
                <span className="font-extrabold uppercase text-slate-700 block text-[11px]">
                  Multi-Source Agreement
                </span>
                <p className="font-semibold text-slate-700">
                  {result.prediction.explanation?.source_agreement_ratio} sources agree
                </p>
                <ul className="space-y-1 text-slate-600">
                  {(result.prediction.explanation?.key_factors || []).map((f, i) => (
                    <li key={i} className="flex items-start gap-1">
                      <span className="text-sky-600 font-bold">•</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 text-xs">Click Run Simulation to preview output.</div>
          )}
        </div>
      </div>
    </div>
  );
}
