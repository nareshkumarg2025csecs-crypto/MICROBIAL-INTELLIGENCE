import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Microorganisms from './pages/Microorganisms';
import OrganismProfile from './pages/OrganismProfile';
import Antibiotics from './pages/Antibiotics';
import ASTComparison from './pages/ASTComparison';
import AMRAnalytics from './pages/AMRAnalytics';
import Reports from './pages/Reports';
import About from './pages/About';
import RealDatasets from './pages/RealDatasets';
import DataCenter from './pages/DataCenter';
import GlobalExplorer from './pages/GlobalExplorer';
import GlobalOrganismDetail from './pages/GlobalOrganismDetail';
import LoginPage from './pages/LoginPage';
import { AuthProvider } from './context/AuthContext';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />

          <Route element={<MainLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/data-center" element={<DataCenter />} />
            <Route path="/explorer" element={<GlobalExplorer />} />
            <Route path="/explorer/:id" element={<GlobalOrganismDetail />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/datasets" element={<RealDatasets />} />
            <Route path="/microorganisms" element={<Microorganisms />} />
            <Route path="/microorganisms/:id" element={<OrganismProfile />} />
            <Route path="/antibiotics" element={<Antibiotics />} />
            <Route path="/ast-comparison" element={<ASTComparison />} />
            <Route path="/amr-analytics" element={<AMRAnalytics />} />
            <Route path="/reports" element={<Reports />} />
            <Route path="/about" element={<About />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
