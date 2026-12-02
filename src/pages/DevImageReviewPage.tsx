import React from 'react';
import { PlaceImage } from '../components/ui/PlaceImage';
import { Chip } from '../components/ui/Chip';
import { useDestinations } from '../lib/queries';

export const DevImageReviewPage: React.FC = () => {
  const { data: destinations = [], isLoading } = useDestinations();

  if (isLoading) {
    return <div className="p-6 text-sm text-ink-muted">Loading image review...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="font-heading text-2xl font-extrabold text-ink">Dev Image Review</h1>
          <Chip variant="amber" size="sm">Dev Only</Chip>
        </div>
        <p className="text-xs text-ink-muted">
          Inspect destination photos and statuses. See IMAGE_REPORT.md for full attribution &amp; missing places.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {destinations.map((d) => {
          const isHogenakkal = d.slug === 'hogenakkal';
          return (
            <div key={d.id} className="overflow-hidden rounded-card border border-surface-border bg-white shadow-card">
              <PlaceImage
                src={isHogenakkal ? null : d.image_url}
                alt={`${d.name}, ${d.district}`}
              />
              <div className="flex items-center justify-between p-3">
                <div>
                  <div className="font-heading text-sm font-bold text-ink">{d.name}</div>
                  <div className="text-xs text-ink-muted">{d.district}</div>
                </div>
                <Chip variant={isHogenakkal ? 'amber' : 'mint'} size="xs">
                  {isHogenakkal ? 'missing' : 'approved'}
                </Chip>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
