import React from 'react';
import { Link } from 'react-router-dom';
import { formatCompactNumber, formatINR } from '../../lib/format';
import { Destination } from '../../types/app';
import { Button } from './Button';
import { Chip } from './Chip';
import { Icon } from './Icon';

interface DestinationCardProps {
  destination: Destination;
  totalCost: number;
  variant?: 'explore' | 'popular';
  isAddedToCompare?: boolean;
  compareDisabled?: boolean;
  onViewDetails: (dest: Destination) => void;
  onToggleCompare?: (dest: Destination) => void;
}

export const DestinationCard: React.FC<DestinationCardProps> = ({
  destination,
  totalCost,
  variant = 'explore',
  isAddedToCompare = false,
  compareDisabled = false,
  onViewDetails,
  onToggleCompare,
}) => {
  if (variant === 'popular') {
    return (
      <article className="group flex flex-col overflow-hidden rounded-card border border-surface-border bg-white shadow-card transition-shadow hover:shadow-elevated">
        <div className="relative h-44 w-full overflow-hidden bg-surface-neutral">
          <img
            src={destination.image_url}
            alt={`${destination.name} in ${destination.district}`}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-chip bg-white/95 px-2.5 py-1 text-xs font-bold text-ink shadow-sm">
            <Icon name="star" size={14} filled className="text-amber-500" />
            <span>{destination.rating.toFixed(1)}</span>
          </div>
          <div className="absolute bottom-3 left-3 rounded-chip bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {destination.days} Days / {destination.nights} Nights
          </div>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <div className="flex flex-wrap gap-1.5">
            {destination.tags.slice(0, 2).map((tag) => (
              <Chip key={tag} variant="mint" size="xs">
                {tag}
              </Chip>
            ))}
          </div>

          <h3 className="mt-2.5 font-heading text-lg font-bold leading-snug text-ink">
            {destination.name}
          </h3>
          <p className="mt-0.5 text-xs text-ink-muted">{destination.tagline}</p>

          <div className="mt-4 flex items-baseline justify-between border-t border-surface-border/70 pt-3">
            <div>
              <span className="text-xs text-ink-muted">Estimated from</span>
              <span className="ml-1 text-[10px] font-semibold uppercase tracking-wide text-ink-subtle">
                / person
              </span>
            </div>
            <span className="font-heading text-lg font-bold text-brand-deep">
              {totalCost > 0 ? formatINR(totalCost) : 'Estimate unavailable'}
            </span>
          </div>

          {destination.slug ? (
            <Link
              to={`/destinations/${destination.slug}`}
              aria-label={`View details of ${destination.name}`}
              onClick={() => onViewDetails(destination)}
              className="mt-3 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-control bg-brand-gradient px-4 text-xs font-bold text-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald focus-visible:ring-offset-2"
            >
              <span>View details</span>
              <Icon name="arrow_forward" size={16} />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="mt-3 inline-flex h-11 w-full items-center justify-center rounded-control bg-surface-neutral px-4 text-xs font-bold text-ink-muted opacity-70"
            >
              Coming soon
            </button>
          )}
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded-card border border-surface-border bg-white shadow-card transition-shadow hover:shadow-elevated">
      <div className="relative h-44 w-full overflow-hidden bg-surface-neutral">
        <img
          src={destination.image_url}
          alt={`${destination.name}, ${destination.district}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

        <div className="absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-chip bg-white/95 px-2.5 py-1 text-[11px] font-bold text-ink shadow-sm">
            {destination.tags[0] ?? destination.category}
          </span>
          <span className="rounded-chip bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
            {destination.days}D / {destination.nights}N
          </span>
        </div>

        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
            {destination.district}
          </div>
          <h3 className="font-heading text-lg font-bold leading-tight">{destination.name}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <p className="text-xs font-medium text-ink-muted line-clamp-2">{destination.tagline}</p>
          <div className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-ink">
            <Icon name="star" size={14} filled className="text-amber-500" />
            <span>{destination.rating.toFixed(1)}</span>
            <span className="font-normal text-ink-muted">
              ({formatCompactNumber(destination.review_count)})
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {destination.tags.slice(0, 3).map((tag) => (
            <Chip key={tag} variant="neutral" size="xs">
              {tag}
            </Chip>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between rounded-control bg-surface-neutral px-3 py-2.5">
          <div>
            <div className="text-[11px] font-semibold text-ink-muted">Estimated Trip Cost</div>
            <div className="text-[10px] text-ink-subtle">Per person • From Salem</div>
          </div>
          <div className="text-right">
            <div className="font-heading text-base font-bold text-ink">
              {totalCost > 0 ? formatINR(totalCost) : 'Estimate unavailable'}
            </div>
            <div className="text-[10px] font-medium text-ink-muted">per person</div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link
            to={`/destinations/${destination.slug}`}
            onClick={() => onViewDetails(destination)}
            className="inline-flex h-11 items-center justify-center rounded-control bg-surface-neutral px-3 text-xs font-bold text-ink transition-colors hover:bg-gray-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-emerald"
          >
            View Details
          </Link>
          {onToggleCompare && (
            <Button
              variant={isAddedToCompare ? 'mint' : 'primary'}
              size="sm"
              disabled={!isAddedToCompare && compareDisabled}
              leftIcon={isAddedToCompare ? 'check' : 'add'}
              onClick={() => onToggleCompare(destination)}
            >
              {isAddedToCompare ? 'Added' : 'Add to Plan'}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
};
