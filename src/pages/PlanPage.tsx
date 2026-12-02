import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { Icon } from '../components/ui/Icon';
import { useToast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import { computeDaysAndNights, formatINR } from '../lib/format';
import { useCreateTrip, useDestinations } from '../lib/queries';
import { isSupabaseConfigured } from '../lib/supabase';
type CrewType = 'Family' | 'Friends' | 'Solo';
type PaceType = 'Relaxed' | 'Action Packed';

const planSchema = z
  .object({
    origin: z.string().min(2, 'Starting location is required'),
    destinationQuery: z.string().min(2, 'Please select a destination'),
    startDate: z.string().min(1, 'Start date is required'),
    endDate: z.string().min(1, 'End date is required'),
    travellers: z.number().min(1).max(20),
    budgetPerPerson: z.number().min(1000, 'Minimum ₹1,000 per person'),
  })
  .refine((d) => d.endDate >= d.startDate, {
    message: 'End date must be on or after start date',
    path: ['endDate'],
  });

type PlanFormValues = z.infer<typeof planSchema>;

const BUDGET_CHIPS = [5000, 10000, 15000];
const PREFERENCES = ['Nature', 'Adventure', 'Culture', 'Relaxation', 'Shopping'];
const CIRCUITS = ['Kodaikanal', 'Ooty', 'Rameshwaram', 'Thanjavur'];

const EMPTY_FORM_VALUES: PlanFormValues = {
  origin: '',
  destinationQuery: '',
  startDate: '',
  endDate: '',
  travellers: 1,
  budgetPerPerson: '' as unknown as number,
};

export const PlanPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { showToast } = useToast();
  const destsQuery = useDestinations();
  const createTrip = useCreateTrip();

  const destinations = destsQuery.data ?? [];
  const initialDestSlug = searchParams.get('dest') ?? '';
  const initialDest = destinations.find((d) => d.slug === initialDestSlug || d.id === initialDestSlug);

  const [crewType, setCrewType] = useState<CrewType>('Friends');
  const [pace, setPace] = useState<PaceType>('Relaxed');
  const [selectedPrefs, setSelectedPrefs] = useState<string[]>([]);
  const [customBudgetMode, setCustomBudgetMode] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
    mode: 'onSubmit',
    defaultValues: initialDest
      ? { ...EMPTY_FORM_VALUES, destinationQuery: `${initialDest.name}, Tamil Nadu` }
      : EMPTY_FORM_VALUES,
  });

  const startDate = watch('startDate');
  const endDate = watch('endDate');
  const travellers = watch('travellers');
  const budgetPerPerson = watch('budgetPerPerson');
  const destinationQuery = watch('destinationQuery');

  const { days, nights } = computeDaysAndNights(startDate, endDate);
  const matchedDest = useMemo(() => {
    const q = destinationQuery.toLowerCase();
    return destinations.find((d) => q.includes(d.name.toLowerCase()) || q.includes(d.slug)) ?? destinations[1] ?? destinations[0];
  }, [destinationQuery, destinations]);

  const groupTotal = (budgetPerPerson || 0) * (travellers || 1);
  const split = {
    stay: Math.round((budgetPerPerson || 0) * 0.4),
    travel: Math.round((budgetPerPerson || 0) * 0.3),
    food: Math.round((budgetPerPerson || 0) * 0.2),
    buffer: Math.round((budgetPerPerson || 0) * 0.1),
  };

  const togglePref = (pref: string) => {
    setSelectedPrefs((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref],
    );
  };

  const handleReset = () => {
    reset(EMPTY_FORM_VALUES);
    setCrewType('Friends');
    setPace('Relaxed');
    setSelectedPrefs([]);
    setCustomBudgetMode(false);
    navigate('/plan', { replace: true });
    showToast('Form reset', 'info');
  };

  const onSubmit = (values: PlanFormValues) => {
    if (destinations.length === 0) {
      showToast('No destinations found in Supabase. Run 202611270002_seed_catalogue.sql in SQL Editor.', 'error');
      return;
    }
    const targetDest = matchedDest ?? destinations[0];
    if (!isSupabaseConfigured || !user) {
      showToast('Demo mode: showing sample itinerary', 'info');
      navigate(`/trips/mock-active/summary`);
      return;
    }
    createTrip.mutate(
      {
        userId: user.id,
        destinationId: targetDest.id,
        title: `${days}-Day ${targetDest.name} ${crewType} Trip`,
        origin: values.origin,
        start_date: values.startDate,
        end_date: values.endDate,
        travellers: values.travellers,
        crew_type: crewType,
        budget_per_person: values.budgetPerPerson,
        preferences: selectedPrefs,
        pace,
      },
      {
        onSuccess: (tripId) => {
          showToast('Trip planned and saved!', 'success');
          navigate(`/trips/${tripId}/summary`);
        },
        onError: (err) => showToast(err.message, 'error'),
      },
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-ink md:text-3xl">
          Plan Your Dream Trip
        </h1>
        <p className="text-sm text-ink-muted">
          Configure your origin, dates, crew, and per-person budget for Tamil Nadu.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Core Trip Details */}
        <section className="space-y-5 rounded-card border border-surface-border bg-white p-5 shadow-card lg:col-span-7">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-mint-soft text-brand-deep">
              <Icon name="explore" size={20} />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-ink">1. Core Trip Details</h2>
              <p className="text-xs text-ink-muted">Origin, destination, timing, and travel crew</p>
            </div>
          </div>

          {/* Origin */}
          <div>
            <label htmlFor="plan-origin" className="mb-1.5 block text-xs font-semibold text-ink">
              Starting Location *
            </label>
            <div className="relative">
              <Icon name="my_location" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                id="plan-origin"
                {...register('origin')}
                className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral pl-10 pr-3 text-sm text-ink focus:bg-white focus:ring-2 focus:ring-brand-emerald/30"
              />
            </div>
            {errors.origin && <p className="mt-1 text-xs text-red-600">{errors.origin.message}</p>}
          </div>

          {/* Destination */}
          <div>
            <label htmlFor="plan-dest" className="mb-1.5 block text-xs font-semibold text-ink">
              Where to? *
            </label>
            <div className="relative">
              <Icon name="location_on" size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                id="plan-dest"
                list="tn-destinations"
                {...register('destinationQuery')}
                className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral pl-10 pr-3 text-sm text-ink focus:bg-white focus:ring-2 focus:ring-brand-emerald/30"
              />
              <datalist id="tn-destinations">
                {destinations.map((d) => (
                  <option key={d.id} value={`${d.name}, Tamil Nadu`} />
                ))}
              </datalist>
            </div>
            {errors.destinationQuery && (
              <p className="mt-1 text-xs text-red-600">{errors.destinationQuery.message}</p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-ink-muted">Popular circuits:</span>
              {CIRCUITS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setValue('destinationQuery', `${c}, Tamil Nadu`, { shouldValidate: true })}
                  className={`rounded-chip px-2.5 py-1 text-xs font-semibold transition-colors ${
                    destinationQuery.toLowerCase().includes(c.toLowerCase())
                      ? 'bg-brand-mint-soft text-brand-dark'
                      : 'bg-surface-neutral text-ink-muted hover:bg-gray-200'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Travel Window */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-ink">Travel Window *</span>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="plan-start" className="sr-only">Start Date</label>
                <input
                  id="plan-start"
                  type="date"
                  {...register('startDate')}
                  className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral px-3 text-sm text-ink focus:bg-white focus:ring-2 focus:ring-brand-emerald/30"
                />
                {errors.startDate && <p className="mt-1 text-xs text-red-600">{errors.startDate.message}</p>}
              </div>
              <div>
                <label htmlFor="plan-end" className="sr-only">End Date</label>
                <input
                  id="plan-end"
                  type="date"
                  {...register('endDate')}
                  className="h-11 w-full rounded-control border border-surface-border bg-surface-neutral px-3 text-sm text-ink focus:bg-white focus:ring-2 focus:ring-brand-emerald/30"
                />
                {errors.endDate && <p className="mt-1 text-xs text-red-600">{errors.endDate.message}</p>}
              </div>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Chip variant="mint" size="sm" icon="schedule">
                {days} Days, {nights} {nights === 1 ? 'Night' : 'Nights'}
              </Chip>
              <span className="text-xs text-ink-muted">Updates live from your dates</span>
            </div>
          </div>

          {/* Travellers */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-control border border-surface-border bg-surface-neutral p-3">
            <div className="flex items-center gap-2.5">
              <Icon name="group" size={20} className="text-brand-deep" />
              <div>
                <div className="text-sm font-bold text-ink">Number of Travellers</div>
                <div className="text-xs text-ink-muted">Group total = per person × {travellers}</div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Decrease travellers"
                onClick={() => setValue('travellers', Math.max(1, (travellers || 1) - 1))}
                className="flex h-8 w-8 items-center justify-center rounded-control border border-surface-border bg-white text-ink hover:bg-gray-50"
              >
                -
              </button>
              <span className="w-6 text-center font-heading text-base font-bold text-ink">
                {travellers}
              </span>
              <button
                type="button"
                aria-label="Increase travellers"
                onClick={() => setValue('travellers', Math.min(20, (travellers || 1) + 1))}
                className="flex h-8 w-8 items-center justify-center rounded-control border border-surface-border bg-white text-ink hover:bg-gray-50"
              >
                +
              </button>
            </div>
          </div>

          {/* Crew Type */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-ink">Travel Crew Dynamic</span>
            <div className="grid grid-cols-3 gap-2">
              {(['Family', 'Friends', 'Solo'] as CrewType[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCrewType(c)}
                  className={`flex items-center justify-center gap-1.5 rounded-control py-2.5 text-sm font-bold transition-colors ${
                    crewType === c
                      ? 'bg-brand-dark text-white'
                      : 'border border-surface-border bg-surface-neutral text-ink-muted hover:bg-gray-200'
                  }`}
                >
                  <Icon name={c === 'Family' ? 'family_restroom' : c === 'Friends' ? 'groups' : 'person'} size={18} />
                  {c}
                </button>
              ))}
            </div>
          </div>

          {matchedDest && (
            <div className="relative h-32 overflow-hidden rounded-control">
              <img src={matchedDest.image_url} alt={matchedDest.name} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
                <span className="text-xs font-semibold">{matchedDest.name} • {matchedDest.tagline}</span>
                <span className="rounded-chip bg-black/50 px-2 py-0.5 text-[11px]">Avg. {matchedDest.temp_c}°C</span>
              </div>
            </div>
          )}
        </section>

        {/* Right: Budget & Vibe */}
        <section className="space-y-5 rounded-card border border-surface-border bg-white p-5 shadow-card lg:col-span-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-control bg-brand-mint-soft text-brand-deep">
              <Icon name="payments" size={20} />
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold text-ink">2. Budget &amp; Vibe</h2>
              <p className="text-xs text-ink-muted">Per-person cap and travel pace</p>
            </div>
          </div>

          {/* Budget per person */}
          <div>
            <label htmlFor="plan-budget" className="mb-1.5 block text-xs font-semibold text-ink">
              Budget Per Person (₹ INR) *
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 font-heading text-lg font-bold text-ink-muted">₹</span>
              <input
                id="plan-budget"
                type="number"
                step={500}
                {...register('budgetPerPerson', { valueAsNumber: true })}
                className="h-12 w-full rounded-control border border-surface-border bg-surface-neutral pl-8 pr-3 font-heading text-xl font-extrabold text-ink focus:bg-white focus:ring-2 focus:ring-brand-emerald/30"
              />
            </div>
            {errors.budgetPerPerson && (
              <p className="mt-1 text-xs text-red-600">{errors.budgetPerPerson.message}</p>
            )}
            <div className="mt-2 flex flex-wrap gap-1.5">
              {BUDGET_CHIPS.map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => {
                    setCustomBudgetMode(false);
                    setValue('budgetPerPerson', b, { shouldValidate: true });
                  }}
                  className={`rounded-chip px-3 py-1 text-xs font-bold transition-colors ${
                    !customBudgetMode && budgetPerPerson === b
                      ? 'bg-brand-dark text-white'
                      : 'bg-surface-neutral text-ink-muted hover:bg-gray-200'
                  }`}
                >
                  {formatINR(b)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setCustomBudgetMode(true)}
                className={`rounded-chip px-3 py-1 text-xs font-bold transition-colors ${
                  customBudgetMode
                    ? 'bg-brand-dark text-white'
                    : 'bg-surface-neutral text-ink-muted hover:bg-gray-200'
                }`}
              >
                Custom
              </button>
            </div>
          </div>

          {/* 40/30/20/10 Split */}
          <div className="rounded-control border border-surface-border bg-surface-neutral p-4">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-bold text-ink">Estimated Allocation Split</span>
              <span className="font-semibold text-ink-muted">
                Group total: {formatINR(groupTotal)}
              </span>
            </div>
            <div className="mb-3 flex h-2.5 overflow-hidden rounded-full bg-gray-200">
              <div className="w-[40%] bg-brand-dark" />
              <div className="w-[30%] bg-brand-emerald" />
              <div className="w-[20%] bg-brand-bright" />
              <div className="w-[10%] bg-brand-mint" />
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="flex justify-between"><span className="text-ink-muted">Stay (40%):</span><span className="font-bold text-ink">{formatINR(split.stay)}</span></div>
              <div className="flex justify-between"><span className="text-ink-muted">Travel (30%):</span><span className="font-bold text-ink">{formatINR(split.travel)}</span></div>
              <div className="flex justify-between"><span className="text-ink-muted">Food (20%):</span><span className="font-bold text-ink">{formatINR(split.food)}</span></div>
              <div className="flex justify-between"><span className="text-ink-muted">Buffer (10%):</span><span className="font-bold text-ink">{formatINR(split.buffer)}</span></div>
            </div>
          </div>

          {/* Preferences */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-ink">Travel Preferences</span>
            <div className="flex flex-wrap gap-2">
              {PREFERENCES.map((p) => {
                const active = selectedPrefs.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => togglePref(p)}
                    className={`rounded-chip px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-brand-mint-soft text-brand-dark'
                        : 'bg-surface-neutral text-ink-muted hover:bg-gray-200'
                    }`}
                  >
                    {active ? `✓ ${p}` : p}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Pace */}
          <div>
            <span className="mb-1.5 block text-xs font-semibold text-ink">Daily Pace Option</span>
            <div className="grid grid-cols-2 gap-2">
              {(['Relaxed', 'Action Packed'] as PaceType[]).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPace(p)}
                  className={`rounded-control border p-3 text-left transition-colors ${
                    pace === p
                      ? 'border-brand-emerald bg-brand-mint-soft/40 text-brand-dark'
                      : 'border-surface-border bg-surface-neutral text-ink-muted'
                  }`}
                >
                  <div className="text-xs font-bold">{p}</div>
                  <div className="text-[11px]">{p === 'Relaxed' ? '2 spots / day' : '5+ spots / day'}</div>
                </button>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-surface-border bg-white p-4 shadow-card">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-control bg-brand-mint-soft text-brand-deep">
            <Icon name="info" size={20} />
          </div>
          <div>
            <div className="text-sm font-bold text-ink">
              Estimated within {formatINR(budgetPerPerson || 0)}/person ({formatINR(groupTotal)} group total)
            </div>
            <div className="text-xs text-ink-muted">
              Prices are estimated • TNSTC/SETC &amp; homestay sample rates from {watch('origin')}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="secondary" onClick={handleReset}>
            Reset Form
          </Button>
          <Button type="submit" loading={createTrip.isPending} leftIcon="auto_awesome">
            {Number(budgetPerPerson) >= 1000
              ? `Find Trips Within My Budget (${formatINR(Number(budgetPerPerson))})`
              : 'Find Trips Within My Budget'}
          </Button>
        </div>
      </div>
    </form>
  );
};
