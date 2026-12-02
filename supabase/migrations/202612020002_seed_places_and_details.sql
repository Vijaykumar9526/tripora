-- Seed Place Details, Places to Visit, and Stays & Food for Tamil Nadu destinations
-- Safe to re-run (uses upsert / delete-insert by destination)

-- Ensure Hogenakkal exists in destinations
insert into public.destinations (
  name, slug, district, tagline, category, image_url, rating, review_count,
  temp_c, weather_label, travel_hours, days, nights, ideal_for, route, permits, food, tags
) values (
  'Hogenakkal', 'hogenakkal', 'Dharmapuri', 'Niagara of India • Coracle rides & waterfalls',
  'Wildlife & Nature', '', 4.5, 2400,
  27, 'Warm & Breezy', 2.5, 2, 1,
  'Day trips & waterfall lovers', 'Salem → Dharmapuri → Hogenakkal (TNSTC/Car)', 'Coracle boat ticket',
  'Freshly fried river fish & local meals', array['Waterfalls', 'Coracle Ride', 'River']
) on conflict (slug) do nothing;

-- Update destination rich details
update public.destinations set
  short_description = 'Cool Nilgiri hill station famous for tea estates, botanical gardens, and the UNESCO Nilgiri Mountain Railway.',
  description = 'Udhagamandalam (Ooty) sits at 2,240m in the Nilgiri Hills. Known for misty mornings, colonial-era gardens, Doddabetta Peak, and scenic toy train rides from Mettupalayam to Coonoor and Ooty.',
  best_time = 'Oct – Jun',
  distance_from_salem_km = 205,
  travel_time_from_salem = '5.5 hrs (TNSTC / Car)',
  budget_per_person_min = 6500,
  budget_per_person_max = 9500,
  weather_note = 'Chilly evenings (10–18°C); carry a light jacket year-round.',
  how_to_reach = '{"road":"NH544 via Coimbatore & Mettupalayam (TNSTC/SETC buses)","rail":"Mettupalayam → Ooty Nilgiri Mountain Railway","air":"Coimbatore International Airport (CJB)"}'::jsonb,
  nearest_airport = 'Coimbatore (CJB) – ~88 km',
  nearest_railway_station = 'Udhagamandalam (UAM) / Mettupalayam (MTP)',
  local_food = array['Nilgiri Homemade Chocolates', 'Varkey', 'Filter Coffee', 'Ooty Tea'],
  travel_tips = array['Book Nilgiri Mountain Railway tickets in advance', 'Nilgiris e-Pass required for private vehicles during peak season', 'Start Doddabetta visit before 9 AM to avoid mist'],
  latitude = 11.4102, longitude = 76.6950, is_published = true
where slug = 'ooty';

update public.destinations set
  short_description = 'Misty Palani Hills retreat with star-shaped Kodai Lake, pine forests, and dramatic Pillar Rocks.',
  description = 'Kodaikanal is a serene hill station in Dindigul district, perched at 2,133m. Famous for Coaker''s Walk, Bryant Park, Berijam Lake forest reserve, and cool shola forests.',
  best_time = 'Sep – May',
  distance_from_salem_km = 230,
  travel_time_from_salem = '5.5 hrs via Dindigul',
  budget_per_person_min = 6000,
  budget_per_person_max = 8800,
  weather_note = 'Pleasant days (16–22°C), misty afternoons.',
  how_to_reach = '{"road":"Salem → Dindigul → Batlagundu → Kodaikanal (TNSTC/SETC)","rail":"Kodai Road (KQN) – 80 km from town","air":"Madurai Airport (IXM) – ~120 km"}'::jsonb,
  nearest_airport = 'Madurai (IXM) – ~120 km',
  nearest_railway_station = 'Kodai Road (KQN)',
  local_food = array['Homemade Chocolates', 'Plums & Pears', 'Chettinad Meals', 'Hot Eucalyptus Tea'],
  travel_tips = array['Apply early for Berijam Lake forest permit', 'Carry cash for local boat & cycle rentals', 'Fog is common on ghat curves after 4 PM'],
  latitude = 10.2381, longitude = 77.4892, is_published = true
where slug = 'kodaikanal';

update public.destinations set
  short_description = 'Quick weekend hill getaway in the Shevaroy Hills right above Salem, with coffee estates and Emerald Lake.',
  description = 'Yercaud is Salem''s closest hill station at 1,515m in the Eastern Ghats. Ideal for relaxed weekend drives up the 20 hairpin bends, coffee estate walks, and quiet viewpoints.',
  best_time = 'Oct – Jun',
  distance_from_salem_km = 32,
  travel_time_from_salem = '1 hr (20 Hairpin Bends)',
  budget_per_person_min = 4200,
  budget_per_person_max = 6500,
  weather_note = 'Mild and breezy (18–25°C).',
  how_to_reach = '{"road":"Salem → Yercaud Ghat Road (frequent TNSTC buses & cabs)","rail":"Salem Junction (SA) – 35 km","air":"Salem Airport (SXV) / Trichy (TRZ)"}'::jsonb,
  nearest_airport = 'Salem (SXV) – ~48 km',
  nearest_railway_station = 'Salem Junction (SA)',
  local_food = array['Salem Thattu Vadai', 'Estate Filter Coffee', 'Pepper Chicken'],
  travel_tips = array['No e-Pass needed', 'Visit Lady''s Seat at sunset', 'Kiliyur Falls is best after monsoon'],
  latitude = 11.7753, longitude = 78.2093, is_published = true
where slug = 'yercaud';

update public.destinations set
  short_description = 'Ancient temple city on the Vaigai River, home to the iconic Meenakshi Amman Temple and vibrant food streets.',
  description = 'Madurai is one of India''s oldest continuously inhabited cities, celebrated for Dravidian temple architecture, Thirumalai Nayakkar Mahal, and late-night street food.',
  best_time = 'Oct – Mar',
  distance_from_salem_km = 235,
  travel_time_from_salem = '4.5 hrs via NH44',
  budget_per_person_min = 4000,
  budget_per_person_max = 6500,
  weather_note = 'Warm plains (24–34°C); mornings and evenings are best.',
  how_to_reach = '{"road":"NH44 Salem → Karur → Dindigul → Madurai (SETC/TNSTC)","rail":"Madurai Junction (MDU)","air":"Madurai Airport (IXM)"}'::jsonb,
  nearest_airport = 'Madurai (IXM) – ~12 km',
  nearest_railway_station = 'Madurai Junction (MDU)',
  local_food = array['Jigarthanda', 'Kari Dosa', 'Paruthi Paal', 'Madurai Bun Parotta'],
  travel_tips = array['Dress modestly for Meenakshi Temple', 'Phones/cameras have locker rules at temple gates', 'Try Jigarthanda near Vilakkuthoon'],
  latitude = 9.9252, longitude = 78.1198, is_published = true
where slug = 'madurai';

update public.destinations set
  short_description = 'Chola heritage capital featuring the UNESCO Brihadeeswarar Temple and Saraswathi Mahal Library.',
  description = 'Thanjavur is the cultural heartland of Tamil Nadu, renowned for the 11th-century Big Temple, Chola bronze art, Thanjavur paintings, and classical music.',
  best_time = 'Nov – Feb',
  distance_from_salem_km = 195,
  travel_time_from_salem = '4 hrs via Trichy',
  budget_per_person_min = 4500,
  budget_per_person_max = 6500,
  weather_note = 'Warm & humid (23–33°C).',
  how_to_reach = '{"road":"Salem → Namakkal → Trichy → Thanjavur (TNSTC)","rail":"Thanjavur Junction (TJ)","air":"Tiruchirappalli Airport (TRZ) – ~60 km"}'::jsonb,
  nearest_airport = 'Tiruchirappalli (TRZ) – ~60 km',
  nearest_railway_station = 'Thanjavur Junction (TJ)',
  local_food = array['Thanjavur Degree Coffee', 'Thavala Vadai', 'Ashoka Halwa'],
  travel_tips = array['Visit Brihadeeswarar Temple early morning or at sunset', 'Check Royal Palace Museum timings'],
  latitude = 10.7870, longitude = 79.1378, is_published = true
where slug = 'thanjavur';

update public.destinations set
  short_description = 'Sacred island town linked by Pamban Bridge, with Ramanathaswamy Temple and Dhanushkodi.',
  description = 'Rameswaram sits on Pamban Island in the Gulf of Mannar. Known for its long temple corridors, 22 sacred theerthams, Pamban sea bridge, and the windswept ruins of Dhanushkodi.',
  best_time = 'Oct – Apr',
  distance_from_salem_km = 400,
  travel_time_from_salem = '7.5 hrs via Madurai',
  budget_per_person_min = 4000,
  budget_per_person_max = 6000,
  weather_note = 'Coastal breeze (25–32°C).',
  how_to_reach = '{"road":"Salem → Madurai → Ramanathapuram → Rameswaram (SETC)","rail":"Rameswaram (RMM)","air":"Madurai Airport (IXM) – ~175 km"}'::jsonb,
  nearest_airport = 'Madurai (IXM) – ~175 km',
  nearest_railway_station = 'Rameswaram (RMM)',
  local_food = array['Fresh Seafood Thali', 'South Indian Filter Coffee', 'Coconut Rice'],
  travel_tips = array['Dhanushkodi closes before dusk (check locally)', 'Carry spare clothes if taking theertham bath'],
  latitude = 9.2876, longitude = 79.3129, is_published = true
where slug = 'rameshwaram';

update public.destinations set
  short_description = 'India''s southernmost tip where three seas meet, with Vivekananda Rock Memorial and sunrise views.',
  description = 'Kanyakumari offers panoramic sunrise and sunset views over the confluence of the Bay of Bengal, Indian Ocean, and Arabian Sea, alongside historic memorials.',
  best_time = 'Oct – Mar',
  distance_from_salem_km = 445,
  travel_time_from_salem = '8 hrs via NH44',
  budget_per_person_min = 5500,
  budget_per_person_max = 8000,
  weather_note = 'Breezy coastal weather (24–31°C).',
  how_to_reach = '{"road":"NH44 Salem → Madurai → Tirunelveli → Kanyakumari (SETC)","rail":"Kanyakumari (CAPE)","air":"Thiruvananthapuram (TRV) – ~90 km"}'::jsonb,
  nearest_airport = 'Thiruvananthapuram (TRV) – ~90 km',
  nearest_railway_station = 'Kanyakumari (CAPE)',
  local_food = array['Nanjil Nadu Fish Curry', 'Banana Chips', 'Appam & Stew'],
  travel_tips = array['Ferry to Vivekananda Rock starts around 8 AM (check locally)', 'Reach Sunrise Point by 5:45 AM'],
  latitude = 8.0883, longitude = 77.5385, is_published = true
where slug = 'kanyakumari';

update public.destinations set
  short_description = 'UNESCO Pallava coastal town famous for Shore Temple, Pancha Rathas, and surf-friendly beaches.',
  description = 'Mahabalipuram (Mamallapuram) showcases 7th–8th century Pallava rock-cut monuments along the Coromandel Coast, just south of Chennai.',
  best_time = 'Nov – Feb',
  distance_from_salem_km = 330,
  travel_time_from_salem = '6 hrs via Tindivanam',
  budget_per_person_min = 4000,
  budget_per_person_max = 6000,
  weather_note = 'Coastal & sunny (24–32°C).',
  how_to_reach = '{"road":"Salem → Villupuram → Tindivanam → ECR Mahabalipuram","rail":"Chengalpattu (CGL) – 30 km","air":"Chennai Airport (MAA) – ~55 km"}'::jsonb,
  nearest_airport = 'Chennai (MAA) – ~55 km',
  nearest_railway_station = 'Chengalpattu (CGL)',
  local_food = array['Grilled Sea Bass', 'Kanchipuram Idli', 'Tender Coconut'],
  travel_tips = array['Buy combined ASI ticket for Shore Temple & Pancha Rathas', 'Visit Shore Temple at sunrise'],
  latitude = 12.6208, longitude = 80.1945, is_published = true
where slug = 'mahabalipuram';

update public.destinations set
  short_description = 'Dramatic Kaveri river waterfalls and traditional coracle boat rides near Dharmapuri.',
  description = 'Hogenakkal Falls is a scenic gorge where the Kaveri River splits into multiple cascades. Popular for coracle rides, oil massages, and fresh river fish.',
  best_time = 'Jul – Feb',
  distance_from_salem_km = 115,
  travel_time_from_salem = '2.5 hrs via Dharmapuri',
  budget_per_person_min = 2500,
  budget_per_person_max = 4500,
  weather_note = 'Warm & humid (24–32°C).',
  how_to_reach = '{"road":"Salem → Dharmapuri → Pennagaram → Hogenakkal (TNSTC)","rail":"Dharmapuri (DPJ) – 46 km","air":"Salem (SXV) – ~105 km"}'::jsonb,
  nearest_airport = 'Salem (SXV) – ~105 km',
  nearest_railway_station = 'Dharmapuri (DPJ)',
  local_food = array['Freshly Fried River Fish', 'Ragi Mudde', 'Local Meals'],
  travel_tips = array['Coracle rides may close during heavy monsoon floods (check locally)', 'Wear non-slip footwear near wet rocks'],
  latitude = 12.1182, longitude = 77.7770, is_published = true
where slug = 'hogenakkal';

-- Clear old places & stays_and_food for idempotency
delete from public.places;
delete from public.stays_and_food;

-- Seed Places to Visit (Ooty)
insert into public.places (destination_id, name, type, description, image_url, opening_hours, entry_fee_estimate, recommended_duration_minutes, latitude, longitude, sort_order)
select id, 'Government Botanical Garden', 'garden', '55-acre terraced garden dating to 1848 with rare ferns, orchids, and a fossilized tree trunk.', '/images/destinations/ooty.jpg', '7:00 AM – 6:30 PM', '₹50 (est.)', 90, 11.4186, 76.7114, 1 from public.destinations where slug = 'ooty'
union all
select id, 'Ooty Lake & Boat House', 'lake', 'Artificial lake surrounded by eucalyptus groves offering paddle and row boating.', '/images/destinations/ooty.jpg', '9:00 AM – 6:00 PM', '₹20 entry + boat (est.)', 75, 11.4048, 76.6872, 2 from public.destinations where slug = 'ooty'
union all
select id, 'Doddabetta Peak', 'viewpoint', 'Highest peak in the Nilgiris at 2,637m with panoramic valley views.', '/images/destinations/ooty.jpg', '7:00 AM – 6:00 PM', '₹10 (est.)', 60, 11.4008, 76.7358, 3 from public.destinations where slug = 'ooty'
union all
select id, 'Tea Factory & Museum', 'museum', 'Learn CTC tea processing and sample fresh Nilgiri tea.', '/images/destinations/ooty.jpg', '9:00 AM – 6:00 PM', '₹20 (est.)', 45, 11.4042, 76.7235, 4 from public.destinations where slug = 'ooty';

-- Seed Places (Kodaikanal)
insert into public.places (destination_id, name, type, description, image_url, opening_hours, entry_fee_estimate, recommended_duration_minutes, latitude, longitude, sort_order)
select id, 'Kodaikanal Lake', 'lake', 'Iconic star-shaped man-made lake ideal for cycling and row boating.', '/images/destinations/kodaikanal.jpg', '6:00 AM – 6:00 PM', 'Free (boat extra)', 90, 10.2345, 77.4865, 1 from public.destinations where slug = 'kodaikanal'
union all
select id, 'Coaker''s Walk', 'viewpoint', '1-km paved cliffside promenade with sweeping views of the plains.', '/images/destinations/kodaikanal.jpg', '7:00 AM – 7:00 PM', '₹20 (est.)', 45, 10.2305, 77.4932, 2 from public.destinations where slug = 'kodaikanal'
union all
select id, 'Bryant Park', 'garden', 'Botanical park famous for rose terraces, glasshouse, and annual flower show.', '/images/destinations/kodaikanal.jpg', '9:00 AM – 6:00 PM', '₹30 (est.)', 60, 10.2330, 77.4926, 3 from public.destinations where slug = 'kodaikanal'
union all
select id, 'Pillar Rocks', 'viewpoint', 'Three 122m vertical granite boulders often shrouded in mountain mist.', '/images/destinations/kodaikanal.jpg', '9:00 AM – 4:00 PM', '₹10 (est.)', 45, 10.2116, 77.4660, 4 from public.destinations where slug = 'kodaikanal';

-- Seed Places (Yercaud)
insert into public.places (destination_id, name, type, description, image_url, opening_hours, entry_fee_estimate, recommended_duration_minutes, latitude, longitude, sort_order)
select id, 'Emerald Lake (Yercaud Lake)', 'lake', 'Natural-looking hill lake surrounded by gardens and boating facilities.', '/images/destinations/yercaud.jpg', '9:00 AM – 5:30 PM', 'Free (boat extra)', 60, 11.7788, 78.2094, 1 from public.destinations where slug = 'yercaud'
union all
select id, 'Lady''s Seat', 'viewpoint', 'Rocky overlook offering views of Salem city lights and the ghat road.', '/images/destinations/yercaud.jpg', 'Open 24 hrs', 'Free', 40, 11.7689, 78.2063, 2 from public.destinations where slug = 'yercaud'
union all
select id, 'Kiliyur Falls', 'falls', '300-foot waterfall accessed via stone steps through coffee estates.', '/images/destinations/yercaud.jpg', '8:00 AM – 4:00 PM', 'Free', 90, 11.7972, 78.2007, 3 from public.destinations where slug = 'yercaud';

-- Seed Places (Madurai)
insert into public.places (destination_id, name, type, description, image_url, opening_hours, entry_fee_estimate, recommended_duration_minutes, latitude, longitude, sort_order)
select id, 'Meenakshi Amman Temple', 'temple', 'Historic Dravidian temple complex with towering gopurams and 1000-pillar hall.', '/images/destinations/madurai.jpg', '5:00 AM – 12:30 PM, 4:00 PM – 9:30 PM', 'Free (special darshan extra)', 120, 9.9195, 78.1193, 1 from public.destinations where slug = 'madurai'
union all
select id, 'Thirumalai Nayakkar Mahal', 'fort', '17th-century Indo-Saracenic palace with massive stucco pillars.', '/images/destinations/madurai.jpg', '9:00 AM – 5:00 PM', '₹10 (est.)', 60, 9.9151, 78.1238, 2 from public.destinations where slug = 'madurai'
union all
select id, 'Gandhi Memorial Museum', 'museum', 'Peace museum housed in the historic Tamukkam Palace.', '/images/destinations/madurai.jpg', '10:00 AM – 1:00 PM, 2:00 PM – 5:30 PM', 'Free', 60, 9.9301, 78.1386, 3 from public.destinations where slug = 'madurai';

-- Seed Places (Thanjavur, Rameswaram, Kanyakumari, Mahabalipuram, Hogenakkal)
insert into public.places (destination_id, name, type, description, image_url, opening_hours, entry_fee_estimate, recommended_duration_minutes, latitude, longitude, sort_order)
select id, 'Brihadeeswarar Temple', 'temple', 'UNESCO Chola masterpiece built by Raja Raja Chola I in 1010 CE.', '/images/destinations/thanjavur.jpg', '6:00 AM – 12:30 PM, 4:00 PM – 8:30 PM', 'Free', 120, 10.7828, 79.1318, 1 from public.destinations where slug = 'thanjavur'
union all
select id, 'Thanjavur Maratha Palace & Museum', 'museum', 'Royal complex housing Saraswathi Mahal Library and Chola bronzes.', '/images/destinations/thanjavur.jpg', '9:00 AM – 6:00 PM', '₹50 (est.)', 90, 10.7916, 79.1367, 2 from public.destinations where slug = 'thanjavur'
union all
select id, 'Ramanathaswamy Temple', 'temple', 'Famous for the longest pillared corridor in India and 22 sacred wells.', '/images/destinations/rameshwaram.jpg', '5:00 AM – 1:00 PM, 3:00 PM – 9:00 PM', 'Free', 120, 9.2881, 79.3174, 1 from public.destinations where slug = 'rameshwaram'
union all
select id, 'Dhanushkodi Beach & Ghost Town', 'beach', 'Scenic sandbar tip where the Bay of Bengal meets the Indian Ocean.', '/images/destinations/rameshwaram.jpg', '6:00 AM – 5:00 PM', 'Free', 120, 9.1518, 79.4460, 2 from public.destinations where slug = 'rameshwaram'
union all
select id, 'Vivekananda Rock Memorial', 'temple', 'Iconic sea-rock monument reached by a short ferry ride.', '/images/destinations/kanyakumari.jpg', '8:00 AM – 4:00 PM', '₹75 ferry (est.)', 90, 8.0781, 77.5554, 1 from public.destinations where slug = 'kanyakumari'
union all
select id, 'Triveni Sangam & Sunset Point', 'beach', 'Confluence of three seas with dramatic sunrise and sunset views.', '/images/destinations/kanyakumari.jpg', 'Open 24 hrs', 'Free', 60, 8.0793, 77.5504, 2 from public.destinations where slug = 'kanyakumari'
union all
select id, 'Shore Temple', 'temple', '8th-century UNESCO Pallava granite temple overlooking the Bay of Bengal.', '/images/destinations/mahabalipuram.jpg', '6:00 AM – 6:00 PM', '₹40 (est.)', 60, 12.6164, 80.1993, 1 from public.destinations where slug = 'mahabalipuram'
union all
select id, 'Pancha Rathas', 'fort', 'Monolithic rock-cut chariot shrines carved from single granite boulders.', '/images/destinations/mahabalipuram.jpg', '6:00 AM – 6:00 PM', 'Included in ASI ticket', 60, 12.6090, 80.1897, 2 from public.destinations where slug = 'mahabalipuram'
union all
select id, 'Hogenakkal Main Falls & Coracle Point', 'falls', 'Cascading Kaveri river gorge with traditional circular coracle boat rides.', '/images/destinations/valparai.jpg', '7:00 AM – 5:30 PM', 'Check locally', 120, 12.1182, 77.7770, 1 from public.destinations where slug = 'hogenakkal';

-- Seed Hogenakkal costs (per person from Salem)
insert into public.destination_costs (destination_id, label, type, amount_per_person)
select id, 'Riverside Homestay (1N)', 'stay', 1400 from public.destinations where slug = 'hogenakkal'
union all
select id, 'TNSTC / Cab from Salem', 'transit', 700 from public.destinations where slug = 'hogenakkal'
union all
select id, 'Coracle Ride & River Fish Meals', 'food', 1100 from public.destinations where slug = 'hogenakkal';

-- Seed Stays & Food (3 stays + 3 food for key destinations, and samples for others)
insert into public.stays_and_food (destination_id, kind, name, price_estimate, note)
select id, 'stay', 'Nilgiri Heritage Homestay', '₹2,400 – ₹3,400 / night (est.)', 'Close to Botanical Garden' from public.destinations where slug = 'ooty'
union all
select id, 'stay', 'TTDC Hotel Tamil Nadu Ooty', '₹2,000 – ₹3,000 / night (est.)', 'Government-run, central location' from public.destinations where slug = 'ooty'
union all
select id, 'food', 'Nahar Sidewalk Cafe', '₹300 – ₹600 / person (est.)', 'Popular for wood-fired pizza & coffee' from public.destinations where slug = 'ooty'
union all
select id, 'stay', 'Pine View Cottage', '₹2,200 – ₹3,200 / night (est.)', 'Near Kodai Lake' from public.destinations where slug = 'kodaikanal'
union all
select id, 'food', 'Astoria Veg / Cloud Street', '₹250 – ₹500 / person (est.)', 'South Indian & hill cafe fare' from public.destinations where slug = 'kodaikanal'
union all
select id, 'stay', 'Shevaroy Coffee Estate Stay', '₹1,800 – ₹2,800 / night (est.)', 'Quiet plantation setting' from public.destinations where slug = 'yercaud'
union all
select id, 'food', 'Famous Jigarthanda & Mess', '₹150 – ₹350 / person (est.)', 'Near Meenakshi Temple' from public.destinations where slug = 'madurai';
