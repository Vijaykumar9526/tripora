-- Atomic trip + activities generation RPC and Hogenakkal itinerary templates

-- 1. Seed Hogenakkal itinerary templates (Days 1, 2, 3)
delete from public.itinerary_templates
where destination_id in (select id from public.destinations where slug = 'hogenakkal');

insert into public.itinerary_templates (destination_id, day_no, start_time, duration_min, title, description, category, cost)
select id, 1, '07:00 AM', 150, 'Salem to Hogenakkal Drive', 'Morning TNSTC/cab journey via Dharmapuri and Pennagaram ghat stretch.', 'Transit', 350 from public.destinations where slug = 'hogenakkal'
union all
select id, 1, '10:00 AM', 120, 'Hogenakkal Main Falls & Coracle Ride', 'Traditional circular coracle boat ride across the Kaveri river gorge.', 'Outdoors', 750 from public.destinations where slug = 'hogenakkal'
union all
select id, 1, '01:30 PM', 90, 'Riverside Fish Fry & Lunch', 'Freshly prepared river fish fry and South Indian meals near the falls.', 'Dining', 350 from public.destinations where slug = 'hogenakkal'
union all
select id, 2, '08:30 AM', 120, 'Crocodile Park & Hanging Bridge', 'Morning walk across the hanging bridge and visit to the crocodile rehabilitation centre.', 'Sightseeing', 150 from public.destinations where slug = 'hogenakkal'
union all
select id, 2, '04:00 PM', 90, 'Melagiri Hills Viewpoint', 'Quiet evening overlook above the Kaveri valley.', 'Leisure', 100 from public.destinations where slug = 'hogenakkal'
union all
select id, 3, '09:00 AM', 150, 'Return to Salem', 'Morning checkout and return transit to Salem via Dharmapuri.', 'Departure', 350 from public.destinations where slug = 'hogenakkal';

-- 2. Atomic RPC to create a trip and generate its day-wise activities
create or replace function public.create_trip_with_activities(
  p_destination_id uuid,
  p_title text,
  p_origin text,
  p_start_date date,
  p_end_date date,
  p_travellers int,
  p_crew_type text,
  p_budget_per_person int,
  p_preferences text[],
  p_pace text
)
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_trip_id uuid;
  v_days int;
begin
  if v_user_id is null then
    raise exception 'Not authenticated';
  end if;

  v_days := greatest(1, (p_end_date - p_start_date) + 1);

  insert into public.trips (
    user_id, destination_id, title, origin, start_date, end_date,
    travellers, crew_type, budget_per_person, preferences, pace, status
  ) values (
    v_user_id, p_destination_id, p_title, p_origin, p_start_date, p_end_date,
    p_travellers, p_crew_type, p_budget_per_person, p_preferences, p_pace, 'draft'
  )
  returning id into v_trip_id;

  insert into public.trip_activities (
    trip_id, day_no, start_time, duration_min, title, description, category, cost, note
  )
  select
    v_trip_id, day_no, start_time, duration_min, title, description, category, cost, 'Generated from template'
  from public.itinerary_templates
  where destination_id = p_destination_id
    and day_no <= v_days
  order by day_no, start_time;

  return v_trip_id;
end;
$$;
