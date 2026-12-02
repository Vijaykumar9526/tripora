import React, { useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Icon } from '../components/ui/Icon';
import { ItineraryItem } from '../components/ui/ItineraryItem';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';
import { useToast } from '../components/ui/Toast';
import { buildMockTrips } from '../lib/dataHelpers';
import { formatDateRange, formatINR } from '../lib/format';
import {
  useAllDestinationCosts,
  useDestinations,
  useGenerateShareToken,
  useRevokeShareToken,
  useTrip,
  useTripActivities,
} from '../lib/queries';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { Destination, Trip, TripActivity } from '../types/app';

interface TripSummaryPageProps {
  sharedMode?: boolean;
}

export const TripSummaryPage: React.FC<TripSummaryPageProps> = ({ sharedMode = false }) => {
  const { id, token } = useParams<{ id?: string; token?: string }>();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [shareModalOpen, setShareModalOpen] = useState(false);

  const destsQuery = useDestinations();
  const costsQuery = useAllDestinationCosts();
  const tripQuery = useTrip(sharedMode ? undefined : id);
  const activitiesQuery = useTripActivities(sharedMode ? undefined : id);
  const generateToken = useGenerateShareToken();
  const revokeToken = useRevokeShareToken();

  const sharedQuery = useQuery({
    queryKey: ['shared-trip', token],
    enabled: sharedMode && !!token && isSupabaseConfigured && !!supabase,
    queryFn: async () => {
      const { data, error } = await supabase!.rpc('get_shared_trip', { p_token: token! });
      if (error) throw error;
      return data as { trip: Trip; destination: Destination; activities: TripActivity[] } | null;
    },
  });

  const destinations = destsQuery.data ?? [];
  const mockTrips = buildMockTrips(destinations);

  const trip: Trip | undefined = sharedMode
    ? sharedQuery.data?.trip
    : isSupabaseConfigured
      ? tripQuery.data ?? undefined
      : mockTrips.find((t) => t.id === id) ?? mockTrips[0];

  const destination: Destination | undefined = sharedMode
    ? sharedQuery.data?.destination
    : destinations.find((d) => d.id === trip?.destination_id);

  const activities: TripActivity[] = sharedMode
    ? sharedQuery.data?.activities ?? []
    : activitiesQuery.data ?? [];

  const costPerPerson = useMemo(() => {
    if (!destination) return 0;
    return (costsQuery.data ?? [])
      .filter((c) => c.destination_id === destination.id)
      .reduce((s, c) => s + c.amount_per_person, 0);
  }, [costsQuery.data, destination]);

  const groupedDays = useMemo(() => {
    const map = new Map<number, TripActivity[]>();
    for (const act of activities) {
      const list = map.get(act.day_no) ?? [];
      list.push(act);
      map.set(act.day_no, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [activities]);

  if (tripQuery.isLoading || sharedQuery.isLoading) {
    return <LoadingState label="Loading trip summary..." cards={3} />;
  }
  if (tripQuery.isError || sharedQuery.isError) {
    return <ErrorState message="Could not load trip summary." />;
  }
  if (!trip || !destination) {
    return (
      <EmptyState
        icon="luggage"
        title="No trip selected yet"
        description="Plan a new Tamil Nadu trip or load sample data to view a full day-by-day itinerary."
        actionLabel="Plan New Trip"
        onAction={() => navigate('/plan')}
      />
    );
  }

  const totalCost = costPerPerson * trip.travellers;
  const totalBudget = trip.budget_per_person * trip.travellers;
  const totalDiff = totalBudget - totalCost;
  const shareUrl = trip.share_token ? `${window.location.origin}/share/${trip.share_token}` : '';

  const handleGenerateShare = () => {
    if (!isSupabaseConfigured) {
      showToast('Connect Supabase to create live share links', 'info');
      return;
    }
    generateToken.mutate(trip.id, {
      onSuccess: () => showToast('Read-only share link created', 'success'),
      onError: (e) => showToast(e.message, 'error'),
    });
  };

  const handleRevokeShare = () => {
    revokeToken.mutate(trip.id, {
      onSuccess: () => {
        showToast('Share link revoked', 'info');
        setShareModalOpen(false);
      },
      onError: (e) => showToast(e.message, 'error'),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">
            {trip.title}
          </h1>
          <div className="mt-1 flex flex-wrap items-center gap-3 text-sm text-ink-muted">
            <span className="flex items-center gap-1">
              <Icon name="calendar_today" size={16} />
              {formatDateRange(trip.start_date, trip.end_date)}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Icon name="group" size={16} />
              {trip.travellers} {trip.travellers === 1 ? 'Adult' : 'Adults'}
            </span>
            <span>•</span>
            <span>{destination.temp_c}°C {destination.weather_label}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <div
            className={`rounded-control px-4 py-2 text-white shadow-card ${
              totalDiff >= 0 ? 'bg-brand-gradient' : 'bg-amber-600'
            }`}
          >
            <div className="text-[10px] font-bold uppercase tracking-wider text-white/85">
              Trip Budget Status (Estimated)
            </div>
            <div className="font-heading text-sm font-extrabold">
              Estimated {formatINR(totalCost)} of {formatINR(totalBudget)} ·{' '}
              {totalDiff >= 0
                ? `${formatINR(totalDiff)} under budget`
                : `${formatINR(Math.abs(totalDiff))} over budget`}
            </div>
          </div>
          <Button variant="secondary" leftIcon="download" onClick={() => window.print()}>
            Download PDF
          </Button>
          {!sharedMode && (
            <Button variant="secondary" leftIcon="share" onClick={() => setShareModalOpen(true)}>
              Share
            </Button>
          )}
        </div>
      </div>

      {/* Day Columns */}
      {activitiesQuery.isLoading ? (
        <LoadingState label="Loading itinerary activities..." cards={3} />
      ) : activitiesQuery.isError ? (
        <ErrorState message="Could not load activities." onRetry={() => void activitiesQuery.refetch()} />
      ) : groupedDays.length === 0 ? (
        <EmptyState
          icon="event_note"
          title="No activities found for this trip yet"
          description="Try refreshing, or add places from the destination page."
          actionLabel="Retry"
          onAction={() => void activitiesQuery.refetch()}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {groupedDays.map(([dayNo, items]) => (
            <section
              key={dayNo}
              className="overflow-hidden rounded-card border border-surface-border bg-white shadow-card"
            >
              <div className="relative h-28">
                <img
                  src={destination.image_url}
                  alt={destination.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="absolute left-3 top-3">
                  <Chip variant="dark" size="xs">DAY 0{dayNo}</Chip>
                </div>
                <div className="absolute bottom-2.5 left-3 right-3 text-white">
                  <div className="font-heading text-base font-bold">
                    {dayNo === 1
                      ? `Arrival & ${destination.name}`
                      : dayNo === groupedDays.length
                        ? `Return to ${trip.origin}`
                        : `Explore ${destination.name}`}
                  </div>
                </div>
              </div>

              <div className="space-y-3 p-4">
                {items.map((item) => (
                  <ItineraryItem key={item.id} item={item} />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Share Modal */}
      {shareModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
        >
          <div className="w-full max-w-md rounded-card bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between">
              <h2 id="share-modal-title" className="font-heading text-lg font-bold text-ink">
                Share Read-Only Itinerary
              </h2>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShareModalOpen(false)}
                className="rounded-control p-1 text-ink-muted hover:bg-surface-neutral"
              >
                <Icon name="close" size={20} />
              </button>
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              Anyone with this link can view the itinerary without seeing your personal details.
            </p>

            {trip.share_token ? (
              <div className="mt-4 space-y-3">
                <input
                  readOnly
                  value={shareUrl}
                  className="h-10 w-full rounded-control border border-surface-border bg-surface-neutral px-3 text-xs text-ink"
                />
                <div className="flex gap-2">
                  <Button
                    className="flex-1"
                    leftIcon="content_copy"
                    onClick={() => {
                      void navigator.clipboard.writeText(shareUrl);
                      showToast('Link copied!', 'success');
                    }}
                  >
                    Copy Link
                  </Button>
                  <Button variant="outline" onClick={handleRevokeShare} loading={revokeToken.isPending}>
                    Revoke
                  </Button>
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <Button className="w-full" onClick={handleGenerateShare} loading={generateToken.isPending}>
                  Generate Share Link
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
