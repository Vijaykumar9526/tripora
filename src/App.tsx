import React, { Suspense } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { AppShell } from './components/layout/AppShell';
import { ToastProvider, useToast } from './components/ui/Toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { buildMockTrips, getActiveOrNextTrip, MOCK_PROFILE } from './lib/dataHelpers';
import {
  useDestinations,
  useTrips,
} from './lib/queries';
import { isSupabaseConfigured, supabase } from './lib/supabase';
import { deriveTripPhase, getKolkataTodayISO } from './lib/format';
import { ComparePage } from './pages/ComparePage';
import { DashboardPage } from './pages/DashboardPage';
import { DevImageReviewPage } from './pages/DevImageReviewPage';
import { ExplorePage } from './pages/ExplorePage';
import { LiveTrackingPage } from './pages/LiveTrackingPage';
import { LoginPage } from './pages/LoginPage';
import { PlanPage } from './pages/PlanPage';
import { TripSummaryPage } from './pages/TripSummaryPage';
import { TripsPage } from './pages/TripsPage';

const DestinationDetailsPage = React.lazy(() => import('./pages/DestinationDetailsPage'));

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 60_000, retry: 1 } },
});

const AuthenticatedApp: React.FC = () => {
  const { profile, signOut } = useAuth();
  const { showToast } = useToast();
  const [loadingSample, setLoadingSample] = React.useState(false);

  const destsQuery = useDestinations();
  const tripsQuery = useTrips();
  const destinations = destsQuery.data ?? [];
  const rawTrips = isSupabaseConfigured ? (tripsQuery.data ?? []) : buildMockTrips(destinations);

  const today = getKolkataTodayISO();
  const hasLiveTrip = rawTrips.some(
    (t) =>
      t.status === 'confirmed' &&
      deriveTripPhase(t.status, t.start_date, t.end_date, today) === 'active',
  );
  const activeOrNext = getActiveOrNextTrip(rawTrips);

  const handleLoadSampleData = async () => {
    if (!supabase) return;
    setLoadingSample(true);
    const { data, error } = await supabase.rpc('load_sample_data');
    setLoadingSample(false);
    if (error) { showToast(error.message, 'error'); return; }
    const result = data as { seeded?: boolean; message?: string } | null;
    showToast(result?.message ?? 'Sample data loaded.', result?.seeded ? 'success' : 'info');
    void queryClient.invalidateQueries();
  };

  return (
    <AppShell
      profile={isSupabaseConfigured ? profile : MOCK_PROFILE}
      destinations={destinations}
      trips={rawTrips}
      hasLiveTrip={hasLiveTrip}
      defaultTripId={activeOrNext?.id ?? null}
      onLoadSampleData={handleLoadSampleData}
      loadingSample={loadingSample}
      onSignOut={signOut}
    >
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/explore" element={<ExplorePage />} />
        <Route
          path="/destinations/:slug"
          element={
            <Suspense fallback={<div className="p-8 text-sm text-ink-muted">Loading destination...</div>}>
              <DestinationDetailsPage />
            </Suspense>
          }
        />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/plan" element={<PlanPage />} />
        <Route path="/trips" element={<TripsPage />} />
        <Route path="/trips/summary" element={<TripSummaryPage />} />
        <Route path="/trips/:id/summary" element={<TripSummaryPage />} />
        <Route path="/trips/live" element={<LiveTrackingPage />} />
        <Route path="/trips/:id/live" element={<LiveTrackingPage />} />
        {import.meta.env.DEV && <Route path="/dev/image-review" element={<DevImageReviewPage />} />}
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </AppShell>
  );
};

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route
                path="/share/:token"
                element={
                  <div className="mx-auto max-w-5xl p-6">
                    <TripSummaryPage sharedMode />
                  </div>
                }
              />
              <Route
                path="/*"
                element={
                  <ProtectedRoute>
                    <AuthenticatedApp />
                  </ProtectedRoute>
                }
              />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
