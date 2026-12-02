import React from 'react';
import { computeSavings, formatINR } from '../../lib/format';
import { Destination, DestinationCostItem } from '../../types/app';
import { Button } from './Button';
import { Chip } from './Chip';
import { StatTile } from './StatTile';

interface CompareCardProps {
  destination: Destination;
  costs: DestinationCostItem[];
  totalCost: number;
  budgetPerPerson: number;
  badgeLabel?: string;
  isSelected: boolean;
  onSelect: (dest: Destination) => void;
}

export const CompareCard: React.FC<CompareCardProps> = ({
  destination,
  costs,
  totalCost,
  budgetPerPerson,
  badgeLabel,
  isSelected,
  onSelect,
}) => {
  const savings = computeSavings(budgetPerPerson, totalCost);
  const underBudget = savings >= 0;

  return (
    <article
      className={`flex flex-col overflow-hidden rounded-card border bg-white transition-all ${
        isSelected
          ? 'border-2 border-brand-emerald shadow-elevated'
          : 'border-surface-border shadow-card'
      }`}
    >
      <div className="relative h-40 w-full overflow-hidden bg-surface-neutral">
        <img
          src={destination.image_url}
          alt={destination.name}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
        {badgeLabel && (
          <div className="absolute left-3 top-3">
            <Chip variant={badgeLabel === 'Best Value' ? 'mint' : 'dark'} size="xs">
              {badgeLabel}
            </Chip>
          </div>
        )}
        <div className="absolute bottom-3 left-3 right-3 text-white">
          <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
            {destination.district}
          </div>
          <h3 className="font-heading text-lg font-bold">{destination.name}</h3>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-heading text-xl font-bold text-ink">
              {formatINR(totalCost)}
            </span>
            <span className="ml-1 text-xs text-ink-muted">/ person</span>
          </div>
          <Chip variant={underBudget ? 'mint' : 'amber'} size="xs">
            {underBudget ? `Save ${formatINR(savings)}` : `Over ${formatINR(Math.abs(savings))}`}
          </Chip>
        </div>
        <div className="mt-0.5 text-[11px] text-ink-muted">Estimated from Salem</div>

        <div className="mt-3 grid grid-cols-3 gap-2">
          <StatTile
            compact
            icon="schedule"
            value={`${destination.travel_hours} hrs`}
            label="Sample est."
          />
          <StatTile
            compact
            icon="thermostat"
            value={`${destination.temp_c}°C`}
            label={destination.weather_label}
          />
          <StatTile
            compact
            icon="landscape"
            value={`${destination.days}D/${destination.nights}N`}
            label={destination.tags[0] ?? 'Getaway'}
          />
        </div>

        <div className="mt-4 flex-1 space-y-2 border-t border-surface-border/70 pt-3">
          {costs.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-2 text-xs">
              <span className="text-ink-muted">{item.label}</span>
              <span className="font-semibold text-ink">{formatINR(item.amount_per_person)}</span>
            </div>
          ))}
        </div>

        <div className="mt-4">
          <Button
            fullWidth
            variant={isSelected ? 'primary' : 'secondary'}
            rightIcon={isSelected ? 'check' : 'arrow_forward'}
            onClick={() => onSelect(destination)}
          >
            {isSelected ? `Selected ${destination.name}` : `Select ${destination.name}`}
          </Button>
        </div>
      </div>
    </article>
  );
};
