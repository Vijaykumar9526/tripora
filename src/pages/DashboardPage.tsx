import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { BudgetBar } from '../components/ui/BudgetBar';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { DestinationCard } from '../components/ui/DestinationCard';
import { Icon } from '../components/ui/Icon';
import { ErrorState, LoadingState } from '../components/ui/StateViews';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import { buildMockTrips, getActiveOrNextTrip } from '../lib/dataHelpers';
import {
  formatINR,
  computeDaysAndNights,
  computeDaysUntil,
  computeCurrentTripDay,
  formatDateRange,
} from '../lib/format';
import {
  useAllDestinationCosts,
  useCompareSelections,
  useDestinations,
  useRecentlyViewed,
  useRecordView,
  useToggleCompare,
  useTrips,
} from '../lib/queries';
import { isSupabaseConfigured } from '../lib/supabase';
import type { Destination, Trip } from '../types/app';

const BUDGET_CHIPS = [10000, 20000, 35000];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { showToast } = useToast();

  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedBudget, setSelectedBudget] = React.useState<number | null>(null);

  const destsQuery = useDestinations();
  const costsQuery = useAllDestinationCosts();
  const tripsQuery = useTrips();
  const recentQuery = useRecentlyViewed(3);
  const compareQuery = useCompareSelections();

  const toggleCompare = useToggleCompare();
  const recordView = useRecordView();

  // Cost map: destinationId → total per person
  const costMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cost of costsQuery.data ?? []) {
      map[cost.destination_id] = (map[cost.destination_id] ?? 0) + cost.amount_per_person;
    }
    return map;
  }, [costsQuery.data]);

  const destinations = destsQuery.data ?? [];

  // Use mock trips when Supabase not configured, real trips otherwise
  const rawTrips: Trip[] = isSupabaseConfigured
    ? (tripsQuery.data ?? [])
    : buildMockTrips(destinations);

  const activeTrip = getActiveOrNextTrip(rawTrips);
  const activeDest = destinations.find((d) => d.id === activeTrip?.destination_id);
  const activeCost = activeDest ? (costMap[activeDest.id] ?? 0) : 0;
  const { nights: activeTotalNights } = activeDest
    ? computeDaysAndNights(activeTrip?.start_date ?? '', activeTrip?.end_date ?? '')
    : { nights: 0 };

  const popularDests = useMemo(
    () =>
      [...destinations]
        .sort((a, b) => b.rating - a.rating)
        .filter((d) => !['yercaud', 'ooty', 'kodaikanal'].includes(d.slug))
        .slice(0, 3),
    [destinations],
  );

  const recentDests = useMemo(() => {
    const ids = recentQuery.data ?? [];
    return ids
      .map((id) => destinations.find((d) => d.id === id))
      .filter(Boolean) as Destination[];
  }, [destinations, recentQuery.data]);

  const compareIds = new Set(compareQuery.data ?? []);

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedBudget) params.set('budget', String(selectedBudget));
    navigate('/explore?' + params.toString());
  };

  const handleViewDetails = (dest: Destination) => {
    if (user) {
      recordView.mutate({ userId: user.id, destinationId: dest.id });
    }
    navigate(`/explore?q=${encodeURIComponent(dest.name)}`);
  };

  const handleToggleCompare = (dest: Destination) => {
    if (!user) {
      showToast('Sign in to add destinations to compare', 'info');
      return;
    }
    const adding = !compareIds.has(dest.id);
    if (adding && compareIds.size >= 3) {
      showToast('Maximum 3 destinations in comparison. Remove one first.', 'warning');
      return;
    }
    toggleCompare.mutate(
      { userId: user.id, destinationId: dest.id, adding },
      {
        onSuccess: () =>
          showToast(
            adding ? `${dest.name} added to comparison` : `${dest.name} removed from comparison`,
            'success',
          ),
        onError: (e) => showToast(e.message, 'error'),
      },
    );
  };

  if (destsQuery.isLoading) {
    return <LoadingState label="Loading Tamil Nadu destinations..." cards={3} />;
  }
  if (destsQuery.isError) {
    return (
      <ErrorState
        message={destsQuery.error.message}
        onRetry={() => void destsQuery.refetch()}
      />
    );
  }

  const firstName = profile?.full_name?.split(' ')[0] ?? 'Traveller';
  const greeting = `Welcome back, ${firstName}`;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xl font-semibold text-ink-muted">
            <span>{greeting}</span>
            <span>👋</span>
          </div>
          <h1 className="font-heading text-3xl font-extrabold text-ink md:text-4xl">
            Where do you want to go next in{' '}
            <span className="text-brand-emerald">Tamil Nadu?</span>
          </h1>
        </div>
        <Button leftIcon="add_circle" onClick={() => navigate('/plan')} size="lg">
          Plan New Trip
        </Button>
      </div>

      {/* Quick Search */}
      <section
        aria-label="Quick search"
        className="rounded-card border border-surface-border bg-white p-4 shadow-card md:p-5"
      >
        <div className="flex flex-wrap gap-3">
          {/* Destination input */}
          <div className="relative min-w-[180px] flex-1">
            <label htmlFor="qs-dest" className="sr-only">Destination</label>
            <Icon
              name="location_on"
              size={18}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
            />
            <input
              id="qs-dest"
              type="search"
              placeholder="E.g. Ooty, Kodaikanal, Madurai..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:bg-white focus:ring-2 focus:ring-brand-emerald/30"
            />
          </div>

          {/* Budget chips */}
          <div className="flex items-center gap-2 flex-wrap">
            {BUDGET_CHIPS.map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSelectedBudget(selectedBudget === b ? null : b)}
                className={`rounded-chip px-3 py-2 text-xs font-bold transition-colors ${
                  selectedBudget === b
                    ? 'bg-brand-dark text-white'
                    : 'bg-surface-neutral text-ink-muted hover:bg-gray-200'
                }`}
              >
                {formatINR(b).replace('₹', '₹')}
              </button>
            ))}
          </div>

          <Button leftIcon="search" onClick={handleSearch} size="md">
            Search Trips
          </Button>
        </div>
      </section>

      {/* Active / Upcoming Trip */}
      {activeTrip && activeDest && (
        <section aria-labelledby="upcoming-heading">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2
              id="upcoming-heading"
              className="flex items-center gap-2 font-heading text-lg font-bold text-ink"
            >
              <Icon name="flight" size={20} className="text-brand-emerald" />
              Upcoming Confirmed Trip
            </h2>
            <Chip variant="mint" size="sm">
              1 Confirmed
            </Chip>
          </div>

          <div className="rounded-card border border-surface-border bg-white p-5 shadow-card">
            <div className="flex flex-wrap items-start gap-4">
              <img
                src={activeDest.image_url}
                alt={activeDest.name}
                className="h-20 w-28 rounded-control object-cover"
              />
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-brand-emerald">
                  <span>CONFIRMED ITINERARY</span>
                  <span className="text-ink-muted">•</span>
                  <span className="text-ink-muted">
                    {activeTrip.status === 'confirmed' &&
                    computeDaysUntil(activeTrip.start_date) > 0
                      ? `Departs in ${computeDaysUntil(activeTrip.start_date)} days`
                      : `DAY ${computeCurrentTripDay(activeTrip.start_date)} of ${activeTotalNights + 1}`}
                  </span>
                </div>
                <h3 className="mt-1 font-heading text-xl font-bold text-ink">
                  {activeTrip.title}
                </h3>
                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-muted">
                  <span className="flex items-center gap-1">
                    <Icon name="calendar_today" size={14} />
                    {formatDateRange(activeTrip.start_date, activeTrip.end_date)}
                  </span>
                  <span>• {activeTotalNights} Nights</span>
                  <span>• {activeTrip.travellers} Travellers</span>
                  {activeDest.tags[0] && <Chip variant="mint" size="xs">{activeDest.tags[0]}</Chip>}
                </div>
              </div>

              <div className="w-full md:w-64">
                <BudgetBar
                  costPerPerson={activeCost}
                  budgetPerPerson={activeTrip.budget_per_person}
                  travellers={activeTrip.travellers}
                  rightAction={
                    <button
                      type="button"
                      onClick={() => navigate(`/trips/${activeTrip.id}/summary`)}
                      className="text-xs font-bold text-brand-deep hover:underline"
                    >
                      View Itinerary &gt;
                    </button>
                  }
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Popular Destinations */}
      <section aria-labelledby="popular-heading">
        <div className="mb-4 flex items-center justify-between gap-2">
          <h2 id="popular-heading" className="flex items-center gap-2 font-heading text-xl font-bold text-ink">
            <Icon name="trending_up" size={22} className="text-brand-emerald" />
            Popular Destinations in Tamil Nadu
          </h2>
          <button
            type="button"
            onClick={() => navigate('/explore')}
            className="text-xs font-bold text-brand-deep hover:underline"
          >
            See all &gt;
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {popularDests.map((dest) => (
            <DestinationCard
              key={dest.id}
              destination={dest}
              totalCost={costMap[dest.id] ?? 0}
              variant="popular"
              isAddedToCompare={compareIds.has(dest.id)}
              compareDisabled={compareIds.size >= 3 && !compareIds.has(dest.id)}
              onViewDetails={handleViewDetails}
              onToggleCompare={handleToggleCompare}
            />
          ))}
        </div>
      </section>

      {/* Recently Viewed */}
      {recentDests.length > 0 && (
        <section aria-labelledby="recent-heading">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 id="recent-heading" className="flex items-center gap-2 font-heading text-lg font-bold text-ink">
              <Icon name="history" size={20} className="text-brand-emerald" />
              Recently Viewed
            </h2>
            <span className="text-xs text-ink-muted">Auto-saved to history</span>
          </div>

          <div className="flex flex-wrap gap-3">
            {recentDests.map((dest) => (
              <button
                key={dest.id}
                type="button"
                onClick={() => handleViewDetails(dest)}
                className="flex items-center gap-3 rounded-card border border-surface-border bg-white p-3 shadow-card hover:shadow-elevated transition-shadow"
              >
                <img
                  src={dest.image_url}
                  alt={dest.name}
                  className="h-12 w-16 rounded-control object-cover"
                />
                <div className="text-left">
                  <div className="font-heading text-sm font-bold text-ink">{dest.name}</div>
                  <div className="text-xs text-ink-muted">
                    {dest.days} Days • {formatINR(costMap[dest.id] ?? 0)} avg
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Budget note */}
      {!isSupabaseConfigured && (
        <div className="rounded-control border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          <strong>Demo mode:</strong> Add your Supabase credentials to <code>.env</code> and reload, then use "Load sample data" from the profile menu to see your personal trips.
        </div>
      )}

      {/* Budget chips reference */}
      <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
        <span className="font-semibold">Quick budgets:</span>
        {[5000, 10000, 15000].map((b) => (
          <button
            key={b}
            type="button"
            onClick={() => navigate(`/explore?budget=${b}`)}
            className="rounded-chip bg-surface-neutral px-2.5 py-1 font-semibold hover:bg-brand-mint-soft hover:text-brand-dark"
          >
            {formatINR(b)}
          </button>
        ))}
        <button
          type="button"
          onClick={() => navigate('/explore')}
          className="rounded-chip bg-surface-neutral px-2.5 py-1 font-semibold hover:bg-brand-mint-soft hover:text-brand-dark"
        >
          Custom
        </button>
        <span className="ml-2 text-ink-subtle">All prices per person • Estimated</span>
      </div>
    </div>
  );
};
