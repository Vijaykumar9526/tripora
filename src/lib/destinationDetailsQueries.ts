import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { isSupabaseConfigured, supabase } from './supabase';

export const placeTypeSchema = z.enum([
  'viewpoint',
  'temple',
  'lake',
  'garden',
  'falls',
  'museum',
  'food',
  'beach',
  'fort',
]);

export const placeSchema = z.object({
  id: z.string(),
  destination_id: z.string(),
  name: z.string(),
  type: placeTypeSchema,
  description: z.string(),
  image_url: z.string(),
  opening_hours: z.string().default('Check locally'),
  entry_fee_estimate: z.string().default('Check locally'),
  recommended_duration_minutes: z.number().default(60),
  latitude: z.number(),
  longitude: z.number(),
  sort_order: z.number().default(0),
});

export const stayOrFoodSchema = z.object({
  id: z.string(),
  destination_id: z.string(),
  kind: z.enum(['stay', 'food']),
  name: z.string(),
  price_estimate: z.string(),
  note: z.string().default(''),
});

export const destinationDetailSchema = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  district: z.string(),
  category: z.string(),
  tagline: z.string(),
  image_url: z.string(),
  rating: z.number(),
  review_count: z.number(),
  temp_c: z.number(),
  weather_label: z.string(),
  days: z.number(),
  nights: z.number(),
  short_description: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  best_time: z.string().nullable().optional(),
  distance_from_salem_km: z.number().nullable().optional(),
  travel_time_from_salem: z.string().nullable().optional(),
  budget_per_person_min: z.number().nullable().optional(),
  budget_per_person_max: z.number().nullable().optional(),
  weather_note: z.string().nullable().optional(),
  how_to_reach: z.record(z.string()).nullable().optional(),
  nearest_airport: z.string().nullable().optional(),
  nearest_railway_station: z.string().nullable().optional(),
  local_food: z.array(z.string()).nullable().optional(),
  travel_tips: z.array(z.string()).nullable().optional(),
  latitude: z.number().nullable().optional(),
  longitude: z.number().nullable().optional(),
  places: z.array(placeSchema).default([]),
  stays_and_food: z.array(stayOrFoodSchema).default([]),
});

export type Place = z.infer<typeof placeSchema>;
export type PlaceType = z.infer<typeof placeTypeSchema>;
export type StayOrFood = z.infer<typeof stayOrFoodSchema>;
export type DestinationDetail = z.infer<typeof destinationDetailSchema>;

export function useDestination(slug: string | undefined) {
  return useQuery({
    queryKey: ['destination', slug],
    enabled: !!slug,
    staleTime: 60_000,
    queryFn: async (): Promise<DestinationDetail | null> => {
      if (!slug) return null;
      if (!isSupabaseConfigured || !supabase) return null;
      const { data, error } = await supabase
        .from('destinations')
        .select('*, places(*), stays_and_food(*)')
        .eq('slug', slug)
        .maybeSingle();

      if (error) throw new Error('Unable to load destination details. Please try again.');
      if (!data) return null;

      const parsed = destinationDetailSchema.safeParse(data);
      if (!parsed.success) {
        throw new Error('Destination data format is invalid.');
      }
      parsed.data.places.sort((a, b) => a.sort_order - b.sort_order);
      return parsed.data;
    },
  });
}

export function useSavedDestinations(userId: string | undefined) {
  return useQuery({
    queryKey: ['saved-destinations', userId],
    enabled: !!userId && isSupabaseConfigured && !!supabase,
    staleTime: 30_000,
    queryFn: async (): Promise<string[]> => {
      if (!supabase || !userId) return [];
      const { data, error } = await (supabase as any)
        .from('saved_destinations')
        .select('destination_id')
        .eq('user_id', userId);
      if (error) throw new Error('Could not load saved destinations.');
      return ((data ?? []) as { destination_id: string }[]).map((r) => r.destination_id);
    },
  });
}

export function useToggleSaved() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      userId,
      destinationId,
      saving,
    }: {
      userId: string;
      destinationId: string;
      saving: boolean;
    }) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      if (saving) {
        const { error } = await (supabase as any)
          .from('saved_destinations')
          .insert({ user_id: userId, destination_id: destinationId });
        if (error) throw new Error('Could not save destination.');
      } else {
        const { error } = await (supabase as any)
          .from('saved_destinations')
          .delete()
          .eq('user_id', userId)
          .eq('destination_id', destinationId);
        if (error) throw new Error('Could not remove saved destination.');
      }
    },
    onMutate: async ({ userId, destinationId, saving }) => {
      await qc.cancelQueries({ queryKey: ['saved-destinations', userId] });
      const prev = qc.getQueryData<string[]>(['saved-destinations', userId]) ?? [];
      const next = saving
        ? Array.from(new Set([...prev, destinationId]))
        : prev.filter((id) => id !== destinationId);
      qc.setQueryData(['saved-destinations', userId], next);
      return { prev, userId };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx) qc.setQueryData(['saved-destinations', ctx.userId], ctx.prev);
    },
    onSettled: (_data, _err, vars) => {
      void qc.invalidateQueries({ queryKey: ['saved-destinations', vars.userId] });
    },
  });
}

export function useAddPlaceToTrip() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      tripId,
      placeId,
      day,
    }: {
      tripId: string;
      placeId: string;
      day: number;
    }) => {
      if (!supabase) throw new Error('Supabase is not configured.');
      const { error } = await (supabase as any)
        .from('trip_places')
        .insert({ trip_id: tripId, place_id: placeId, day });
      if (error) throw new Error('Could not add place to trip.');
    },
    onSuccess: (_data, vars) => {
      void qc.invalidateQueries({ queryKey: ['trips'] });
      void qc.invalidateQueries({ queryKey: ['trip', vars.tripId] });
    },
  });
}
