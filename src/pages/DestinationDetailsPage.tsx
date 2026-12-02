import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { DestinationMap } from '../components/places/DestinationMap';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Icon } from '../components/ui/Icon';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import {
  useAddPlaceToTrip,
  useDestination,
  useSavedDestinations,
  useToggleSaved,
  type Place,
  type PlaceType,
} from '../lib/destinationDetailsQueries';
import { formatINR, getKolkataTodayISO } from '../lib/format';
import { useCompareSelections, useCreateTrip, useToggleCompare, useTrips } from '../lib/queries';
import { isSupabaseConfigured } from '../lib/supabase';

const PLACEHOLDER_IMG = '/images/destinations/ooty.jpg';

const addToTripSchema = z.object({
  mode: z.enum(['existing', 'new']),
  existingTripId: z.string().optional(),
  day: z.number().min(1, 'Day must be at least 1').max(14, 'Max 14 days'),
  travellers: z.number().min(1, 'At least 1 traveller').max(20, 'Max 20 travellers'),
}).refine((v) => v.mode === 'new' || (v.existingTripId && v.existingTripId.length > 0), {
  message: 'Please select an existing trip',
  path: ['existingTripId'],
});

type AddToTripForm = z.infer<typeof addToTripSchema>;

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'places', label: 'Places to Visit' },
  { id: 'map', label: 'Map' },
  { id: 'reach', label: 'How to Reach' },
  { id: 'stay-food', label: 'Stay and Food' },
  { id: 'tips', label: 'Tips' },
];

const PLACE_TYPES: { label: string; value: 'all' | PlaceType }[] = [
  { label: 'All', value: 'all' },
  { label: 'Viewpoint', value: 'viewpoint' },
  { label: 'Temple', value: 'temple' },
  { label: 'Lake', value: 'lake' },
  { label: 'Garden', value: 'garden' },
  { label: 'Falls', value: 'falls' },
  { label: 'Museum', value: 'museum' },
  { label: 'Beach', value: 'beach' },
  { label: 'Fort', value: 'fort' },
];

export const DestinationDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { showToast } = useToast();

  const destQuery = useDestination(slug);
  const savedQuery = useSavedDestinations(user?.id);
  const toggleSaved = useToggleSaved();
  const compareQuery = useCompareSelections();
  const toggleCompare = useToggleCompare();
  const tripsQuery = useTrips();
  const createTrip = useCreateTrip();
  const addPlaceToTrip = useAddPlaceToTrip();

  const [activeTab, setActiveTab] = useState('overview');
  const [typeFilter, setTypeFilter] = useState<'all' | PlaceType>('all');
  const [sortBy, setSortBy] = useState<'order' | 'duration'>('order');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [drawerPlace, setDrawerPlace] = useState<Place | null>(null);
  const [tripModalPlace, setTripModalPlace] = useState<Place | null>(null);
  const [tripModalOpen, setTripModalOpen] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<AddToTripForm>({
    resolver: zodResolver(addToTripSchema),
    defaultValues: { mode: 'existing', existingTripId: '', day: 1, travellers: 2 },
  });

  const mode = watch('mode');
  const destination = destQuery.data;
  const savedIds = new Set(savedQuery.data ?? []);
  const compareIds = new Set(compareQuery.data ?? []);
  const userTrips = tripsQuery.data ?? [];

  const filteredPlaces = useMemo(() => {
    const list = (destination?.places ?? []).filter(
      (p) => typeFilter === 'all' || p.type === typeFilter,
    );
    if (sortBy === 'duration') {
      return [...list].sort((a, b) => a.recommended_duration_minutes - b.recommended_duration_minutes);
    }
    return list;
  }, [destination?.places, typeFilter, sortBy]);

  if (destQuery.isLoading) {
    return <LoadingState label="Loading destination & places..." cards={3} />;
  }

  if (destQuery.isError) {
    return (
      <ErrorState
        message={destQuery.error.message}
        onRetry={() => void destQuery.refetch()}
      />
    );
  }

  if (!destination) {
    return (
      <EmptyState
        icon="wrong_location"
        title="Destination not found"
        description="We couldn't find that Tamil Nadu destination. It may have been moved or unpublished."
        actionLabel="Back to Explore"
        onAction={() => navigate('/explore')}
      />
    );
  }

  const isSaved = savedIds.has(destination.id);
  const isCompared = compareIds.has(destination.id);
  const stays = destination.stays_and_food.filter((s) => s.kind === 'stay').slice(0, 3);
  const foods = destination.stays_and_food.filter((s) => s.kind === 'food').slice(0, 3);

  const requireAuthOrRedirect = () => {
    if (!user) {
      showToast('Please sign in to save or add to a trip', 'info');
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!requireAuthOrRedirect() || !user) return;
    toggleSaved.mutate(
      { userId: user.id, destinationId: destination.id, saving: !isSaved },
      {
        onSuccess: () => showToast(isSaved ? 'Removed from saved' : 'Saved destination!', 'success'),
        onError: (e) => showToast(e.message, 'error'),
      },
    );
  };

  const handleCompare = () => {
    if (!requireAuthOrRedirect() || !user) return;
    if (!isCompared && compareIds.size >= 3) {
      showToast('Maximum 3 destinations in comparison.', 'warning');
      return;
    }
    toggleCompare.mutate(
      { userId: user.id, destinationId: destination.id, adding: !isCompared },
      {
        onSuccess: () => showToast(isCompared ? 'Removed from compare' : 'Added to compare', 'success'),
        onError: (e) => showToast(e.message, 'error'),
      },
    );
  };

  const openAddToTrip = (place: Place | null) => {
    if (!requireAuthOrRedirect()) return;
    setTripModalPlace(place);
    setTripModalOpen(true);
  };

  const onAddToTripSubmit = async (values: AddToTripForm) => {
    if (!user || !isSupabaseConfigured) return;
    try {
      let targetTripId = values.existingTripId ?? '';
      if (values.mode === 'new' || !targetTripId) {
        const today = getKolkataTodayISO();
        targetTripId = await createTrip.mutateAsync({
          userId: user.id,
          destinationId: destination.id,
          title: `${destination.days}-Day ${destination.name} Trip`,
          origin: 'Salem',
          start_date: today,
          end_date: today,
          travellers: values.travellers,
          crew_type: 'Friends',
          budget_per_person: destination.budget_per_person_max ?? 10000,
          preferences: ['Nature'],
          pace: 'Relaxed',
        });
      }
      if (tripModalPlace) {
        await addPlaceToTrip.mutateAsync({
          tripId: targetTripId,
          placeId: tripModalPlace.id,
          day: values.day,
        });
      }
      showToast(
        tripModalPlace
          ? `Added ${tripModalPlace.name} to Day ${values.day}!`
          : `Added ${destination.name} to your trip!`,
        'success',
      );
      setTripModalOpen(false);
    } catch (e) {
      showToast(e instanceof Error ? e.message : 'Could not update trip', 'error');
    }
  };

  const scrollToSection = (id: string) => {
    setActiveTab(id);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const day1Places = destination.places.slice(0, 2);
  const day2Places = destination.places.slice(2, 4);

  return (
    <div className="space-y-6 pb-20">
      {/* Breadcrumb & Back */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
          <Link to="/explore" className="hover:text-brand-deep hover:underline">
            Explore Destinations
          </Link>
          <span>/</span>
          <span className="text-ink">{destination.name}</span>
        </nav>
        <Button variant="secondary" size="sm" leftIcon="arrow_back" onClick={() => navigate(-1)}>
          Back
        </Button>
      </div>

      {/* Hero */}
      <section className="overflow-hidden rounded-card border border-surface-border bg-white shadow-card">
        <div className="relative h-64 w-full md:h-80">
          <img
            src={destination.image_url || PLACEHOLDER_IMG}
            alt={`${destination.name}, ${destination.district}`}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG;
            }}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4 text-white">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Chip variant="mint" size="xs">{destination.category}</Chip>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  {destination.district} District
                </span>
              </div>
              <h1 className="mt-1 font-heading text-3xl font-extrabold md:text-4xl">
                {destination.name}
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-white/90">
                {destination.short_description ?? destination.tagline}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="md" leftIcon="add_circle" onClick={() => openAddToTrip(null)}>
                Add to Trip
              </Button>
              <Button
                variant={isSaved ? 'mint' : 'secondary'}
                size="md"
                leftIcon={isSaved ? 'bookmark' : 'bookmark_border'}
                onClick={handleSave}
              >
                {isSaved ? 'Saved' : 'Save'}
              </Button>
              <Button
                variant={isCompared ? 'mint' : 'secondary'}
                size="md"
                leftIcon="compare_arrows"
                onClick={handleCompare}
              >
                {isCompared ? 'In Compare' : 'Compare'}
              </Button>
            </div>
          </div>
        </div>

        {/* Quick Facts */}
        <div className="grid grid-cols-2 gap-3 border-t border-surface-border bg-surface-subtle p-4 md:grid-cols-4">
          <div>
            <div className="text-[11px] font-semibold text-ink-muted">Best Time</div>
            <div className="font-heading text-sm font-bold text-ink">
              {destination.best_time ?? 'Oct – Mar'}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-ink-muted">From Salem</div>
            <div className="font-heading text-sm font-bold text-ink">
              {destination.distance_from_salem_km ? `${destination.distance_from_salem_km} km • ` : ''}
              {destination.travel_time_from_salem ?? 'Check locally'}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-ink-muted">Budget / Person (Est.)</div>
            <div className="font-heading text-sm font-bold text-brand-deep">
              {destination.budget_per_person_min && destination.budget_per_person_max
                ? `${formatINR(destination.budget_per_person_min)} – ${formatINR(destination.budget_per_person_max)}`
                : 'Check locally'}
            </div>
          </div>
          <div>
            <div className="text-[11px] font-semibold text-ink-muted">Ideal Duration</div>
            <div className="font-heading text-sm font-bold text-ink">
              {destination.days} Days / {destination.nights} Nights
            </div>
          </div>
        </div>
      </section>

      {/* Anchored Tabs */}
      <div
        role="tablist"
        aria-label="Destination sections"
        className="flex gap-2 overflow-x-auto pb-1"
      >
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={activeTab === t.id}
            onClick={() => scrollToSection(t.id)}
            className={`min-h-[44px] shrink-0 rounded-chip px-4 text-xs font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald ${
              activeTab === t.id
                ? 'bg-brand-dark text-white'
                : 'border border-surface-border bg-white text-ink-muted hover:bg-surface-neutral'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      <section id="overview" className="rounded-card border border-surface-border bg-white p-5 shadow-card">
        <h2 className="font-heading text-xl font-bold text-ink">Overview</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">
          {destination.description ?? destination.tagline}
        </p>
        {destination.weather_note && (
          <p className="mt-3 text-xs font-semibold text-brand-deep">
            Weather note: {destination.weather_note}
          </p>
        )}
      </section>

      {/* Places to Visit + Map */}
      <section id="places" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-heading text-xl font-bold text-ink">
            Places to Visit ({filteredPlaces.length})
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter places by type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value as 'all' | PlaceType)}
              className="h-11 rounded-control border border-surface-border bg-white px-3 text-xs font-semibold text-ink"
            >
              {PLACE_TYPES.map((pt) => (
                <option key={pt.value} value={pt.value}>{pt.label}</option>
              ))}
            </select>
            <select
              aria-label="Sort places"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'order' | 'duration')}
              className="h-11 rounded-control border border-surface-border bg-white px-3 text-xs font-semibold text-ink"
            >
              <option value="order">Recommended order</option>
              <option value="duration">Shortest visit first</option>
            </select>
          </div>
        </div>

        {/* Mobile: Map above list; Desktop 1440px: 3-col grid + map beside */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div id="map" className="order-1 lg:order-2 lg:col-span-4">
            <div className="lg:sticky lg:top-20">
              <DestinationMap
                centerLat={destination.latitude ?? 11.4102}
                centerLng={destination.longitude ?? 76.695}
                places={filteredPlaces}
                selectedPlaceId={selectedPlaceId}
                onSelectPlace={(pid) => setSelectedPlaceId(pid)}
              />
            </div>
          </div>

          <div className="order-2 lg:order-1 lg:col-span-8">
            {filteredPlaces.length === 0 ? (
              <EmptyState
                icon="place"
                title="No places match this filter"
                description="Try selecting All place types to see every attraction."
                actionLabel="Show All"
                onAction={() => setTypeFilter('all')}
              />
            ) : (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredPlaces.map((place) => {
                  const isHighlighted = selectedPlaceId === place.id;
                  return (
                    <article
                      key={place.id}
                      onClick={() => setDrawerPlace(place)}
                      className={`flex cursor-pointer flex-col overflow-hidden rounded-card border bg-white shadow-card transition-all hover:shadow-elevated ${
                        isHighlighted ? 'border-brand-emerald ring-2 ring-brand-emerald/40' : 'border-surface-border'
                      }`}
                    >
                      <div className="relative h-36 bg-surface-neutral">
                        <img
                          src={place.image_url || PLACEHOLDER_IMG}
                          alt={place.name}
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_IMG;
                          }}
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute left-2.5 top-2.5">
                          <Chip variant="mint" size="xs">{place.type}</Chip>
                        </div>
                      </div>
                      <div className="flex flex-1 flex-col p-3.5">
                        <h3 className="font-heading text-sm font-bold text-ink">{place.name}</h3>
                        <p className="mt-1 line-clamp-2 text-xs text-ink-muted">{place.description}</p>
                        <div className="mt-2.5 space-y-1 text-[11px] text-ink-muted">
                          <div>Hours: {place.opening_hours}</div>
                          <div>Entry: {place.entry_fee_estimate}</div>
                          <div>Time needed: ~{place.recommended_duration_minutes} mins</div>
                        </div>
                        <div
                          className="mt-3 flex gap-2 pt-2 border-t border-surface-border"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <Button
                            size="sm"
                            className="min-h-[44px] flex-1"
                            onClick={() => openAddToTrip(place)}
                          >
                            Add to Itinerary
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            className="min-h-[44px]"
                            onClick={() => {
                              setSelectedPlaceId(place.id);
                              scrollToSection('map');
                            }}
                          >
                            View on map
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* How to Reach */}
      <section id="reach" className="rounded-card border border-surface-border bg-white p-5 shadow-card">
        <h2 className="font-heading text-xl font-bold text-ink">How to Reach</h2>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          <div className="rounded-control bg-surface-neutral p-3.5 text-xs">
            <div className="font-bold text-ink">By Road</div>
            <p className="mt-1 text-ink-muted">{destination.how_to_reach?.road ?? 'Check locally'}</p>
          </div>
          <div className="rounded-control bg-surface-neutral p-3.5 text-xs">
            <div className="font-bold text-ink">By Rail</div>
            <p className="mt-1 text-ink-muted">
              {destination.nearest_railway_station ?? destination.how_to_reach?.rail ?? 'Check locally'}
            </p>
          </div>
          <div className="rounded-control bg-surface-neutral p-3.5 text-xs">
            <div className="font-bold text-ink">By Air</div>
            <p className="mt-1 text-ink-muted">
              {destination.nearest_airport ?? destination.how_to_reach?.air ?? 'Check locally'}
            </p>
          </div>
        </div>
      </section>

      {/* Stay and Food */}
      <section id="stay-food" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-card border border-surface-border bg-white p-5 shadow-card">
          <h2 className="font-heading text-lg font-bold text-ink">Recommended Stays (Est.)</h2>
          {stays.length === 0 ? (
            <p className="mt-2 text-xs text-ink-muted">Check locally for homestays and TTDC hotels.</p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-xs">
              {stays.map((s) => (
                <li key={s.id} className="rounded-control bg-surface-neutral p-3">
                  <div className="font-bold text-ink">{s.name}</div>
                  <div className="text-brand-deep font-semibold">{s.price_estimate}</div>
                  {s.note && <div className="text-ink-muted">{s.note}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-card border border-surface-border bg-white p-5 shadow-card">
          <h2 className="font-heading text-lg font-bold text-ink">Local Food &amp; Dining (Est.)</h2>
          {foods.length === 0 ? (
            <p className="mt-2 text-xs text-ink-muted">
              Must try: {(destination.local_food ?? ['South Indian meals']).join(', ')}
            </p>
          ) : (
            <ul className="mt-3 space-y-2.5 text-xs">
              {foods.map((f) => (
                <li key={f.id} className="rounded-control bg-surface-neutral p-3">
                  <div className="font-bold text-ink">{f.name}</div>
                  <div className="text-brand-deep font-semibold">{f.price_estimate}</div>
                  {f.note && <div className="text-ink-muted">{f.note}</div>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Tips & AI Suggestion */}
      <section id="tips" className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-card border border-surface-border bg-white p-5 shadow-card">
          <h2 className="font-heading text-lg font-bold text-ink">Travel Tips</h2>
          <ul className="mt-3 list-disc space-y-1.5 pl-4 text-xs text-ink-muted">
            {(destination.travel_tips ?? ['Check local timings before visiting']).map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-card border border-brand-mint bg-brand-mint-soft/40 p-5 shadow-card">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading text-lg font-bold text-ink">Sample 2-Day Plan</h2>
            <Chip variant="amber" size="xs">AI suggestion, not verified</Chip>
          </div>
          <div className="mt-3 space-y-2 text-xs text-ink">
            <div>
              <strong>Day 1:</strong>{' '}
              {day1Places.length > 0 ? day1Places.map((p) => p.name).join(' → ') : `Arrive in ${destination.name}`}
            </div>
            <div>
              <strong>Day 2:</strong>{' '}
              {day2Places.length > 0 ? day2Places.map((p) => p.name).join(' → ') : `Local sightseeing & return`}
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Bottom Action Bar */}
      <div className="fixed bottom-16 left-0 right-0 z-30 border-t border-surface-border bg-white/95 px-4 py-3 backdrop-blur md:bottom-0 lg:left-60">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="hidden sm:block">
            <div className="font-heading text-sm font-bold text-ink">{destination.name}</div>
            <div className="text-xs text-ink-muted">{destination.places.length} places to visit</div>
          </div>
          <div className="flex flex-1 justify-end gap-2 sm:flex-initial">
            <Button variant="secondary" className="min-h-[44px]" onClick={() => openAddToTrip(null)}>
              Add to Trip
            </Button>
            <Button
              className="min-h-[44px]"
              onClick={() => navigate(`/plan?dest=${destination.slug}`)}
            >
              Plan this trip
            </Button>
          </div>
        </div>
      </div>

      {/* Place Detail Drawer */}
      {drawerPlace && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40"
          role="dialog"
          aria-modal="true"
          onClick={() => setDrawerPlace(null)}
        >
          <div
            className="h-full w-full max-w-md overflow-y-auto bg-white p-5 shadow-elevated"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <Chip variant="mint" size="xs">{drawerPlace.type}</Chip>
              <button
                type="button"
                aria-label="Close drawer"
                onClick={() => setDrawerPlace(null)}
                className="min-h-[44px] min-w-[44px] rounded-control p-2 text-ink-muted hover:bg-surface-neutral"
              >
                <Icon name="close" size={20} />
              </button>
            </div>
            <img
              src={drawerPlace.image_url || PLACEHOLDER_IMG}
              alt={drawerPlace.name}
              className="mt-3 h-48 w-full rounded-control object-cover"
            />
            <h2 className="mt-4 font-heading text-xl font-bold text-ink">{drawerPlace.name}</h2>
            <p className="mt-2 text-sm text-ink-muted">{drawerPlace.description}</p>
            <div className="mt-4 space-y-2 rounded-control bg-surface-neutral p-3.5 text-xs">
              <div><strong>Opening Hours:</strong> {drawerPlace.opening_hours}</div>
              <div><strong>Entry Fee (Est.):</strong> {drawerPlace.entry_fee_estimate}</div>
              <div><strong>Recommended Time:</strong> ~{drawerPlace.recommended_duration_minutes} mins</div>
            </div>
            <div className="mt-5 flex gap-2">
              <Button className="min-h-[44px] flex-1" onClick={() => openAddToTrip(drawerPlace)}>
                Add to Itinerary
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Add to Trip Modal */}
      {tripModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-trip-title"
        >
          <form
            onSubmit={handleSubmit(onAddToTripSubmit)}
            className="w-full max-w-md space-y-4 rounded-card bg-white p-6 shadow-elevated"
          >
            <div className="flex items-center justify-between">
              <h2 id="add-trip-title" className="font-heading text-lg font-bold text-ink">
                {tripModalPlace ? `Add ${tripModalPlace.name}` : `Add ${destination.name} to Trip`}
              </h2>
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setTripModalOpen(false)}
                className="min-h-[44px] min-w-[44px] rounded-control p-2 text-ink-muted hover:bg-surface-neutral"
              >
                <Icon name="close" size={20} />
              </button>
            </div>

            <div className="flex gap-2">
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-control border border-surface-border p-2.5 text-xs font-semibold">
                <input type="radio" value="existing" {...register('mode')} />
                Existing Trip
              </label>
              <label className="flex flex-1 cursor-pointer items-center gap-2 rounded-control border border-surface-border p-2.5 text-xs font-semibold">
                <input type="radio" value="new" {...register('mode')} />
                Create New Trip
              </label>
            </div>

            {mode === 'existing' && (
              <div>
                <label htmlFor="existing-trip" className="mb-1 block text-xs font-semibold text-ink">
                  Select Trip
                </label>
                <select
                  id="existing-trip"
                  {...register('existingTripId')}
                  className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral px-3 text-sm text-ink"
                >
                  <option value="">-- Choose a trip --</option>
                  {userTrips.map((t) => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  ))}
                </select>
                {errors.existingTripId && (
                  <p className="mt-1 text-xs text-red-600">{errors.existingTripId.message}</p>
                )}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="trip-day" className="mb-1 block text-xs font-semibold text-ink">Day</label>
                <input
                  id="trip-day"
                  type="number"
                  {...register('day', { valueAsNumber: true })}
                  className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral px-3 text-sm text-ink"
                />
                {errors.day && <p className="mt-1 text-xs text-red-600">{errors.day.message}</p>}
              </div>
              <div>
                <label htmlFor="trip-travellers" className="mb-1 block text-xs font-semibold text-ink">Travellers</label>
                <input
                  id="trip-travellers"
                  type="number"
                  {...register('travellers', { valueAsNumber: true })}
                  className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral px-3 text-sm text-ink"
                />
                {errors.travellers && (
                  <p className="mt-1 text-xs text-red-600">{errors.travellers.message}</p>
                )}
              </div>
            </div>

            <Button
              type="submit"
              fullWidth
              loading={createTrip.isPending || addPlaceToTrip.isPending}
            >
              Save to Trip
            </Button>
          </form>
        </div>
      )}
    </div>
  );
};

export default DestinationDetailsPage;
