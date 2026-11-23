import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

// Citizen Pages
import Home from './pages/citizen/Home';
import MapPage from './pages/citizen/MapPage';
import ReportPage from './pages/citizen/ReportPage';
import Subscribe from './pages/citizen/Subscribe';

// Authority Pages
import Dashboard from './pages/admin/Dashboard';
import RegionDetail from './pages/admin/RegionDetail';
import ReportsFeed from './pages/admin/ReportsFeed';
import PredictSandbox from './pages/admin/PredictSandbox';

export default function App() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1">
        <Routes>
          {/* Citizen Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/subscribe" element={<Subscribe />} />

          {/* Authority Routes */}
          <Route path="/admin" element={<Dashboard />} />
          <Route path="/admin/regions/:id" element={<RegionDetail />} />
          <Route path="/admin/reports" element={<ReportsFeed />} />
          <Route path="/admin/predict" element={<PredictSandbox />} />
        </Routes>
      </main>
    </div>
  );
}
