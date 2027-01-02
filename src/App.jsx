import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import { AuthProvider } from './context/AuthContext';
import { SmoothScrollProvider } from './motion/SmoothScrollProvider';

// Route-based code splitting for fast initial load (V3 performance requirement)
const Home = lazy(() => import('./pages/Home'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const DataCenter = lazy(() => import('./pages/DataCenter'));
const GlobalExplorer = lazy(() => import('./pages/GlobalExplorer'));
const GlobalOrganismDetail = lazy(() => import('./pages/GlobalOrganismDetail'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RealDatasets = lazy(() => import('./pages/RealDatasets'));
const Microorganisms = lazy(() => import('./pages/Microorganisms'));
const OrganismProfile = lazy(() => import('./pages/OrganismProfile'));
const Antibiotics = lazy(() => import('./pages/Antibiotics'));
const ASTComparison = lazy(() => import('./pages/ASTComparison'));
const AMRAnalytics = lazy(() => import('./pages/AMRAnalytics'));
const Reports = lazy(() => import('./pages/Reports'));
const About = lazy(() => import('./pages/About'));

function RouteSkeleton() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 p-6" role="status" aria-label="Loading page">
      <div className="v3-skeleton h-8 w-64 rounded-lg" />
      <div className="v3-skeleton h-4 w-96 max-w-full rounded" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="v3-skeleton h-28 rounded-xl" />
        ))}
      </div>
      <div className="v3-skeleton h-64 rounded-xl" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <SmoothScrollProvider>
          <Suspense fallback={<RouteSkeleton />}>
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
          </Suspense>
        </SmoothScrollProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
