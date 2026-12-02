export const BUDGET_PRESETS = [5000, 10000, 15000] as const;

export const DEFAULT_ORIGIN = 'Salem';

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(amount));
}

export function formatCompactNumber(value: number): string {
  if (value >= 1000) {
    return `${(value / 1000).toFixed(1)}k`;
  }
  return String(value);
}

/**
 * Returns today's YYYY-MM-DD date in Asia/Kolkata timezone.
 */
export function getKolkataTodayISO(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(now);

  const year = parts.find((p) => p.type === 'year')?.value ?? '2026';
  const month = parts.find((p) => p.type === 'month')?.value ?? '01';
  const day = parts.find((p) => p.type === 'day')?.value ?? '01';
  return `${year}-${month}-${day}`;
}

export type DerivedTripPhase = 'active' | 'upcoming' | 'completed' | 'draft' | 'cancelled';

/**
 * Derives active, upcoming, or completed for confirmed trips using Asia/Kolkata dates.
 */
export function deriveTripPhase(
  status: 'draft' | 'confirmed' | 'cancelled',
  startDate: string,
  endDate: string,
  todayISO: string = getKolkataTodayISO(),
): DerivedTripPhase {
  if (status === 'draft') return 'draft';
  if (status === 'cancelled') return 'cancelled';
  if (todayISO >= startDate && todayISO <= endDate) return 'active';
  if (todayISO < startDate) return 'upcoming';
  return 'completed';
}

export function computeDaysAndNights(startDate: string, endDate: string): {
  days: number;
  nights: number;
} {
  if (!startDate || !endDate) return { days: 1, nights: 0 };
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  const diffMs = end.getTime() - start.getTime();
  if (Number.isNaN(diffMs) || diffMs < 0) return { days: 1, nights: 0 };
  const nights = Math.round(diffMs / (1000 * 60 * 60 * 24));
  return { days: nights + 1, nights };
}

export function computeDaysUntil(startDate: string, todayISO: string = getKolkataTodayISO()): number {
  const start = new Date(`${startDate}T00:00:00Z`);
  const today = new Date(`${todayISO}T00:00:00Z`);
  return Math.round((start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export function computeCurrentTripDay(startDate: string, todayISO: string = getKolkataTodayISO()): number {
  const start = new Date(`${startDate}T00:00:00Z`);
  const today = new Date(`${todayISO}T00:00:00Z`);
  const diff = Math.round((today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

export function formatDateRange(startDate: string, endDate: string): string {
  if (!startDate || !endDate) return 'Select dates';
  const start = new Date(`${startDate}T00:00:00Z`);
  const end = new Date(`${endDate}T00:00:00Z`);
  if (startDate === endDate) {
    return new Intl.DateTimeFormat('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'UTC',
    }).format(start);
  }
  const fmtMonthDay = new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
  const year = end.getUTCFullYear();
  if (start.getUTCMonth() === end.getUTCMonth() && start.getUTCFullYear() === end.getUTCFullYear()) {
    return `${fmtMonthDay.format(start)} - ${end.getUTCDate()}, ${year}`;
  }
  return `${fmtMonthDay.format(start)} - ${fmtMonthDay.format(end)}, ${year}`;
}

export function computeGroupTotal(perPerson: number, travellers: number): number {
  return Math.max(0, perPerson) * Math.max(1, travellers);
}

export function computeSavings(budgetPerPerson: number, costPerPerson: number): number {
  return budgetPerPerson - costPerPerson;
}
