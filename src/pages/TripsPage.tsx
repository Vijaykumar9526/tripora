import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Icon } from '../components/ui/Icon';
import { ComingSoonBadge, EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';
import { useToast } from '../components/ui/Toast';
import { TripCard } from '../components/ui/TripCard';
import { buildMockTrips, computeTripCounts } from '../lib/dataHelpers';
import { computeCurrentTripDay, computeDaysAndNights, deriveTripPhase, formatDateRange, getKolkataTodayISO } from '../lib/format';
import { useAllDestinationCosts, useDestinations, useTrips, useUpdateTripStatus } from '../lib/queries';
import { isSupabaseConfigured } from '../lib/supabase';
type TripPhase = 'active' | 'upcoming' | 'completed' | 'draft';

type TabKey = 'all' | TripPhase;

export const TripsPage: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [tab, setTab] = useState<TabKey>('all');
  const [search, setSearch] = useState('');

  const destsQuery = useDestinations();
  const costsQuery = useAllDestinationCosts();
  const tripsQuery = useTrips();
  const updateStatus = useUpdateTripStatus();

  const destinations = destsQuery.data ?? [];
  const rawTrips = isSupabaseConfigured ? (tripsQuery.data ?? []) : buildMockTrips(destinations);
  const today = getKolkataTodayISO();

  const costMap = useMemo(() => {
    const m: Record<string, number> = {};
    for (const c of costsQuery.data ?? []) {
      m[c.destination_id] = (m[c.destination_id] ?? 0) + c.amount_per_person;
    }
    return m;
  }, [costsQuery.data]);

  const counts = useMemo(() => computeTripCounts(rawTrips), [rawTrips]);

  const activeTrip = rawTrips.find(
    (t) => deriveTripPhase(t.status, t.start_date, t.end_date, today) === 'active',
  );
  const activeDest = destinations.find((d) => d.id === activeTrip?.destination_id);

  const filteredTrips = useMemo(() => {
    return rawTrips.filter((t) => {
      if (t.status === 'cancelled') return false;
      const phase = deriveTripPhase(t.status, t.start_date, t.end_date, today);
      if (tab !== 'all' && phase !== tab) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        const d = destinations.find((dest) => dest.id === t.destination_id);
        if (!t.title.toLowerCase().includes(q) && !d?.name.toLowerCase().includes(q)) return false;
      }
      return true;
    });
  }, [rawTrips, tab, search, destinations, today]);

  if (tripsQuery.isLoading && isSupabaseConfigured) {
    return <LoadingState label="Loading your trips..." cards={3} />;
  }
  if (tripsQuery.isError) {
    return <ErrorState message={tripsQuery.error.message} onRetry={() => void tripsQuery.refetch()} />;
  }

  const tabs: { key: TabKey; label: string; count: number }[] = [
    { key: 'all', label: 'All Trips', count: counts.all },
    { key: 'active', label: 'Active / Live', count: counts.active },
    { key: 'upcoming', label: 'Upcoming', count: counts.upcoming },
    { key: 'completed', label: 'Completed', count: counts.completed },
    { key: 'draft', label: 'Draft', count: counts.draft },
  ];

  const handleFinalize = (tripId: string) => {
    if (!isSupabaseConfigured) {
      showToast('Demo mode: connect Supabase to finalize trips', 'info');
      return;
    }
    updateStatus.mutate(
      { id: tripId, status: 'confirmed' },
      {
        onSuccess: () => showToast('Trip confirmed!', 'success'),
        onError: (e) => showToast(e.message, 'error'),
      },
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">My Trips</h1>

      {/* Active Trip Banner */}
      {activeTrip && activeDest && (
        <section className="rounded-card border border-brand-mint bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Chip variant="mint" size="xs">
                  ● HAPPENING NOW • DAY {computeCurrentTripDay(activeTrip.start_date)} of{' '}
                  {computeDaysAndNights(activeTrip.start_date, activeTrip.end_date).days}
                </Chip>
                <span className="text-xs text-ink-muted">{activeTrip.travellers} Travellers</span>
              </div>
              <h2 className="font-heading text-xl font-extrabold text-ink">{activeTrip.title}</h2>
              <p className="text-xs text-ink-muted">
                {formatDateRange(activeTrip.start_date, activeTrip.end_date)} • {activeDest.tagline}
              </p>
            </div>

            <div className="flex flex-col gap-2 sm:items-end">
              <Button rightIcon="arrow_forward" onClick={() => navigate(`/trips/${activeTrip.id}/live`)}>
                Open Live Radar
              </Button>
              <button
                type="button"
                onClick={() => navigate(`/trips/${activeTrip.id}/summary`)}
                className="text-xs font-bold text-brand-deep hover:underline"
              >
                View Full Itinerary
              </button>
              <div className="flex items-center gap-1.5 text-xs text-ink-muted">
                <Icon name="qr_code_2" size={14} />
                <span>Emergency Passes</span>
                <ComingSoonBadge />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Tabs + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={`rounded-chip px-3.5 py-2 text-xs font-bold transition-colors ${
                tab === t.key
                  ? 'bg-brand-dark text-white'
                  : 'bg-white text-ink-muted border border-surface-border hover:bg-surface-neutral'
              }`}
            >
              {t.label} <span className="ml-1 opacity-75">{t.count}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Icon name="search" size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            placeholder="Search destination or trip..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-10 w-full rounded-control border border-surface-border bg-white pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted focus:ring-2 focus:ring-brand-emerald/30"
          />
        </div>
      </div>

      {/* Trip Cards Grid */}
      {filteredTrips.length === 0 ? (
        <EmptyState
          icon="luggage"
          title="No trips in this view"
          description="Plan a new Tamil Nadu trip or switch tabs to see your other itineraries."
          actionLabel="Plan New Trip"
          onAction={() => navigate('/plan')}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTrips.map((trip) => {
            const dest = destinations.find((d) => d.id === trip.destination_id);
            if (!dest) return null;
            return (
              <TripCard
                key={trip.id}
                trip={{ ...trip, destination: dest }}
                estimatedCostPerPerson={costMap[dest.id] ?? 0}
                onOpenSummary={(t) => navigate(`/trips/${t.id}/summary`)}
                onFinalizeDraft={(t) => handleFinalize(t.id)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};
