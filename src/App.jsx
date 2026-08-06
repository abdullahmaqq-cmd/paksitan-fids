import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SettingsProvider } from './features/settings/SettingsContext';
import { ToastProvider } from './components/Feedback/ToastContext';
import { ErrorBoundary } from './components/Feedback/ErrorBoundary';
import { AppLayout } from './layouts/AppLayout';
import { Loader } from 'lucide-react';
import { useFlightQuery } from './hooks/useFlightQuery';

// Lazy load pages for optimized initial load performance
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const Flights = lazy(() => import('./pages/Flights').then(m => ({ default: m.Flights })));
const FlightDetail = lazy(() => import('./pages/FlightDetail').then(m => ({ default: m.FlightDetail })));
const Airports = lazy(() => import('./pages/Airports').then(m => ({ default: m.Airports })));
const Settings = lazy(() => import('./pages/Settings').then(m => ({ default: m.Settings })));

const queryClient = new QueryClient();

// High-contrast thematic loader screen for route transitions
const PageSuspenseLoader = () => (
  <div className="flex-grow flex flex-col items-center justify-center min-h-[50vh] text-aviation-text select-none">
    <div className="flex flex-col items-center gap-4">
      <Loader size={36} className="text-aviation-accent animate-spin" />
      <span className="text-[10px] font-technical uppercase tracking-widest text-aviation-muted">
        Syncing radar telemetry...
      </span>
    </div>
  </div>
);

// Gorgeous aviation-themed 404 page
const NotFound = () => (
  <div className="flex-grow flex items-center justify-center p-6 text-aviation-text">
    <div className="max-w-md w-full bg-aviation-card border border-aviation-border rounded-lg p-8 shadow-aviation text-center space-y-6">
      <div className="inline-flex p-3 rounded-full bg-aviation-accent-subtle text-aviation-accent border border-aviation-border">
        <Loader className="animate-spin text-aviation-accent" size={32} />
      </div>
      <div className="space-y-2">
        <h1 className="text-xl font-bold font-sans">Flight Course Diverted (404)</h1>
        <p className="text-xs text-aviation-muted leading-relaxed select-text">
          The tracking station was unable to locate coordinates for this path. The requested sector does not exist or has been decommissioned.
        </p>
      </div>
      <a
        href="/"
        className="w-full inline-block px-4 py-2.5 bg-aviation-accent hover:bg-aviation-accentHover text-aviation-bg font-sans font-bold text-xs rounded transition-colors duration-150"
      >
        NAVIGATE TO MAIN TERMINAL
      </a>
    </div>
  </div>
);

// Inner App wrapper to feed query state to the AppLayout
const MainAppContent = () => {
  // Query flights data at top-level once to feed isDemoMode status to layout banners
  const { data: flightsData } = useFlightQuery({}, {
    staleTime: 60000 // Refresh isDemoMode state every minute
  });

  const isDemoMode = flightsData?.isDemoMode ?? true;

  return (
    <Suspense fallback={<PageSuspenseLoader />}>
      <Routes>
        <Route element={<AppLayout isDemoMode={isDemoMode} />}>
          <Route path="/" element={<Home />} />
          <Route path="/flights" element={<Flights />} />
          <Route path="/flights/:id" element={<FlightDetail />} />
          <Route path="/airports" element={<Airports />} />
          <Route path="/airports/:iata" element={<Airports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/404" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <SettingsProvider>
          <ToastProvider>
            <BrowserRouter>
              <MainAppContent />
            </BrowserRouter>
          </ToastProvider>
        </SettingsProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
