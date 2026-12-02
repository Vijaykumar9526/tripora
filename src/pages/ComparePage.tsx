import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { CompareCard } from '../components/ui/CompareCard';
import { Icon } from '../components/ui/Icon';
import { EmptyState, ErrorState, LoadingState } from '../components/ui/StateViews';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import { computeBestValue } from '../lib/dataHelpers';
import { formatINR, computeSavings } from '../lib/format';
import {
  useAllDestinationCosts,
  useClearCompare,
  useCompareSelections,
  useDestinations,
} from '../lib/queries';
import type { Destination } from '../types/app';

const FACTOR_ROWS = [
  { label: 'Ideal For', icon: 'favorite', key: 'ideal_for' as keyof Destination },
  { label: 'Travel Route', icon: 'route', key: 'route' as keyof Destination },
  { label: 'Permits Needed', icon: 'badge', key: 'permits' as keyof Destination },
  { label: 'Must-Try Food', icon: 'restaurant', key: 'food' as keyof Destination },
];

export const ComparePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [budgetPerPerson] = useState(10000);

  const destsQuery = useDestinations();
  const costsQuery = useAllDestinationCosts();
  const compareQuery = useCompareSelections();
  const clearCompare = useClearCompare();

  const costMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const cost of costsQuery.data ?? []) {
      map[cost.destination_id] = (map[cost.destination_id] ?? 0) + cost.amount_per_person;
    }
    return map;
  }, [costsQuery.data]);

  const compareIds = compareQuery.data ?? [];
  const allDests = destsQuery.data ?? [];
  const compareDests = useMemo(
    () => compareIds.map((id) => allDests.find((d) => d.id === id)).filter(Boolean) as Destination[],
    [compareIds, allDests],
  );

  const bestValueId = useMemo(() => computeBestValue(compareDests, costMap), [compareDests, costMap]);

  const selectedDest = compareDests.find((d) => d.id === selectedId) ?? compareDests[0];

  const handleSelect = (dest: Destination) => {
    setSelectedId(dest.id);
    showToast(`${dest.name} selected as your destination`, 'success');
  };

  const handleBuildItinerary = () => {
    if (!selectedDest) return;
    navigate(`/plan?dest=${selectedDest.slug}`);
  };

  const handleChangeSelection = () => {
    if (!user) {
      navigate('/explore');
      return;
    }
    clearCompare.mutate(user.id, {
      onSuccess: () => {
        showToast('Comparison cleared. Add up to 3 new destinations.', 'info');
        navigate('/explore');
      },
      onError: (e) => showToast(e.message, 'error'),
    });
  };

  if (destsQuery.isLoading || compareQuery.isLoading) {
    return <LoadingState label="Loading comparison data..." cards={3} />;
  }
  if (destsQuery.isError) {
    return <ErrorState message={destsQuery.error.message} onRetry={() => void destsQuery.refetch()} />;
  }

  if (compareDests.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="font-heading text-3xl font-extrabold text-ink">Compare Options</h1>
        <EmptyState
          icon="compare_arrows"
          title="No destinations selected to compare"
          description="Go to Explore and add 2–3 Tamil Nadu destinations to your comparison list."
          actionLabel="Go to Explore"
          onAction={() => navigate('/explore')}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-heading text-3xl font-extrabold text-ink">
          Compare {compareDests.map((d) => d.name.split(' ')[0]).join(' · ')}
        </h1>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <Chip variant="neutral" size="sm" icon="navigation">
            From Salem
          </Chip>
          <Chip variant="neutral" size="sm" icon="payments">
            Budget: Under {formatINR(budgetPerPerson)}
          </Chip>
          <Chip variant="neutral" size="sm" icon="calendar_month">
            {compareDests[0]?.days} Days / {compareDests[0]?.nights} Nights
          </Chip>
        </div>
      </div>

      {/* Compare Cards */}
      <div className={`grid gap-4 ${compareDests.length === 2 ? 'md:grid-cols-2' : 'md:grid-cols-3'}`}>
        {compareDests.map((dest) => {
          const total = costMap[dest.id] ?? 0;
          const isSelected = (selectedId ?? bestValueId) === dest.id;
          const isBestValue = dest.id === bestValueId;
          const badge = isBestValue
            ? 'Best Value'
            : dest === compareDests[0]
            ? `Best for ${dest.tags[0] ?? 'Heritage'}`
            : dest === compareDests[compareDests.length - 1]
            ? 'Shortest Travel'
            : undefined;

          return (
            <CompareCard
              key={dest.id}
              destination={dest}
              costs={(costsQuery.data ?? []).filter((c) => c.destination_id === dest.id)}
              totalCost={total}
              budgetPerPerson={budgetPerPerson}
              badgeLabel={badge}
              isSelected={isSelected}
              onSelect={handleSelect}
            />
          );
        })}
      </div>

      {/* Key Factor Comparison Table */}
      <section aria-labelledby="key-factors-heading" className="rounded-card border border-surface-border bg-white shadow-card overflow-hidden">
        <div className="flex items-center justify-between gap-2 border-b border-surface-border px-5 py-4">
          <h2 id="key-factors-heading" className="font-heading text-base font-bold text-ink">
            Key Factor Comparison
          </h2>
          <span className="text-xs text-ink-muted">At-a-glance reference</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="sr-only">
              <tr>
                <th>Factor</th>
                {compareDests.map((d) => (
                  <th key={d.id}>{d.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {FACTOR_ROWS.map((row, rowIdx) => (
                <tr
                  key={row.key}
                  className={rowIdx % 2 === 0 ? 'bg-surface-subtle/50' : 'bg-white'}
                >
                  <td className="flex items-center gap-2 px-5 py-3.5 font-semibold text-ink whitespace-nowrap">
                    <Icon name={row.icon} size={16} className="text-brand-emerald" />
                    {row.label}
                  </td>
                  {compareDests.map((dest) => {
                    const val = String(dest[row.key] ?? '');
                    const isBest = dest.id === bestValueId;
                    return (
                      <td
                        key={dest.id}
                        className={`px-5 py-3.5 ${isBest ? 'font-semibold text-brand-dark' : 'text-ink-muted'}`}
                      >
                        {val}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bottom Recommendation Bar */}
      {selectedDest && (
        <div className="sticky bottom-0 z-20 rounded-card border border-surface-border bg-white p-4 shadow-elevated md:flex md:items-center md:justify-between md:gap-4">
          <div className="mb-3 flex items-center gap-3 md:mb-0">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-mint text-brand-dark">
              <Icon name="check_circle" size={22} filled />
            </div>
            <div>
              <div className="font-heading text-sm font-bold text-ink">
                Selected: {selectedDest.name}{' '}
                {selectedDest.id === bestValueId && (
                  <Chip variant="mint" size="xs" className="ml-1">Recommended</Chip>
                )}
                {' '}• {formatINR(costMap[selectedDest.id] ?? 0)} per person
              </div>
              {(() => {
                const savings = computeSavings(budgetPerPerson, costMap[selectedDest.id] ?? 0);
                return savings > 0 ? (
                  <div className="text-xs text-ink-muted">
                    Saves {formatINR(savings)} under your {formatINR(budgetPerPerson)} budget with optimal scenery and activities.
                  </div>
                ) : (
                  <div className="text-xs text-amber-700">
                    {formatINR(Math.abs(savings))} over your {formatINR(budgetPerPerson)} budget.
                  </div>
                );
              })()}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="md"
              onClick={handleChangeSelection}
              loading={clearCompare.isPending}
            >
              Change Selection
            </Button>
            <Button
              size="md"
              rightIcon="arrow_forward"
              onClick={handleBuildItinerary}
            >
              Build Itinerary
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
