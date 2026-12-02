import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { DestinationCard } from '../components/ui/DestinationCard';
import { Icon } from '../components/ui/Icon';
import { ErrorState, EmptyState, LoadingState } from '../components/ui/StateViews';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import { formatINR, computeSavings } from '../lib/format';
import {
  useAllDestinationCosts,
  useCompareSelections,
  useDestinations,
  useRecordView,
  useToggleCompare,
} from '../lib/queries';
import type { Destination } from '../types/app';

const CATEGORIES = [
  { label: 'All (Tamil Nadu)', value: '' },
  { label: 'Hill Stations', value: 'Hill Stations', icon: 'landscape' },
  { label: 'Heritage & Coastal', value: 'Heritage & Coastal', icon: 'temple_hindu' },
  { label: 'Wildlife & Nature', value: 'Wildlife & Nature', icon: 'forest' },
  { label: 'Temple Trails', value: 'Temple Trails', icon: 'account_balance' },
];

const BUDGET_FILTERS = [
  { label: 'Under ₹5,000', max: 5000 },
  { label: 'Under ₹10,000', max: 10000 },
  { label: 'Under ₹15,000', max: 15000 },
];

const DURATION_FILTERS = [
  { label: '2-3 Days', min: 2, max: 3 },
  { label: '3-4 Days', min: 3, max: 4 },
];

const WEATHER_FILTERS = [
  { label: 'Pleasant (16°-26°C)', min: 16, max: 26 },
  { label: 'Cool (< 20°C)', min: 0, max: 19 },
];

interface DetailsDrawerProps {
  destination: Destination;
  costMap: Record<string, number>;
  costs: Array<{ label: string; amount_per_person: number }>;
  onClose: () => void;
  onAddToCompare: () => void;
  compareAdded: boolean;
  compareDisabled: boolean;
  onPlan: () => void;
}

const DetailsDrawer: React.FC<DetailsDrawerProps> = ({
  destination: dest,
  costMap,
  costs,
  onClose,
  onAddToCompare,
  compareAdded,
  compareDisabled,
  onPlan,
}) => (
  <div className="fixed inset-0 z-50 flex justify-end">
    <div className="fixed inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />
    <aside
      role="dialog"
      aria-modal="true"
      aria-label={`Details for ${dest.name}`}
      className="relative z-10 flex h-full w-full max-w-sm flex-col overflow-y-auto bg-white shadow-elevated"
    >
      <div className="relative h-52 w-full overflow-hidden bg-surface-neutral">
        <img
          src={dest.image_url}
          alt={dest.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <button
          type="button"
          aria-label="Close details"
          onClick={onClose}
          className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white hover:bg-black/70"
        >
          <Icon name="close" size={18} />
        </button>
        <div className="absolute bottom-3 left-4 text-white">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
            {dest.district}
          </div>
          <h2 className="font-heading text-xl font-bold">{dest.name}</h2>
          <p className="text-xs text-white/80">{dest.tagline}</p>
        </div>
      </div>

      <div className="flex-1 space-y-5 p-5">
        {/* Stats row */}
        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div className="rounded-control bg-surface-neutral p-2">
            <Icon name="thermostat" size={16} className="mx-auto text-brand-dark" />
            <div className="mt-1 font-bold">{dest.temp_c}°C</div>
            <div className="text-ink-muted">{dest.weather_label}</div>
          </div>
          <div className="rounded-control bg-surface-neutral p-2">
            <Icon name="schedule" size={16} className="mx-auto text-brand-dark" />
            <div className="mt-1 font-bold">{dest.travel_hours} hrs</div>
            <div className="text-ink-muted">From Salem*</div>
          </div>
          <div className="rounded-control bg-surface-neutral p-2">
            <Icon name="nights_stay" size={16} className="mx-auto text-brand-dark" />
            <div className="mt-1 font-bold">{dest.days}D/{dest.nights}N</div>
            <div className="text-ink-muted">Suggested</div>
          </div>
        </div>

        {/* Key facts */}
        <div className="space-y-2.5 text-sm">
          {[
            { label: 'Ideal For', value: dest.ideal_for, icon: 'favorite' },
            { label: 'Route', value: dest.route, icon: 'route' },
            { label: 'Permits', value: dest.permits, icon: 'badge' },
            { label: 'Must-Try Food', value: dest.food, icon: 'restaurant' },
          ].map(({ label, value, icon }) => (
            <div key={label} className="flex gap-2">
              <Icon name={icon} size={16} className="mt-0.5 shrink-0 text-brand-emerald" />
              <div>
                <span className="font-semibold text-ink">{label}: </span>
                <span className="text-ink-muted">{value}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Cost breakdown */}
        <div className="rounded-control border border-surface-border bg-surface-subtle p-3">
          <div className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-muted">
            Estimated Costs (Per Person from Salem)
          </div>
          <div className="space-y-1.5">
            {costs.map((c) => (
              <div key={c.label} className="flex justify-between text-xs">
                <span className="text-ink-muted">{c.label}</span>
                <span className="font-semibold text-ink">{formatINR(c.amount_per_person)}</span>
              </div>
            ))}
            <div className="border-t border-surface-border pt-1.5 flex justify-between text-xs font-bold">
              <span>Total (per person)</span>
              <span className="text-brand-dark">{formatINR(costMap[dest.id] ?? 0)}</span>
            </div>
          </div>
          <p className="mt-2 text-[10px] text-ink-subtle">
            *Sample estimates via TNSTC/SETC. Actual fares may vary.
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5">
          {dest.tags.map((t) => (
            <Chip key={t} variant="mint" size="xs">{t}</Chip>
          ))}
        </div>

        {/* Actions */}
        <div className="space-y-2">
          <Button
            fullWidth
            variant={compareAdded ? 'mint' : 'primary'}
            leftIcon={compareAdded ? 'check' : 'add'}
            disabled={!compareAdded && compareDisabled}
            onClick={onAddToCompare}
          >
            {compareAdded ? 'Added to Comparison' : compareDisabled ? 'Max 3 Selected' : 'Add to Plan'}
          </Button>
          <Button fullWidth variant="secondary" leftIcon="map" onClick={onPlan}>
            Plan This Trip
          </Button>
        </div>
      </div>
    </aside>
  </div>
);

export const ExplorePage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [searchText, setSearchText] = React.useState(searchParams.get('q') ?? '');
  const [activeCategory, setActiveCategory] = useState(searchParams.get('cat') ?? '');
  const [activeBudget, setActiveBudget] = useState<number | null>(
    searchParams.get('budget') ? Number(searchParams.get('budget')) : null,
  );
  const [activeWeather, setActiveWeather] = useState<{ min: number; max: number } | null>(null);
  const [activeDuration, setActiveDuration] = useState<{ min: number; max: number } | null>(null);
  const [drawerDest, setDrawerDest] = useState<Destination | null>(null);

  const destsQuery = useDestinations();
  const costsQuery = useAllDestinationCosts();
  const compareQuery = useCompareSelections();
  const toggleCompare = useToggleCompare();
  const recordView = useRecordView();

  const costMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cost of costsQuery.data ?? []) {
      map[cost.destination_id] = (map[cost.destination_id] ?? 0) + cost.amount_per_person;
    }
    return map;
  }, [costsQuery.data]);

  const costsForDest = (destId: string) =>
    (costsQuery.data ?? []).filter((c) => c.destination_id === destId);

  const destinations = destsQuery.data ?? [];
  const compareIds = new Set(compareQuery.data ?? []);

  const filtered = useMemo(() => {
    return destinations.filter((d) => {
      if (searchText && !d.name.toLowerCase().includes(searchText.toLowerCase()) &&
          !d.district.toLowerCase().includes(searchText.toLowerCase()) &&
          !d.tagline.toLowerCase().includes(searchText.toLowerCase())) return false;
      if (activeCategory && d.category !== activeCategory) return false;
      if (activeBudget && (costMap[d.id] ?? 0) > activeBudget) return false;
      if (activeWeather && (d.temp_c < activeWeather.min || d.temp_c > activeWeather.max)) return false;
      if (activeDuration && (d.days < activeDuration.min || d.days > activeDuration.max)) return false;
      return true;
    });
  }, [destinations, searchText, activeCategory, activeBudget, activeWeather, activeDuration, costMap]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { '': destinations.length };
    for (const d of destinations) {
      counts[d.category] = (counts[d.category] ?? 0) + 1;
    }
    return counts;
  }, [destinations]);

  const compareDestinations = useMemo(
    () => destinations.filter((d) => compareIds.has(d.id)),
    [destinations, compareIds],
  );

  const handleToggleCompare = (dest: Destination) => {
    if (!user) {
      showToast('Sign in to compare destinations', 'info');
      return;
    }
    const adding = !compareIds.has(dest.id);
    if (adding && compareIds.size >= 3) {
      showToast('Maximum 3 destinations. Remove one first.', 'warning');
      return;
    }
    toggleCompare.mutate(
      { userId: user.id, destinationId: dest.id, adding },
      {
        onSuccess: () =>
          showToast(adding ? `${dest.name} added` : `${dest.name} removed`, 'success'),
        onError: (e) => showToast(e.message, 'error'),
      },
    );
  };

  const handleViewDetails = (dest: Destination) => {
    if (user) recordView.mutate({ userId: user.id, destinationId: dest.id });
    setDrawerDest(dest);
  };

  if (destsQuery.isLoading) return <LoadingState label="Loading Tamil Nadu destinations..." cards={6} />;
  if (destsQuery.isError) return <ErrorState message={destsQuery.error.message} onRetry={() => void destsQuery.refetch()} />;

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-3xl font-extrabold text-ink">
        Explore Tamil Nadu Destinations
      </h1>

      {/* Filters */}
      <div className="space-y-3 rounded-card border border-surface-border bg-white p-4 shadow-card">
        {/* Search */}
        <div className="relative">
          <label htmlFor="explore-search" className="sr-only">Search destinations</label>
          <Icon
            name="search"
            size={18}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <input
            id="explore-search"
            type="search"
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              const p = new URLSearchParams(searchParams);
              if (e.target.value) p.set('q', e.target.value); else p.delete('q');
              setSearchParams(p, { replace: true });
            }}
            placeholder="Search by destination, e.g. Ooty, Kodaikanal, temple trails..."
            className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:bg-white focus:ring-2 focus:ring-brand-emerald/30"
          />
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Destination category">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.value}
              onClick={() => setActiveCategory(cat.value)}
              className={`flex items-center gap-1.5 rounded-chip px-3 py-1.5 text-xs font-bold transition-colors ${
                activeCategory === cat.value
                  ? 'bg-brand-dark text-white'
                  : 'bg-surface-neutral text-ink-muted hover:bg-gray-200'
              }`}
            >
              {cat.icon && <Icon name={cat.icon} size={14} />}
              {cat.label}
              <span className="rounded-full bg-white/20 px-1.5 text-[10px] font-bold">
                {categoryCounts[cat.value] ?? 0}
              </span>
            </button>
          ))}
        </div>

        {/* Budget + weather + duration */}
        <div className="flex flex-wrap items-center gap-3">
          <div>
            <div className="mb-1 text-[10px] font-bold uppercase tracking-wide text-ink-muted">
              CEILING:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BUDGET_FILTERS.map((bf) => (
                <button
                  key={bf.max}
                  type="button"
                  onClick={() => setActiveBudget(activeBudget === bf.max ? null : bf.max)}
                  className={`rounded-chip px-3 py-1 text-xs font-bold transition-colors ${
                    activeBudget === bf.max
                      ? 'bg-brand-dark text-white'
                      : 'border border-surface-border bg-white text-ink-muted hover:bg-surface-neutral'
                  }`}
                >
                  {bf.label}
                </button>
              ))}
            </div>
          </div>

          <div className="ml-auto flex flex-wrap gap-2">
            {WEATHER_FILTERS.map((wf) => (
              <button
                key={wf.label}
                type="button"
                onClick={() =>
                  setActiveWeather(
                    activeWeather?.min === wf.min ? null : { min: wf.min, max: wf.max },
                  )
                }
                className={`flex items-center gap-1 rounded-chip px-3 py-1 text-xs font-bold transition-colors ${
                  activeWeather?.min === wf.min
                    ? 'bg-brand-dark text-white'
                    : 'border border-surface-border bg-white text-ink-muted hover:bg-surface-neutral'
                }`}
              >
                <Icon name="wb_sunny" size={14} />
                {wf.label}
              </button>
            ))}
            {DURATION_FILTERS.map((df) => (
              <button
                key={df.label}
                type="button"
                onClick={() =>
                  setActiveDuration(
                    activeDuration?.min === df.min ? null : { min: df.min, max: df.max },
                  )
                }
                className={`flex items-center gap-1 rounded-chip px-3 py-1 text-xs font-bold transition-colors ${
                  activeDuration?.min === df.min
                    ? 'bg-brand-dark text-white'
                    : 'border border-surface-border bg-white text-ink-muted hover:bg-surface-neutral'
                }`}
              >
                <Icon name="calendar_month" size={14} />
                {df.label}
              </button>
            ))}
          </div>

          {activeBudget && (
            <div className="flex items-center gap-2 text-xs font-semibold text-brand-dark">
              <span>Max Budget: {formatINR(activeBudget)}</span>
              <div className="h-1 w-20 overflow-hidden rounded-full bg-surface-neutral">
                <div
                  className="h-full rounded-full bg-brand-gradient"
                  style={{ width: `${Math.min(100, (activeBudget / 15000) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState
          icon="travel_explore"
          title="No destinations match your filters"
          description="Try widening the budget, changing the category, or clearing the search."
          actionLabel="Clear filters"
          onAction={() => {
            setSearchText('');
            setActiveCategory('');
            setActiveBudget(null);
            setActiveWeather(null);
            setActiveDuration(null);
          }}
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((dest) => (
            <DestinationCard
              key={dest.id}
              destination={dest}
              totalCost={costMap[dest.id] ?? 0}
              variant="explore"
              isAddedToCompare={compareIds.has(dest.id)}
              compareDisabled={compareIds.size >= 3 && !compareIds.has(dest.id)}
              onViewDetails={handleViewDetails}
              onToggleCompare={handleToggleCompare}
            />
          ))}
        </div>
      )}

      {/* Quick Comparison Panel */}
      {compareDestinations.length > 0 && (
        <section
          aria-labelledby="quick-compare-heading"
          className="rounded-card border border-surface-border bg-white shadow-card overflow-hidden"
        >
          <div className="flex items-center justify-between gap-2 border-b border-surface-border px-5 py-3">
            <h2 id="quick-compare-heading" className="flex items-center gap-2 font-heading text-sm font-bold text-ink">
              <Icon name="compare_arrows" size={18} className="text-brand-emerald" />
              Quick Comparison
              <span className="text-xs font-normal text-ink-muted">Tamil Nadu Hill Stations</span>
            </h2>
            <Chip variant="mint" size="xs">{compareDestinations.length} Selected</Chip>
          </div>

          {/* Active inspector: show first selected */}
          {(() => {
            const inspector = compareDestinations[0];
            const inspectorCosts = costsForDest(inspector.id);
            const inspectorTotal = costMap[inspector.id] ?? 0;
            return (
              <div className="p-5">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                    Active Inspector
                  </div>
                  <span className="text-xs font-bold text-brand-dark">
                    {formatINR(inspectorTotal)}
                    <span className="ml-1 font-normal text-ink-muted">/ person</span>
                  </span>
                </div>
                <div className="font-heading text-base font-bold text-ink">{inspector.name}</div>
                <div className="text-xs text-ink-muted">{inspector.tagline}</div>
                <div className="mt-3 text-xs font-semibold text-ink-muted">Cost Breakdown:</div>
                <div className="mt-2 space-y-1">
                  {inspectorCosts.map((c) => (
                    <div key={c.id} className="flex justify-between text-xs">
                      <span className="text-ink-muted">{c.label}</span>
                      <span className="font-semibold">{formatINR(c.amount_per_person)}</span>
                    </div>
                  ))}
                </div>

                {/* Side-by-side table */}
                {compareDestinations.length > 1 && (
                  <div className="mt-4 rounded-control border border-surface-border">
                    <div className="grid grid-cols-3 border-b border-surface-border bg-surface-subtle px-3 py-2 text-[10px] font-bold uppercase tracking-wide text-ink-muted">
                      <span>Destination</span>
                      <span>Est. Total</span>
                      <span>Savings</span>
                    </div>
                    {compareDestinations.map((d) => {
                      const total = costMap[d.id] ?? 0;
                      const savings = computeSavings(activeBudget ?? 10000, total);
                      return (
                        <div
                          key={d.id}
                          className="grid grid-cols-3 border-b border-surface-border/60 px-3 py-2 text-xs last:border-0"
                        >
                          <span className="flex items-center gap-1.5 font-semibold text-ink">
                            <span className="h-2 w-2 rounded-full bg-brand-emerald" />
                            {d.name}
                          </span>
                          <span className="font-bold text-ink">{formatINR(total)}</span>
                          <span className={savings >= 0 ? 'font-semibold text-brand-dark' : 'font-semibold text-amber-700'}>
                            {savings >= 0 ? `Save ${formatINR(savings)}` : `Over ${formatINR(Math.abs(savings))}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Planner staging + generate */}
          <div className="border-t border-surface-border bg-surface-subtle px-5 py-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <div>
                <div className="font-heading text-sm font-bold text-ink">Planner Staging</div>
                <div className="text-xs text-ink-muted">
                  Plan custom timings, temple darshan slots, and hill cottage reservations.
                </div>
              </div>
              <Chip variant="mint" size="xs">{compareDestinations.length} Added</Chip>
            </div>
            <Button
              fullWidth
              leftIcon="auto_awesome"
              onClick={() => navigate('/compare')}
            >
              Generate Final Itinerary
            </Button>
          </div>
        </section>
      )}

      {/* Details drawer */}
      {drawerDest && (
        <DetailsDrawer
          destination={drawerDest}
          costMap={costMap}
          costs={costsForDest(drawerDest.id)}
          onClose={() => setDrawerDest(null)}
          onAddToCompare={() => {
            handleToggleCompare(drawerDest);
            setDrawerDest(null);
          }}
          compareAdded={compareIds.has(drawerDest.id)}
          compareDisabled={compareIds.size >= 3 && !compareIds.has(drawerDest.id)}
          onPlan={() => {
            setDrawerDest(null);
            navigate(`/plan?dest=${drawerDest.slug}`);
          }}
        />
      )}
    </div>
  );
};
