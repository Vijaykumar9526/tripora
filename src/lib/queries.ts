import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Destination, DestinationCostItem, DestinationRoute, Trip, TripActivity } from '../types/app';
import { supabase } from './supabase';

// ─── Destinations ────────────────────────────────────────────────────────────

export function useDestinations() {
  return useQuery<Destination[]>({
    queryKey: ['destinations'],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await supabase
        .from('destinations')
        .select('*')
        .order('name');
      if (error) throw error;
      return data as Destination[];
    },
    staleTime: 10 * 60_000,
  });
}

export function useDestinationCosts(destinationId?: string) {
  return useQuery<DestinationCostItem[]>({
    queryKey: ['destination_costs', destinationId],
    queryFn: async () => {
      if (!supabase || !destinationId) return [];
      const { data, error } = await supabase
        .from('destination_costs')
        .select('*')
        .eq('destination_id', destinationId);
      if (error) throw error;
      return data as DestinationCostItem[];
    },
    enabled: Boolean(supabase && destinationId),
    staleTime: 10 * 60_000,
  });
}

export function useAllDestinationCosts() {
  return useQuery<DestinationCostItem[]>({
    queryKey: ['destination_costs_all'],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await supabase.from('destination_costs').select('*');
      if (error) throw error;
      return data as DestinationCostItem[];
    },
    staleTime: 10 * 60_000,
  });
}

export function useDestinationRoute(destinationId?: string) {
  return useQuery<DestinationRoute | null>({
    queryKey: ['route', destinationId],
    queryFn: async () => {
      if (!supabase || !destinationId) return null;
      const { data, error } = await supabase
        .from('routes')
        .select('*')
        .eq('destination_id', destinationId)
        .maybeSingle();
      if (error) throw error;
      return data as DestinationRoute | null;
    },
    enabled: Boolean(supabase && destinationId),
    staleTime: 60 * 60_000,
  });
}

// ─── Trips ───────────────────────────────────────────────────────────────────

export function useTrips() {
  return useQuery<Trip[]>({
    queryKey: ['trips'],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await supabase
        .from('trips')
        .select('*, destination:destinations(*)')
        .order('start_date', { ascending: false });
      if (error) throw error;
      return data as Trip[];
    },
    staleTime: 60_000,
  });
}

export function useTrip(id?: string) {
  return useQuery<Trip | null>({
    queryKey: ['trip', id],
    queryFn: async () => {
      if (!supabase || !id) return null;
      const { data, error } = await supabase
        .from('trips')
        .select('*, destination:destinations(*)')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return data as Trip | null;
    },
    enabled: Boolean(supabase && id),
    staleTime: 60_000,
  });
}

export function useTripActivities(tripId?: string) {
  return useQuery<TripActivity[]>({
    queryKey: ['trip_activities', tripId],
    queryFn: async () => {
      if (!supabase || !tripId) return [];
      const { data, error } = await supabase
        .from('trip_activities')
        .select('*')
        .eq('trip_id', tripId)
        .order('day_no')
        .order('start_time');
      if (error) throw error;
      return data as TripActivity[];
    },
    enabled: Boolean(supabase && tripId),
    staleTime: 60_000,
  });
}

export function useUpdateTripStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'draft' | 'confirmed' | 'cancelled' }) => {
      if (!supabase) throw new Error('Supabase not configured');
      const { error } = await supabase.from('trips').update({ status }).eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['trips'] });
    },
  });
}

export function useGenerateShareToken() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (tripId: string) => {
      if (!supabase) throw new Error('Supabase not configured');
      const token = crypto.randomUUID().replace(/-/g, '').slice(0, 24);
      const { data, error } = await supabase
        .from('trips')
        .update({ share_token: token })
        .eq('id', tripId)
        .select('share_token')
        .single();
      if (error) throw error;
      return (data as { share_token: string }).share_token;
    },
    onSuccess: (_token, tripId) => {
      void qc.invalidateQueries({ queryKey: ['trip', tripId] });
      void qc.invalidateQueries({ queryKey: ['trips'] });
    },
  });
}

export function useRevokeShareToken() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (tripId: string) => {
      if (!supabase) throw new Error('Supabase not configured');
      const { error } = await supabase
        .from('trips')
        .update({ share_token: null })
        .eq('id', tripId);
      if (error) throw error;
    },
    onSuccess: (_data, tripId) => {
      void qc.invalidateQueries({ queryKey: ['trip', tripId] });
      void qc.invalidateQueries({ queryKey: ['trips'] });
    },
  });
}

// ─── Compare Selections ──────────────────────────────────────────────────────

export function useCompareSelections() {
  return useQuery<string[]>({
    queryKey: ['compare_selections'],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await supabase
        .from('compare_selections')
        .select('destination_id')
        .order('created_at');
      if (error) throw error;
      return (data as Array<{ destination_id: string }>).map((r) => r.destination_id);
    },
    staleTime: 30_000,
  });
}

export function useToggleCompare() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      destinationId,
      adding,
    }: {
      userId: string;
      destinationId: string;
      adding: boolean;
    }) => {
      if (!supabase) throw new Error('Supabase not configured');
      if (adding) {
        const { error } = await supabase
          .from('compare_selections')
          .insert({ user_id: userId, destination_id: destinationId });
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('compare_selections')
          .delete()
          .eq('user_id', userId)
          .eq('destination_id', destinationId);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['compare_selections'] });
    },
  });
}

export function useClearCompare() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (userId: string) => {
      if (!supabase) throw new Error('Supabase not configured');
      const { error } = await supabase
        .from('compare_selections')
        .delete()
        .eq('user_id', userId);
      if (error) throw error;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['compare_selections'] });
    },
  });
}

// ─── Recently Viewed ─────────────────────────────────────────────────────────

export function useRecentlyViewed(limit = 5) {
  return useQuery<string[]>({
    queryKey: ['recently_viewed', limit],
    queryFn: async () => {
      if (!supabase) return [];
      const { data, error } = await supabase
        .from('recently_viewed')
        .select('destination_id')
        .order('viewed_at', { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data as Array<{ destination_id: string }>).map((r) => r.destination_id);
    },
    staleTime: 60_000,
  });
}

export function useRecordView() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      destinationId,
    }: {
      userId: string;
      destinationId: string;
    }) => {
      if (!supabase) return;
      const { error } = await supabase
        .from('recently_viewed')
        .upsert(
          { user_id: userId, destination_id: destinationId, viewed_at: new Date().toISOString() },
          { onConflict: 'user_id,destination_id' },
        );
      if (error) console.warn('Could not record view:', error.message);
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['recently_viewed'] });
    },
  });
}

// ─── Create Trip ─────────────────────────────────────────────────────────────

interface CreateTripInput {
  userId: string;
  destinationId: string;
  title: string;
  origin: string;
  start_date: string;
  end_date: string;
  travellers: number;
  crew_type: 'Family' | 'Friends' | 'Solo';
  budget_per_person: number;
  preferences: string[];
  pace: 'Relaxed' | 'Action Packed';
}

export function useCreateTrip() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateTripInput) => {
      if (!supabase) throw new Error('Supabase not configured. Add your .env keys first.');
      // Insert trip
      const { data: trip, error: tripError } = await supabase
        .from('trips')
        .insert({
          user_id: input.userId,
          destination_id: input.destinationId,
          title: input.title,
          origin: input.origin,
          start_date: input.start_date,
          end_date: input.end_date,
          travellers: input.travellers,
          crew_type: input.crew_type,
          budget_per_person: input.budget_per_person,
          preferences: input.preferences,
          pace: input.pace,
          status: 'draft',
        })
        .select('id')
        .single();
      if (tripError) throw tripError;
      const tripId = (trip as { id: string }).id;

      // Copy itinerary templates
      const { data: templates, error: tmplError } = await supabase
        .from('itinerary_templates')
        .select('*')
        .eq('destination_id', input.destinationId);
      if (tmplError) throw tmplError;

      if (templates && templates.length > 0) {
        const activities = templates.map((t) => ({
          trip_id: tripId,
          day_no: t.day_no,
          start_time: t.start_time,
          duration_min: t.duration_min,
          title: t.title,
          description: t.description,
          category: t.category,
          cost: t.cost,
          note: t.note,
        }));
        const { error: actError } = await supabase.from('trip_activities').insert(activities);
        if (actError) throw actError;
      }
      return tripId;
    },
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['trips'] });
    },
  });
}
