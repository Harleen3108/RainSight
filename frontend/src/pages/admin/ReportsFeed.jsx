import React, { useState, useEffect } from 'react';
import { fetchCitizenReports, verifyCitizenReport } from '../../api/client';
import { ArrowLeft, CheckCircle2, XCircle, AlertCircle, MapPin, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ReportsFeed() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all | pending | verified

  const loadReports = async () => {
    try {
      setLoading(true);
      const res = await fetchCitizenReports();
      setReports(res.results || res || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const handleVerify = async (id, statusVal) => {
    try {
      await verifyCitizenReport(id, statusVal, 'Municipal Ops Operator');
      // Update local state
      setReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, verified: statusVal, verified_by: 'Municipal Ops Operator' } : r))
      );
    } catch (e) {
      console.error(e);
      alert('Failed to update verification status.');
    }
  };

  const filteredReports = reports.filter((r) => {
    if (filter === 'pending') return !r.verified;
    if (filter === 'verified') return r.verified;
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-6 space-y-6 pb-24 md:pb-12">
      <Link
        to="/admin"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-white px-3 py-1.5 rounded-xl border border-slate-200 transition-colors"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Command Dashboard</span>
      </Link>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <span className="p-2 bg-amber-100 text-amber-700 rounded-xl">
              <AlertCircle className="w-5 h-5" />
            </span>
            <span className="font-display">Citizen Flood Reports Feed</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Crowdsourced waterlogging reports with photos and GPS tags submitted by residents.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
          {['all', 'pending', 'verified'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg capitalize transition-all ${
                filter === f
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {f} ({reports.filter((r) => (f === 'all' ? true : f === 'verified' ? r.verified : !r.verified)).length})
            </button>
          ))}
        </div>
      </div>

      {/* Reports Feed Table / Cards */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 text-xs">Loading citizen reports...</div>
      ) : filteredReports.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-500 text-xs">
          No reports found under this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredReports.map((rep) => (
            <div
              key={rep.id}
              className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase tracking-wider ${
                      rep.water_level === 'waist'
                        ? 'bg-rose-100 text-rose-700'
                        : rep.water_level === 'knee'
                        ? 'bg-orange-100 text-orange-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    Level: {rep.water_level_display || rep.water_level}
                  </span>

                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-sky-600" />
                    <span>{rep.region_name || `(${rep.latitude.toFixed(3)}, ${rep.longitude.toFixed(3)})`}</span>
                  </span>

                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{new Date(rep.reported_at).toLocaleString()}</span>
                  </span>
                </div>

                <p className="text-sm font-bold text-slate-800">
                  {rep.description || 'Waterlogging reported on roadway.'}
                </p>

                {rep.verified ? (
                  <div className="text-[11px] text-emerald-700 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Verified by: {rep.verified_by || 'Authority'}</span>
                  </div>
                ) : (
                  <span className="text-[11px] text-amber-600 font-bold block">
                    ⏳ Awaiting verification by municipal ground team
                  </span>
                )}
              </div>

              {/* Action buttons */}
              <div className="flex items-center gap-2 shrink-0">
                {rep.verified ? (
                  <button
                    onClick={() => handleVerify(rep.id, false)}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition-colors"
                  >
                    Mark Unverified
                  </button>
                ) : (
                  <button
                    onClick={() => handleVerify(rep.id, true)}
                    className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black rounded-xl shadow-sm flex items-center gap-1.5 transition-colors"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify Report</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
