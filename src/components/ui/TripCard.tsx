import React from 'react';
import {
  computeDaysAndNights,
  computeGroupTotal,
  computeSavings,
  deriveTripPhase,
  formatDateRange,
  formatINR,
} from '../../lib/format';
import { Trip } from '../../types/app';
import { Button } from './Button';
import { Chip } from './Chip';
import { Icon } from './Icon';
import { ComingSoonBadge } from './StateViews';

interface TripCardProps {
  trip: Trip;
  estimatedCostPerPerson: number;
  onOpenSummary: (trip: Trip) => void;
  onFinalizeDraft?: (trip: Trip) => void;
  finalizing?: boolean;
  onComingSoon?: (feature: string) => void;
}

export const TripCard: React.FC<TripCardProps> = ({
  trip,
  estimatedCostPerPerson,
  onOpenSummary,
  onFinalizeDraft,
  finalizing = false,
  onComingSoon,
}) => {
  const phase = deriveTripPhase(trip.status, trip.start_date, trip.end_date);
  const { nights } = computeDaysAndNights(trip.start_date, trip.end_date);
  const groupEstimated = computeGroupTotal(estimatedCostPerPerson, trip.travellers);
  const savingsPerPerson = computeSavings(trip.budget_per_person, estimatedCostPerPerson);

  const badgeLabel =
    phase === 'active'
      ? `Active • ${nights} Nights`
      : phase === 'upcoming'
        ? `Upcoming • ${nights} Nights`
        : phase === 'draft'
          ? 'Draft Itinerary'
          : 'Completed';

  return (
    <article className="flex flex-col overflow-hidden rounded-card border border-surface-border bg-white shadow-card transition-shadow hover:shadow-elevated">
      <div className="relative h-40 w-full overflow-hidden bg-surface-neutral">
        <img
          src={
            trip.destination?.image_url ??
            'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=900&q=80'
          }
          alt={trip.title}
          loading="lazy"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        <div className="absolute left-3 top-3">
          <Chip variant={phase === 'active' || phase === 'upcoming' ? 'mint' : 'neutral'} size="xs">
            {badgeLabel}
          </Chip>
        </div>
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
            {trip.destination?.district ?? 'Tamil Nadu'}
          </div>
          <h3 className="font-heading text-base font-bold leading-snug">{trip.title}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1 font-medium">
            <Icon name="calendar_today" size={14} />
            {formatDateRange(trip.start_date, trip.end_date)}
          </span>
          <span className="rounded-chip bg-brand-mint-soft px-2 py-0.5 text-[11px] font-semibold text-brand-dark">
            {trip.travellers} {trip.travellers === 1 ? 'Traveller' : 'Travellers'}
          </span>
        </div>

        <p className="mt-2 text-xs text-ink-muted line-clamp-2">
          Origin: {trip.origin} • {trip.pace} pace • {trip.crew_type}
        </p>

        <div className="mt-3 flex items-center justify-between rounded-control bg-surface-neutral px-3 py-2.5">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-ink-muted">
              Estimated ({formatINR(estimatedCostPerPerson)}/pax)
            </div>
            <div className="font-heading text-base font-bold text-ink">
              {formatINR(groupEstimated)} total
            </div>
          </div>
          <span
            className={`rounded-chip px-2 py-0.5 text-[11px] font-semibold ${
              savingsPerPerson >= 0
                ? 'bg-brand-mint text-brand-dark'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {savingsPerPerson >= 0
              ? `Save ${formatINR(savingsPerPerson)}/pax`
              : `Over ${formatINR(Math.abs(savingsPerPerson))}/pax`}
          </span>
        </div>

        <div className="mt-4 flex items-center gap-2">
          {phase === 'draft' && onFinalizeDraft ? (
            <Button
              fullWidth
              size="sm"
              loading={finalizing}
              rightIcon="check_circle"
              onClick={() => onFinalizeDraft(trip)}
            >
              Finalize & Book
            </Button>
          ) : phase === 'completed' ? (
            <Button
              fullWidth
              size="sm"
              variant="secondary"
              leftIcon="receipt_long"
              onClick={() =>
                onComingSoon
                  ? onComingSoon('Invoice download')
                  : onOpenSummary(trip)
              }
            >
              Invoice <ComingSoonBadge />
            </Button>
          ) : (
            <Button
              fullWidth
              size="sm"
              rightIcon="chevron_right"
              onClick={() => onOpenSummary(trip)}
            >
              Itinerary
            </Button>
          )}

          {phase === 'completed' ? (
            <Button
              variant="outline"
              size="sm"
              title="Trip Gallery — Coming soon"
              aria-label="Trip Gallery (Coming soon)"
              onClick={() => onComingSoon?.('Trip gallery')}
            >
              <Icon name="photo_library" size={16} />
            </Button>
          ) : (
            <Button
              variant="outline"
              size="sm"
              title="Open Trip Summary"
              aria-label="Open Trip Summary"
              onClick={() => onOpenSummary(trip)}
            >
              <Icon name="summarize" size={16} />
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
