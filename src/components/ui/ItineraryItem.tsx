import React from 'react';
import { formatINR } from '../../lib/format';
import { TripActivity } from '../../types/app';
import { Chip } from './Chip';
import { Icon } from './Icon';

const CATEGORY_ICON: Record<string, string> = {
  Transit: 'directions_bus',
  Stay: 'hotel',
  Outdoors: 'directions_bike',
  Dining: 'restaurant',
  Sightseeing: 'photo_camera',
  Safari: 'forest',
  Culture: 'storefront',
  Leisure: 'nights_stay',
  Botanical: 'local_florist',
  Heritage: 'temple_hindu',
  Descent: 'route',
  Departure: 'train',
};

interface ItineraryItemProps {
  item: TripActivity;
  highlighted?: boolean;
}

export const ItineraryItem: React.FC<ItineraryItemProps> = ({ item, highlighted = false }) => {
  const iconName = CATEGORY_ICON[item.category] ?? 'event_note';
  const hrs = (item.duration_min / 60).toFixed(item.duration_min % 60 === 0 ? 0 : 1);

  return (
    <div
      className={`rounded-control border p-3.5 transition-colors ${
        highlighted
          ? 'border-brand-emerald bg-brand-mint-soft/70'
          : 'border-surface-border bg-white'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-brand-dark">
          <Icon name={iconName} size={16} />
          <span>{item.start_time}</span>
          <span className="text-ink-subtle">•</span>
          <span className="font-semibold text-ink-muted">{hrs} hrs</span>
        </div>
        <Chip variant={highlighted ? 'dark' : 'neutral'} size="xs">
          {item.category}
        </Chip>
      </div>

      <h4 className="mt-1.5 font-heading text-sm font-bold text-ink">{item.title}</h4>
      <p className="mt-1 text-xs leading-relaxed text-ink-muted">{item.description}</p>

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-surface-border/60 pt-2 text-[11px]">
        <span className="text-ink-muted">{item.note ?? 'Estimated activity'}</span>
        <span className="font-bold text-ink">
          {item.cost > 0 ? `${formatINR(item.cost)} est.` : 'Included'}
        </span>
      </div>
    </div>
  );
};
