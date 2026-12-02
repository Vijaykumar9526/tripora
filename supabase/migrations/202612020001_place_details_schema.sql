-- Place Details Schema & RLS Migration
-- Safe to run on top of 202611270001_schema_and_rls.sql

-- 1. Extend existing destinations table
alter table public.destinations
  add column if not exists short_description text,
  add column if not exists description text,
  add column if not exists best_time text default 'Oct – Mar',
  add column if not exists distance_from_salem_km int,
  add column if not exists travel_time_from_salem text,
  add column if not exists budget_per_person_min int,
  add column if not exists budget_per_person_max int,
  add column if not exists weather_note text,
  add column if not exists how_to_reach jsonb default '{}'::jsonb,
  add column if not exists nearest_airport text,
  add column if not exists nearest_railway_station text,
  add column if not exists local_food text[] default '{}',
  add column if not exists travel_tips text[] default '{}',
  add column if not exists latitude double precision,
  add column if not exists longitude double precision,
  add column if not exists is_published boolean not null default true;

create index if not exists idx_destinations_slug on public.destinations(slug);

-- 2. Places to visit inside each destination
create table if not exists public.places (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations(id) on delete cascade,
  name text not null,
  type text not null check (type in ('viewpoint','temple','lake','garden','falls','museum','food','beach','fort')),
  description text not null,
  image_url text not null,
  opening_hours text not null default 'Check locally',
  entry_fee_estimate text not null default 'Check locally',
  recommended_duration_minutes int not null default 60,
  latitude double precision not null,
  longitude double precision not null,
  sort_order int not null default 0
);

create index if not exists idx_places_destination_id on public.places(destination_id);

-- 3. Stays and Food recommendations
create table if not exists public.stays_and_food (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations(id) on delete cascade,
  kind text not null check (kind in ('stay','food')),
  name text not null,
  price_estimate text not null,
  note text not null default ''
);

create index if not exists idx_stays_and_food_destination_id on public.stays_and_food(destination_id);

-- 4. Saved destinations per user
create table if not exists public.saved_destinations (
  user_id uuid not null references auth.users(id) on delete cascade,
  destination_id uuid not null references public.destinations(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, destination_id)
);

-- 5. Trip places (places added to a user's trip)
create table if not exists public.trip_places (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips(id) on delete cascade,
  place_id uuid not null references public.places(id) on delete cascade,
  day int not null default 1 check (day >= 1),
  created_at timestamptz not null default now()
);

create index if not exists idx_trip_places_trip_id on public.trip_places(trip_id);

-- 6. Row Level Security
alter table public.places enable row level security;
alter table public.stays_and_food enable row level security;
alter table public.saved_destinations enable row level security;
alter table public.trip_places enable row level security;

-- Public read for published destinations & child tables
drop policy if exists "destinations_public_read" on public.destinations;
create policy "destinations_public_read" on public.destinations
  for select using (is_published = true);

drop policy if exists "places_public_read" on public.places;
create policy "places_public_read" on public.places
  for select using (
    exists (
      select 1 from public.destinations d
      where d.id = places.destination_id and d.is_published = true
    )
  );

drop policy if exists "stays_and_food_public_read" on public.stays_and_food;
create policy "stays_and_food_public_read" on public.stays_and_food
  for select using (
    exists (
      select 1 from public.destinations d
      where d.id = stays_and_food.destination_id and d.is_published = true
    )
  );

-- Authenticated user policies for saved_destinations
drop policy if exists "saved_destinations_own" on public.saved_destinations;
create policy "saved_destinations_own" on public.saved_destinations
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Authenticated user policies for trip_places (checked via parent trip)
drop policy if exists "trip_places_own" on public.trip_places;
create policy "trip_places_own" on public.trip_places
  for all to authenticated
  using (
    exists (
      select 1 from public.trips t
      where t.id = trip_places.trip_id and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.trips t
      where t.id = trip_places.trip_id and t.user_id = auth.uid()
    )
  );
