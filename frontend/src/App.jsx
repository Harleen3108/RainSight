import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';

// Landing
import Landing from './pages/Landing';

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

function AppShell({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans antialiased">
      <Navbar />
      <main className="flex-1">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      {/* Landing — has its own full-page design, no shared Navbar */}
      <Route path="/" element={<Landing />} />

      {/* Citizen app routes */}
      <Route
        path="/home"
        element={<AppShell><Home /></AppShell>}
      />
      <Route
        path="/map"
        element={<AppShell><MapPage /></AppShell>}
      />
      <Route
        path="/report"
        element={<AppShell><ReportPage /></AppShell>}
      />
      <Route
        path="/subscribe"
        element={<AppShell><Subscribe /></AppShell>}
      />

      {/* Authority routes */}
      <Route
        path="/admin"
        element={<AppShell><Dashboard /></AppShell>}
      />
      <Route
        path="/admin/regions/:id"
        element={<AppShell><RegionDetail /></AppShell>}
      />
      <Route
        path="/admin/reports"
        element={<AppShell><ReportsFeed /></AppShell>}
      />
      <Route
        path="/admin/predict"
        element={<AppShell><PredictSandbox /></AppShell>}
      />
    </Routes>
  );
}
