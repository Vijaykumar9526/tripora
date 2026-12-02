import type { Destination, DestinationCostItem, Trip, UserProfile } from '../types/app';
import {
  computeDaysAndNights,
  deriveTripPhase,
  getKolkataTodayISO,
} from './format';

/** Total per-person cost from cost items */
export function sumCosts(costs: DestinationCostItem[]): number {
  return costs.reduce((acc, c) => acc + c.amount_per_person, 0);
}

/** Returns the single active trip, or the next upcoming confirmed trip */
export function getActiveOrNextTrip(trips: Trip[]): Trip | null {
  const today = getKolkataTodayISO();
  const active = trips.find(
    (t) => t.status === 'confirmed' && deriveTripPhase(t.status, t.start_date, t.end_date, today) === 'active',
  );
  if (active) return active;
  const upcoming = trips
    .filter(
      (t) =>
        t.status === 'confirmed' &&
        deriveTripPhase(t.status, t.start_date, t.end_date, today) === 'upcoming',
    )
    .sort((a, b) => a.start_date.localeCompare(b.start_date));
  return upcoming[0] ?? null;
}

/** Phase counts for tab badges */
export function computeTripCounts(trips: Trip[]): {
  all: number;
  active: number;
  upcoming: number;
  completed: number;
  draft: number;
} {
  const today = getKolkataTodayISO();
  let active = 0, upcoming = 0, completed = 0, draft = 0;
  for (const t of trips) {
    const phase = deriveTripPhase(t.status, t.start_date, t.end_date, today);
    if (phase === 'active') active++;
    else if (phase === 'upcoming') upcoming++;
    else if (phase === 'completed') completed++;
    else if (phase === 'draft') draft++;
  }
  return { all: trips.length, active, upcoming, completed, draft };
}

/** Best value destination: lowest cost-per-person among selected */
export function computeBestValue(
  destinations: Destination[],
  costMap: Record<string, number>,
): string | null {
  if (destinations.length === 0) return null;
  let best = destinations[0];
  for (const d of destinations.slice(1)) {
    if ((costMap[d.id] ?? Infinity) < (costMap[best.id] ?? Infinity)) best = d;
  }
  return best.id;
}

/** Relative-date trip seeder for mock mode */
export function buildMockTrips(destinations: Destination[]): Trip[] {
  const today = getKolkataTodayISO();
  const addDays = (base: string, n: number) => {
    const d = new Date(`${base}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  };
  const kodai = destinations.find((d) => d.slug === 'kodaikanal');
  const ooty = destinations.find((d) => d.slug === 'ooty');
  const ram = destinations.find((d) => d.slug === 'rameshwaram');
  const val = destinations.find((d) => d.slug === 'valparai');

  const trips: Trip[] = [];
  if (kodai) {
    trips.push({
      id: 'mock-active',
      user_id: 'mock',
      destination_id: kodai.id,
      title: '3-Day Kodaikanal Alpine Escape',
      origin: 'Salem',
      start_date: addDays(today, -1),
      end_date: addDays(today, 1),
      travellers: 2,
      crew_type: 'Friends',
      budget_per_person: 10000,
      preferences: ['Nature', 'Adventure'],
      pace: 'Relaxed',
      status: 'confirmed',
      share_token: null,
      destination: kodai,
    });
  }
  if (ooty) {
    trips.push({
      id: 'mock-upcoming',
      user_id: 'mock',
      destination_id: ooty.id,
      title: 'Ooty & Nilgiri Heritage Toy Train',
      origin: 'Salem',
      start_date: addDays(today, 8),
      end_date: addDays(today, 10),
      travellers: 2,
      crew_type: 'Family',
      budget_per_person: 10000,
      preferences: ['Nature', 'Culture'],
      pace: 'Relaxed',
      status: 'confirmed',
      share_token: null,
      destination: ooty,
    });
  }
  if (ram) {
    trips.push({
      id: 'mock-draft',
      user_id: 'mock',
      destination_id: ram.id,
      title: 'Rameshwaram & Dhanushkodi Coastal',
      origin: 'Salem',
      start_date: addDays(today, 24),
      end_date: addDays(today, 26),
      travellers: 2,
      crew_type: 'Friends',
      budget_per_person: 5000,
      preferences: ['Culture'],
      pace: 'Relaxed',
      status: 'draft',
      share_token: null,
      destination: ram,
    });
  }
  if (val) {
    const { days } = computeDaysAndNights(val.days + '', '');
    void days;
    trips.push({
      id: 'mock-completed',
      user_id: 'mock',
      destination_id: val.id,
      title: 'Valparai Cloud Tea Valleys',
      origin: 'Salem',
      start_date: addDays(today, -20),
      end_date: addDays(today, -18),
      travellers: 2,
      crew_type: 'Solo',
      budget_per_person: 5600,
      preferences: ['Nature'],
      pace: 'Relaxed',
      status: 'confirmed',
      share_token: null,
      destination: val,
    });
  }
  return trips;
}

export const MOCK_PROFILE: UserProfile = {
  id: 'mock',
  full_name: null,
  avatar_url: null,
  home_city: 'Salem',
};
