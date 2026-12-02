-- Place Images table, Storage bucket, and RLS
-- Run in Supabase SQL Editor after 202612020002_seed_places_and_details.sql

-- 1. Public Storage bucket for optimised WebP place images
insert into storage.buckets (id, name, public)
values ('place-images', 'place-images', true)
on conflict (id) do nothing;

-- 2. place_images metadata & attribution table
create table if not exists public.place_images (
  id uuid primary key default gen_random_uuid(),
  destination_id uuid references public.destinations(id) on delete cascade,
  place_id uuid references public.places(id) on delete cascade,
  storage_path text not null default '',
  alt_text text not null,
  source_url text not null default '',
  author text not null default '',
  license text not null default '',
  license_url text not null default '',
  attribution text not null default '',
  status text not null default 'missing' check (status in ('approved', 'needs_review', 'missing')),
  is_primary boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  constraint place_images_owner_check check (
    (destination_id is not null and place_id is null) or
    (destination_id is null and place_id is not null)
  )
);

create index if not exists idx_place_images_dest on public.place_images(destination_id);
create index if not exists idx_place_images_place on public.place_images(place_id);

-- 3. RLS: public select where status = 'approved'; no client writes
alter table public.place_images enable row level security;

drop policy if exists "place_images_public_approved" on public.place_images;
create policy "place_images_public_approved" on public.place_images
  for select using (status = 'approved');

-- 4. Seed destination hero images (from existing verified local assets)
insert into public.place_images (destination_id, storage_path, alt_text, source_url, author, license, license_url, attribution, status, is_primary, sort_order)
select id, '/images/destinations/ooty.jpg', 'Nilgiri tea estates and misty hills, Ooty', 'https://commons.wikimedia.org', 'Wikimedia Commons Contributor', 'CC BY-SA', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Wikimedia Commons (CC BY-SA)', 'approved', true, 1 from public.destinations where slug = 'ooty'
union all
select id, '/images/destinations/kodaikanal.jpg', 'Kodaikanal Lake surrounded by pine hills, Dindigul', 'https://commons.wikimedia.org', 'Wikimedia Commons Contributor', 'CC BY-SA', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Wikimedia Commons (CC BY-SA)', 'approved', true, 1 from public.destinations where slug = 'kodaikanal'
union all
select id, '/images/destinations/yercaud.jpg', 'Yercaud Shevaroy Hills and lake view, Salem', 'https://commons.wikimedia.org', 'Wikimedia Commons Contributor', 'CC BY-SA', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Wikimedia Commons (CC BY-SA)', 'approved', true, 1 from public.destinations where slug = 'yercaud'
union all
select id, '/images/destinations/madurai.jpg', 'Meenakshi Amman Temple gopuram, Madurai', 'https://commons.wikimedia.org', 'Wikimedia Commons Contributor', 'CC BY-SA', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Wikimedia Commons (CC BY-SA)', 'approved', true, 1 from public.destinations where slug = 'madurai'
union all
select id, '/images/destinations/mahabalipuram.jpg', 'Shore Temple overlooking Bay of Bengal, Mahabalipuram', 'https://commons.wikimedia.org', 'Wikimedia Commons Contributor', 'CC BY-SA', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Wikimedia Commons (CC BY-SA)', 'approved', true, 1 from public.destinations where slug = 'mahabalipuram'
union all
select id, '/images/destinations/rameshwaram.jpg', 'Pamban Sea Bridge, Rameswaram', 'https://commons.wikimedia.org', 'Wikimedia Commons Contributor', 'CC BY-SA', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Wikimedia Commons (CC BY-SA)', 'approved', true, 1 from public.destinations where slug = 'rameshwaram'
union all
select id, '/images/destinations/thanjavur.jpg', 'Brihadeeswarar Temple (Big Temple), Thanjavur', 'https://commons.wikimedia.org', 'Wikimedia Commons Contributor', 'CC BY-SA', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Wikimedia Commons (CC BY-SA)', 'approved', true, 1 from public.destinations where slug = 'thanjavur'
union all
select id, '/images/destinations/valparai.jpg', 'Valparai tea estates and ghat road, Coimbatore', 'https://commons.wikimedia.org', 'Wikimedia Commons Contributor', 'CC BY-SA', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Wikimedia Commons (CC BY-SA)', 'approved', true, 1 from public.destinations where slug = 'valparai'
union all
select id, '/images/destinations/kanyakumari.jpg', 'Vivekananda Rock Memorial at sunrise, Kanyakumari', 'https://commons.wikimedia.org', 'Wikimedia Commons Contributor', 'CC BY-SA', 'https://creativecommons.org/licenses/by-sa/4.0/', 'Wikimedia Commons (CC BY-SA)', 'approved', true, 1 from public.destinations where slug = 'kanyakumari'
union all
select id, '', 'Hogenakkal Falls with coracles, Dharmapuri', '', '', '', '', '', 'missing', true, 1 from public.destinations where slug = 'hogenakkal';
