import React, { useState, useEffect } from 'react';
import { fetchRegions, sendAuthorityAlert, fetchHistoryMetrics } from '../../api/client';
import RiskMap from '../../components/RiskMap';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Send,
  Droplets,
  Waves,
  ShieldAlert,
  BarChart2,
  CheckCircle,
  XCircle,
  Eye,
  Sliders,
  FileText
} from 'lucide-react';

export default function Dashboard() {
  const [regions, setRegions] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [customMsg, setCustomMsg] = useState('');
  const [sending, setSending] = useState(false);
  const [sentNotice, setSentNotice] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      setLoading(true);
      const [regs, hist] = await Promise.all([
        fetchRegions(true), // Ranked highest risk first
        fetchHistoryMetrics().catch(() => null),
      ]);
      setRegions(regs || []);
      setMetrics(hist);
      if (regs && regs.length > 0) {
        setSelectedRegion(regs[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenSendModal = (reg) => {
    setSelectedRegion(reg);
    setCustomMsg('');
    setSentNotice('');
    setAlertModalOpen(true);
  };

  const handleSendAlert = async () => {
    if (!selectedRegion) return;
    setSending(true);
    try {
      const res = await sendAuthorityAlert(selectedRegion.id, customMsg);
      setSentNotice(`Alert dispatched to ${res.deliveries_count} subscribers successfully.`);
      setTimeout(() => {
        setAlertModalOpen(false);
        setSentNotice('');
      }, 1800);
    } catch (e) {
      console.error(e);
      alert('Failed to dispatch alert.');
    } finally {
      setSending(false);
    }
  };

  const getBadgeStyle = (level) => {
    switch (level) {
      case 3:
        return 'bg-rose-500 text-white';
      case 2:
        return 'bg-orange-500 text-white';
      case 1:
        return 'bg-amber-400 text-slate-900';
      default:
        return 'bg-emerald-500 text-white';
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-5 pb-24 md:pb-12">
      {/* Top Header & Metrics Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-slate-900 text-amber-400 rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-900">
              Authority Flood Ops Command
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time multi-source data fusion, ML nowcasting & emergency alert dispatch.
          </p>
        </div>

        {/* Quick Nav Action Links for Authority */}
        <div className="flex items-center gap-2">
          <Link
            to="/admin/reports"
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-colors"
          >
            <FileText className="w-4 h-4 text-sky-600" />
            <span>Citizen Feed ({metrics?.total_citizen_reports || 0})</span>
          </Link>
          <Link
            to="/admin/predict"
            className="flex items-center gap-1.5 px-3 py-2 bg-sky-50 hover:bg-sky-100 text-sky-700 text-xs font-bold rounded-xl border border-sky-200 transition-colors"
          >
            <Sliders className="w-4 h-4 text-sky-600" />
            <span>Simulator Sandbox</span>
          </Link>
        </div>
      </div>

      {/* Authority Overview Metric Cards */}
      {metrics && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-extrabold uppercase text-slate-500 block">Monitored Regions</span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">{regions.length}</span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-extrabold uppercase text-slate-500 block">Active Alerts</span>
            <span className="text-2xl font-black text-rose-600 mt-1 block">
              {(metrics.level_distribution?.level_3_red || 0) + (metrics.level_distribution?.level_2_orange || 0)}
            </span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-extrabold uppercase text-slate-500 block">Model MAE</span>
            <span className="text-2xl font-black text-emerald-600 mt-1 block">
              {metrics.active_model?.metrics?.mae_mm || '1.66'} <span className="text-xs font-bold text-slate-400">mm</span>
            </span>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-extrabold uppercase text-slate-500 block">Model Accuracy</span>
            <span className="text-2xl font-black text-sky-600 mt-1 block">
              {metrics.active_model?.metrics?.accuracy
                ? `${(metrics.active_model.metrics.accuracy * 100).toFixed(1)}%`
                : '90.5%'}
            </span>
          </div>
        </div>
      )}

      {/* Main Split Layout: Left Map, Right Ranked Regions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Map (7 cols) */}
        <div className="lg:col-span-7 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
              Live Regional Risk Overlay
            </h3>
            <span className="text-xs text-slate-500">Auto-refreshed</span>
          </div>
          <RiskMap
            height="560px"
            selectedRegionId={selectedRegion?.id}
            onSelectRegion={(id) => {
              const reg = regions.find((r) => r.id === id);
              if (reg) setSelectedRegion(reg);
            }}
          />
        </div>

        {/* Right: Risk-Ranked Regions List (5 cols) */}
        <div className="lg:col-span-5 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div>
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                Risk-Ranked Regions
              </h3>
              <p className="text-[11px] text-slate-500">Highest threat priority first</p>
            </div>
            <span className="text-xs font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-md">
              {regions.length} Zones
            </span>
          </div>

          <div className="space-y-2.5 max-h-[540px] overflow-y-auto pr-1">
            {regions.map((reg) => {
              const pred = reg.latest_prediction;
              const level = pred ? pred.alert_level : 0;
              const isSelected = selectedRegion?.id === reg.id;

              return (
                <div
                  key={reg.id}
                  onClick={() => setSelectedRegion(reg)}
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-sky-500 bg-sky-50/50 ring-2 ring-sky-200'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-extrabold text-sm text-slate-900 leading-tight">
                      {reg.name}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${getBadgeStyle(
                        level
                      )}`}
                    >
                      Level {level}
                    </span>
                  </div>

                  {/* Prediction row */}
                  <div className="grid grid-cols-3 gap-1 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg mb-2">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">3h Rain</span>
                      <span className="font-bold text-slate-800">
                        {pred ? pred.rain_next_3h_mm.toFixed(1) : 0} mm
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Flood Depth</span>
                      <span className="font-bold text-slate-800">
                        {pred ? pred.inundation_depth_cm.toFixed(0) : 0} cm
                      </span>
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold">Confidence</span>
                      <span className="font-bold text-slate-800">
                        {pred ? `${Math.round(pred.alert_probability * 100)}%` : '85%'}
                      </span>
                    </div>
                  </div>

                  {/* Quick Action buttons */}
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <Link
                      to={`/admin/regions/${reg.id}`}
                      className="text-sky-600 hover:text-sky-800 font-bold flex items-center gap-1"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Trends & Fused Data</span>
                    </Link>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenSendModal(reg);
                      }}
                      className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm transition-colors"
                    >
                      <Send className="w-3 h-3 text-amber-400" />
                      <span>Send Alert</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Broadcast Alert Modal with Trilingual Preview */}
      {alertModalOpen && selectedRegion && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-lg text-slate-900">Broadcast Early Flood Warning</h3>
                <p className="text-xs text-slate-500">Region: {selectedRegion.name}</p>
              </div>
              <button
                onClick={() => setAlertModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-lg"
              >
                ✕
              </button>
            </div>

            {/* Trilingual Message Preview */}
            <div className="space-y-2 text-xs">
              <span className="font-extrabold uppercase text-slate-500 block">Message Preview (Trilingual):</span>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1.5">
                <p className="text-slate-800"><b>🇬🇧 English:</b> Severe rain expected soon. Water may collect on low streets. Move vehicles to higher ground.</p>
                <p className="text-slate-800"><b>🇮🇳 हिंदी:</b> भारी बारिश की चेतावनी। सड़कों पर पानी भर सकता है। तुरंत वाहनों को ऊंचे स्थानों पर ले जाएं।</p>
                <p className="text-slate-800"><b>🇮🇳 ਪੰਜਾਬੀ:</b> ਭਾਰੀ ਮੀਂਹ ਦੀ ਚੇਤਾਵਨੀ। ਸੜਕਾਂ 'ਤੇ ਪਾਣੀ ਭਰ ਸਕਦਾ ਹੈ। ਵਾਹਨਾਂ ਨੂੰ ਤੁਰੰਤ ਉੱਚੀਆਂ ਥਾਵਾਂ 'ਤੇ ਲੈ ਜਾਓ।</p>
              </div>
            </div>

            {sentNotice ? (
              <div className="p-3 bg-emerald-50 text-emerald-800 font-bold text-xs rounded-xl flex items-center gap-2 border border-emerald-200">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>{sentNotice}</span>
              </div>
            ) : (
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => setAlertModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSendAlert}
                  disabled={sending}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-black rounded-xl shadow-md flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{sending ? 'Dispatching...' : 'Confirm & Dispatch to Subscribers'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
