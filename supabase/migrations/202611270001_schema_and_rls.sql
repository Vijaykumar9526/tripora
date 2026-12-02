-- Tripora Supabase Schema, RLS Policies, Triggers & Functions

create extension if not exists pgcrypto;

-- 1. Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  avatar_url text,
  home_city text not null default 'Salem',
  created_at timestamptz not null default now()
);

-- 2. Destinations catalogue
create table if not exists public.destinations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  district text not null,
  tagline text not null,
  category text not null check (
    category in ('Hill Stations', 'Heritage & Coastal', 'Wildlife & Nature', 'Temple Trails')
  ),
  image_url text not null,
  rating numeric(2,1) not null default 4.7,
  review_count integer not null default 1000,
  temp_c integer not null,
  weather_label text not null,
  travel_hours numeric(4,1) not null,
  days integer not null check (days >= 1),
  nights integer not null check (nights >= 0),
  ideal_for text not null,
  route text not null,
  permits text not null,
  food text not null,
  tags text[] not null default '{}'
);

-- 3. Destination costs (per person estimates)
create table if not exists public.destination_costs (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations (id) on delete cascade,
  label text not null,
  type text not null check (type in ('stay', 'transit', 'food', 'activity', 'passes')),
  amount_per_person integer not null check (amount_per_person >= 0)
);

-- 4. Trips
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  destination_id uuid not null references public.destinations (id) on delete restrict,
  title text not null,
  origin text not null default 'Salem',
  start_date date not null,
  end_date date not null,
  travellers integer not null default 2 check (travellers >= 1 and travellers <= 20),
  crew_type text not null default 'Friends' check (crew_type in ('Family', 'Friends', 'Solo')),
  budget_per_person integer not null check (budget_per_person >= 0),
  preferences text[] not null default '{}',
  pace text not null default 'Relaxed' check (pace in ('Relaxed', 'Action Packed')),
  status text not null default 'draft' check (status in ('draft', 'confirmed', 'cancelled')),
  share_token text unique,
  created_at timestamptz not null default now(),
  constraint trips_date_order check (end_date >= start_date)
);

-- 5. Trip activities (checked via parent trip)
create table if not exists public.trip_activities (
  id uuid primary key default gen_random_uuid(),
  trip_id uuid not null references public.trips (id) on delete cascade,
  day_no integer not null check (day_no >= 1),
  start_time text not null,
  duration_min integer not null check (duration_min > 0),
  title text not null,
  description text not null,
  category text not null,
  cost integer not null default 0 check (cost >= 0),
  note text
);

-- 6. Compare selections (max 3 per user)
create table if not exists public.compare_selections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  destination_id uuid not null references public.destinations (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, destination_id)
);

-- 7. Recently viewed
create table if not exists public.recently_viewed (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  destination_id uuid not null references public.destinations (id) on delete cascade,
  viewed_at timestamptz not null default now(),
  unique (user_id, destination_id)
);

-- 8. Routes (simulated demo tracking waypoints)
create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid unique not null references public.destinations (id) on delete cascade,
  waypoints jsonb not null,
  hairpins integer not null default 0,
  start_elevation integer not null default 0,
  end_elevation integer not null default 0
);

-- 9. Itinerary templates
create table if not exists public.itinerary_templates (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid not null references public.destinations (id) on delete cascade,
  day_no integer not null check (day_no >= 1),
  start_time text not null,
  duration_min integer not null check (duration_min > 0),
  title text not null,
  description text not null,
  category text not null,
  cost integer not null default 0 check (cost >= 0),
  note text
);

-- Indexes
create index if not exists idx_destination_costs_dest on public.destination_costs (destination_id);
create index if not exists idx_trips_user on public.trips (user_id, start_date);
create index if not exists idx_trip_activities_trip on public.trip_activities (trip_id, day_no, start_time);
create index if not exists idx_compare_user on public.compare_selections (user_id);
create index if not exists idx_recent_user on public.recently_viewed (user_id, viewed_at desc);
create index if not exists idx_templates_dest on public.itinerary_templates (destination_id, day_no);

-- Enable RLS on EVERY table
alter table public.profiles enable row level security;
alter table public.destinations enable row level security;
alter table public.destination_costs enable row level security;
alter table public.trips enable row level security;
alter table public.trip_activities enable row level security;
alter table public.compare_selections enable row level security;
alter table public.recently_viewed enable row level security;
alter table public.routes enable row level security;
alter table public.itinerary_templates enable row level security;

-- Profiles policies
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles for select to authenticated
  using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles for insert to authenticated
  with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles for update to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Catalogue tables: read-only to signed-in users
drop policy if exists "destinations_read_authenticated" on public.destinations;
create policy "destinations_read_authenticated"
  on public.destinations for select to authenticated
  using (true);

drop policy if exists "destination_costs_read_authenticated" on public.destination_costs;
create policy "destination_costs_read_authenticated"
  on public.destination_costs for select to authenticated
  using (true);

drop policy if exists "routes_read_authenticated" on public.routes;
create policy "routes_read_authenticated"
  on public.routes for select to authenticated
  using (true);

drop policy if exists "itinerary_templates_read_authenticated" on public.itinerary_templates;
create policy "itinerary_templates_read_authenticated"
  on public.itinerary_templates for select to authenticated
  using (true);

-- Trips policies
drop policy if exists "trips_own_all" on public.trips;
create policy "trips_own_all"
  on public.trips for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Trip activities checked through parent trip
drop policy if exists "trip_activities_via_parent_trip" on public.trip_activities;
create policy "trip_activities_via_parent_trip"
  on public.trip_activities for all to authenticated
  using (
    exists (
      select 1 from public.trips t
      where t.id = trip_activities.trip_id
        and t.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.trips t
      where t.id = trip_activities.trip_id
        and t.user_id = auth.uid()
    )
  );

-- Compare selections policies
drop policy if exists "compare_selections_own_all" on public.compare_selections;
create policy "compare_selections_own_all"
  on public.compare_selections for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Recently viewed policies
drop policy if exists "recently_viewed_own_all" on public.recently_viewed;
create policy "recently_viewed_own_all"
  on public.recently_viewed for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Enforce max 3 compare selections per user
create or replace function public.enforce_max_compare_selections()
returns trigger
language plpgsql
as $$
declare
  v_count integer;
begin
  select count(*) into v_count
  from public.compare_selections
  where user_id = new.user_id;

  if v_count >= 3 then
    raise exception 'Maximum of 3 destinations can be added to comparison';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_max_compare_selections on public.compare_selections;
create trigger trg_max_compare_selections
  before insert on public.compare_selections
  for each row
  execute function public.enforce_max_compare_selections();

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url, home_city)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'avatar_url',
    coalesce(nullif(trim(new.raw_user_meta_data->>'home_city'), ''), 'Salem')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- Public read-only share function: returns ONLY shared itinerary, zero personal data
create or replace function public.get_shared_trip(p_token text)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_trip record;
  v_activities jsonb;
  v_dest_cost integer;
begin
  if p_token is null or length(trim(p_token)) < 12 then
    return null;
  end if;

  select
    t.id,
    t.title,
    t.origin,
    t.start_date,
    t.end_date,
    t.travellers,
    t.crew_type,
    t.budget_per_person,
    t.pace,
    t.status,
    d.id as destination_id,
    d.name as destination_name,
    d.district as destination_district,
    d.tagline as destination_tagline,
    d.image_url as destination_image_url,
    d.temp_c,
    d.weather_label
  into v_trip
  from public.trips t
  join public.destinations d on d.id = t.destination_id
  where t.share_token = p_token
    and t.status <> 'cancelled'
  limit 1;

  if not found then
    return null;
  end if;

  select coalesce(sum(dc.amount_per_person), 0)
  into v_dest_cost
  from public.destination_costs dc
  where dc.destination_id = v_trip.destination_id;

  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', a.id,
        'day_no', a.day_no,
        'start_time', a.start_time,
        'duration_min', a.duration_min,
        'title', a.title,
        'description', a.description,
        'category', a.category,
        'cost', a.cost,
        'note', a.note
      )
      order by a.day_no, a.start_time
    ),
    '[]'::jsonb
  )
  into v_activities
  from public.trip_activities a
  where a.trip_id = v_trip.id;

  return jsonb_build_object(
    'id', v_trip.id,
    'title', v_trip.title,
    'origin', v_trip.origin,
    'start_date', v_trip.start_date,
    'end_date', v_trip.end_date,
    'travellers', v_trip.travellers,
    'crew_type', v_trip.crew_type,
    'budget_per_person', v_trip.budget_per_person,
    'estimated_cost_per_person', v_dest_cost,
    'pace', v_trip.pace,
    'status', v_trip.status,
    'destination', jsonb_build_object(
      'name', v_trip.destination_name,
      'district', v_trip.destination_district,
      'tagline', v_trip.destination_tagline,
      'image_url', v_trip.destination_image_url,
      'temp_c', v_trip.temp_c,
      'weather_label', v_trip.weather_label
    ),
    'activities', v_activities
  );
end;
$$;

revoke all on function public.get_shared_trip(text) from public;
grant execute on function public.get_shared_trip(text) to anon, authenticated;

-- Per-user demo trip & selection seeder (dates relative to Asia/Kolkata today)
create or replace function public.load_sample_data()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_today date := (now() at time zone 'Asia/Kolkata')::date;
  v_existing_trips integer;
  v_kodai_id uuid;
  v_ooty_id uuid;
  v_yercaud_id uuid;
  v_rameshwaram_id uuid;
  v_valparai_id uuid;
  v_thanjavur_id uuid;
  v_kanyakumari_id uuid;
  v_trip_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required';
  end if;

  select count(*) into v_existing_trips from public.trips where user_id = v_user_id;
  if v_existing_trips > 0 then
    return jsonb_build_object('seeded', false, 'message', 'Sample trips already exist for your account.');
  end if;

  select id into v_kodai_id from public.destinations where slug = 'kodaikanal';
  select id into v_ooty_id from public.destinations where slug = 'ooty';
  select id into v_yercaud_id from public.destinations where slug = 'yercaud';
  select id into v_rameshwaram_id from public.destinations where slug = 'rameshwaram';
  select id into v_valparai_id from public.destinations where slug = 'valparai';
  select id into v_thanjavur_id from public.destinations where slug = 'thanjavur';
  select id into v_kanyakumari_id from public.destinations where slug = 'kanyakumari';

  -- 1. Active confirmed trip (3 days / 2 nights spanning today in Asia/Kolkata)
  insert into public.trips (
    user_id, destination_id, title, origin, start_date, end_date,
    travellers, crew_type, budget_per_person, preferences, pace, status
  ) values (
    v_user_id, v_kodai_id, '3-Day Kodaikanal Alpine Escape', 'Salem',
    v_today - 1, v_today + 1, 2, 'Friends', 10000,
    array['Nature', 'Adventure'], 'Relaxed', 'confirmed'
  ) returning id into v_trip_id;

  insert into public.trip_activities (trip_id, day_no, start_time, duration_min, title, description, category, cost, note)
  select v_trip_id, day_no, start_time, duration_min, title, description, category, cost, note
  from public.itinerary_templates
  where destination_id = v_kodai_id;

  -- 2. Upcoming confirmed trip
  insert into public.trips (
    user_id, destination_id, title, origin, start_date, end_date,
    travellers, crew_type, budget_per_person, preferences, pace, status
  ) values (
    v_user_id, v_ooty_id, 'Ooty & Nilgiri Heritage Toy Train', 'Salem',
    v_today + 8, v_today + 10, 2, 'Family', 10000,
    array['Nature', 'Culture'], 'Relaxed', 'confirmed'
  ) returning id into v_trip_id;

  insert into public.trip_activities (trip_id, day_no, start_time, duration_min, title, description, category, cost, note)
  select v_trip_id, day_no, start_time, duration_min, title, description, category, cost, note
  from public.itinerary_templates
  where destination_id = v_ooty_id;

  -- 3. Upcoming draft trip
  insert into public.trips (
    user_id, destination_id, title, origin, start_date, end_date,
    travellers, crew_type, budget_per_person, preferences, pace, status
  ) values (
    v_user_id, v_rameshwaram_id, 'Rameshwaram & Dhanushkodi Coastal', 'Salem',
    v_today + 24, v_today + 26, 2, 'Friends', 5000,
    array['Culture', 'Relaxation'], 'Relaxed', 'draft'
  ) returning id into v_trip_id;

  insert into public.trip_activities (trip_id, day_no, start_time, duration_min, title, description, category, cost, note)
  select v_trip_id, day_no, start_time, duration_min, title, description, category, cost, note
  from public.itinerary_templates
  where destination_id = v_rameshwaram_id;

  -- 4. Completed trip
  insert into public.trips (
    user_id, destination_id, title, origin, start_date, end_date,
    travellers, crew_type, budget_per_person, preferences, pace, status
  ) values (
    v_user_id, v_valparai_id, 'Valparai Cloud Tea Valleys', 'Salem',
    v_today - 20, v_today - 18, 2, 'Solo', 5600,
    array['Nature', 'Relaxation'], 'Relaxed', 'confirmed'
  ) returning id into v_trip_id;

  insert into public.trip_activities (trip_id, day_no, start_time, duration_min, title, description, category, cost, note)
  select v_trip_id, day_no, start_time, duration_min, title, description, category, cost, note
  from public.itinerary_templates
  where destination_id = v_valparai_id;

  -- Seed compare selections (Ooty, Kodaikanal, Yercaud) if empty
  if not exists (select 1 from public.compare_selections where user_id = v_user_id) then
    insert into public.compare_selections (user_id, destination_id) values
      (v_user_id, v_ooty_id),
      (v_user_id, v_kodai_id),
      (v_user_id, v_yercaud_id)
    on conflict do nothing;
  end if;

  -- Seed recently viewed if empty
  if not exists (select 1 from public.recently_viewed where user_id = v_user_id) then
    insert into public.recently_viewed (user_id, destination_id, viewed_at) values
      (v_user_id, v_thanjavur_id, now() - interval '1 hour'),
      (v_user_id, v_valparai_id, now() - interval '2 hours'),
      (v_user_id, v_kanyakumari_id, now() - interval '3 hours')
    on conflict do nothing;
  end if;

  return jsonb_build_object('seeded', true, 'message', 'Loaded 4 sample Tamil Nadu trips and comparison picks.');
end;
$$;

revoke all on function public.load_sample_data() from public;
grant execute on function public.load_sample_data() to authenticated;
