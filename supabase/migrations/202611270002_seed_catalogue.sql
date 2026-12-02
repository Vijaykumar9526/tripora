-- Tripora Tamil Nadu Catalogue Seed Data
-- Default origin: Salem | Transport: TNSTC/SETC & Rail (sample estimates) | Prices: per person

insert into public.destinations (
  name, slug, district, tagline, category, image_url, rating, review_count,
  temp_c, weather_label, travel_hours, days, nights, ideal_for, route, permits, food, tags
) values
(
  'Ooty (Udhagamandalam)', 'ooty', 'Nilgiris, TN',
  'Doddabetta Peak & UNESCO Mountain Rail',
  'Hill Stations', '/images/destinations/ooty.jpg',
  4.8, 4200, 15, 'Chilly / Misty', 5.5, 3, 2,
  'Couples & scenic views',
  'Salem → Mettupalayam (TNSTC) + Nilgiri Toy Train (sample est.)',
  'Nilgiris e-Pass required in season',
  'Nilgiri Chocolates & Varkey',
  array['UNESCO Toy Train', 'Tea Trails', 'Botanical']
),
(
  'Kodaikanal', 'kodaikanal', 'Dindigul, TN',
  'Pillar Rocks, Pine Forests & Berijam Lake',
  'Hill Stations', '/images/destinations/kodaikanal.jpg',
  4.7, 3600, 18, 'Crisp & Clear', 5.0, 3, 2,
  'Friends & pine trails',
  'Salem → Batlagundu via TNSTC/SETC Sleeper + Ghat Cab (sample est.)',
  'Berijam Forest Token',
  'Chettinad Dining & Artisanal Chocolates',
  array['Pine Forest & Mist', 'Kodai Lake', 'Pillar Rocks']
),
(
  'Yercaud', 'yercaud', 'Shevaroy Hills, TN',
  'Coffee Estates, Emerald Lake & 20 Hairpins',
  'Hill Stations', '/images/destinations/yercaud.jpg',
  4.7, 3600, 21, 'Mild & Breezy', 1.2, 3, 2,
  'Quick weekend & relaxation',
  'Salem Junction → Yercaud Ghat via TNSTC Bus / Local Cab (sample est.)',
  'None required',
  'Salem Thattu Vadai & Estate Filter Coffee',
  array['Coffee Estates', 'Lake Boating', 'Killiyur Falls']
),
(
  'Mahabalipuram (Mamallapuram)', 'mahabalipuram', 'Chengalpattu, TN',
  'UNESCO Shore Temple & Bay of Bengal Coast',
  'Heritage & Coastal', '/images/destinations/mahabalipuram.jpg',
  4.9, 5100, 27, 'Breezy Coastal', 6.5, 3, 2,
  'Architecture & coastal getaways',
  'Salem → Tindivanam → ECR via SETC Express (sample est.)',
  'ASI Shore Temple Monument Pass',
  'Fresh ECR Seafood & Filter Coffee',
  array['UNESCO Shore', 'Surfing', 'Pallava Carvings']
),
(
  'Madurai', 'madurai', 'Madurai, TN',
  'Meenakshi Amman Temple & Culinary Trails',
  'Temple Trails', '/images/destinations/madurai.jpg',
  4.9, 6400, 29, 'Warm & Cultural', 4.5, 3, 2,
  'Families & heritage food trails',
  'Salem → Madurai Junction via Express Rail / TNSTC (sample est.)',
  'None required',
  'Jigarthanda, Kari Dosa & Paruthi Paal',
  array['Meenakshi Temple', 'Food Trail', 'Heritage']
),
(
  'Rameshwaram', 'rameshwaram', 'Ramanathapuram, TN',
  'Pamban Sea Bridge & Dhanushkodi Sandbar',
  'Temple Trails', '/images/destinations/rameshwaram.jpg',
  4.8, 3900, 28, 'Coastal Breeze', 7.5, 3, 2,
  'Spiritual & coastal roadtrips',
  'Salem → Rameshwaram via SETC Overnight Coach (sample est.)',
  'Dhanushkodi Entry Checkpost',
  'Rameshwaram Sea Meals & Banana Leaf Thali',
  array['Pamban Bridge', 'Dhanushkodi', 'Sacred Baths']
),
(
  'Thanjavur', 'thanjavur', 'Thanjavur, TN',
  'Brihadeeswarar Big Temple & Chola Bronzes',
  'Heritage & Coastal', '/images/destinations/thanjavur.jpg',
  4.8, 3200, 28, 'Sunny Plains', 4.0, 3, 2,
  'History lovers & art enthusiasts',
  'Salem → Tiruchirappalli → Thanjavur via TNSTC / Rail (sample est.)',
  'Maratha Palace Museum Ticket',
  'Thanjavur Degree Coffee & Ashoka Halwa',
  array['Chola Heritage', 'Big Temple', 'Veena Craft']
),
(
  'Valparai', 'valparai', 'Coimbatore, TN',
  'Anamalai Tea Valleys & 40 Hairpin Bends',
  'Wildlife & Nature', '/images/destinations/valparai.jpg',
  4.8, 2800, 19, 'Misty Valleys', 5.0, 2, 1,
  'Solo travellers & wildlife spotters',
  'Salem → Pollachi → Valparai via TNSTC Ghat Service (sample est.)',
  'Anamalai Tiger Reserve Checkpost Fee',
  'Estate Pepper Chicken & Hot Tea',
  array['Tea Estates', '40 Hairpins', 'Sholayar Dam']
),
(
  'Kanyakumari', 'kanyakumari', 'Kanniyakumari, TN',
  'Triveni Sangam Sunrise & Thiruvalluvar Rock',
  'Heritage & Coastal', '/images/destinations/kanyakumari.jpg',
  4.7, 4500, 27, 'Oceanic Breeze', 8.0, 3, 2,
  'Sunrise chasers & families',
  'Salem → Nagercoil → Kanyakumari via SETC / Express Rail (sample est.)',
  'Vivekananda Rock Ferry Ticket',
  'Nagercoil Nendran Chips & Fish Curry',
  array['Triveni Sangam', 'Ferry Ride', 'Sunrise Point']
)
on conflict (slug) do update set
  name = excluded.name,
  district = excluded.district,
  tagline = excluded.tagline,
  category = excluded.category,
  image_url = excluded.image_url,
  rating = excluded.rating,
  review_count = excluded.review_count,
  temp_c = excluded.temp_c,
  weather_label = excluded.weather_label,
  travel_hours = excluded.travel_hours,
  days = excluded.days,
  nights = excluded.nights,
  ideal_for = excluded.ideal_for,
  route = excluded.route,
  permits = excluded.permits,
  food = excluded.food,
  tags = excluded.tags;

-- Clear and re-seed destination costs cleanly
delete from public.destination_costs;

insert into public.destination_costs (destination_id, label, type, amount_per_person)
select id, 'Stay (Homestay)', 'stay', 2800 from public.destinations where slug = 'ooty'
union all
select id, 'Transit (TNSTC + Toy Train)', 'transit', 2600 from public.destinations where slug = 'ooty'
union all
select id, 'Food and Sightseeing', 'food', 2800 from public.destinations where slug = 'ooty'

union all
select id, 'Stay (Pine Cottage)', 'stay', 2400 from public.destinations where slug = 'kodaikanal'
union all
select id, 'Transit (TNSTC/SETC Sleeper)', 'transit', 2200 from public.destinations where slug = 'kodaikanal'
union all
select id, 'Food and Activities', 'food', 2800 from public.destinations where slug = 'kodaikanal'

union all
select id, 'Stay (Coffee Estate)', 'stay', 2200 from public.destinations where slug = 'yercaud'
union all
select id, 'Transit (TNSTC + Local Cab)', 'transit', 1400 from public.destinations where slug = 'yercaud'
union all
select id, 'Food and Passes', 'food', 2000 from public.destinations where slug = 'yercaud'

union all
select id, 'Stay (Coastal Guesthouse)', 'stay', 1600 from public.destinations where slug = 'mahabalipuram'
union all
select id, 'Transit (SETC Express)', 'transit', 1400 from public.destinations where slug = 'mahabalipuram'
union all
select id, 'Food & Shore Temple Entry', 'food', 1600 from public.destinations where slug = 'mahabalipuram'

union all
select id, 'Stay (Heritage Inn)', 'stay', 1800 from public.destinations where slug = 'madurai'
union all
select id, 'Transit (Express Rail / TNSTC)', 'transit', 1500 from public.destinations where slug = 'madurai'
union all
select id, 'Food & Temple Trail', 'food', 1900 from public.destinations where slug = 'madurai'

union all
select id, 'Stay (Coastal Lodge)', 'stay', 1500 from public.destinations where slug = 'rameshwaram'
union all
select id, 'Transit (SETC Overnight)', 'transit', 1600 from public.destinations where slug = 'rameshwaram'
union all
select id, 'Food & Dhanushkodi 4x4', 'food', 1500 from public.destinations where slug = 'rameshwaram'

union all
select id, 'Stay (Chola Courtyard)', 'stay', 1900 from public.destinations where slug = 'thanjavur'
union all
select id, 'Transit (TNSTC / Rail)', 'transit', 1400 from public.destinations where slug = 'thanjavur'
union all
select id, 'Food & Museum Passes', 'food', 2100 from public.destinations where slug = 'thanjavur'

union all
select id, 'Stay (Tea Bungalow)', 'stay', 1500 from public.destinations where slug = 'valparai'
union all
select id, 'Transit (TNSTC Ghat Bus)', 'transit', 1200 from public.destinations where slug = 'valparai'
union all
select id, 'Food & Reserve Passes', 'food', 1500 from public.destinations where slug = 'valparai'

union all
select id, 'Stay (Sea-View Stay)', 'stay', 2300 from public.destinations where slug = 'kanyakumari'
union all
select id, 'Transit (SETC / Express Rail)', 'transit', 2300 from public.destinations where slug = 'kanyakumari'
union all
select id, 'Food & Ferry Memorials', 'food', 2200 from public.destinations where slug = 'kanyakumari';

-- Seed simulated Live Tracking routes for every destination
insert into public.routes (destination_id, waypoints, hairpins, start_elevation, end_elevation)
select id,
  '[
    {"x": 12, "y": 78, "label": "Batlagundu Checkpost", "elevation_m": 250},
    {"x": 28, "y": 64, "label": "Silver Cascade Approach", "elevation_m": 680, "hairpin": 4},
    {"x": 45, "y": 54, "label": "Hairpin Bend #11", "elevation_m": 1420, "hairpin": 11},
    {"x": 66, "y": 38, "label": "Kurinji Ridge Overlook", "elevation_m": 1820, "hairpin": 15},
    {"x": 88, "y": 24, "label": "Kodaikanal Lake Entrance", "elevation_m": 2133, "hairpin": 18}
  ]'::jsonb,
  18, 250, 2133
from public.destinations where slug = 'kodaikanal'
on conflict (destination_id) do update set
  waypoints = excluded.waypoints,
  hairpins = excluded.hairpins,
  start_elevation = excluded.start_elevation,
  end_elevation = excluded.end_elevation;

insert into public.routes (destination_id, waypoints, hairpins, start_elevation, end_elevation)
select id,
  '[
    {"x": 12, "y": 78, "label": "Mettupalayam Foothills", "elevation_m": 314},
    {"x": 30, "y": 62, "label": "Kallar Fruit Farm", "elevation_m": 740, "hairpin": 5},
    {"x": 50, "y": 46, "label": "Coonoor Tea Ridge", "elevation_m": 1850, "hairpin": 10},
    {"x": 72, "y": 33, "label": "Wellington Lookout", "elevation_m": 2010, "hairpin": 13},
    {"x": 88, "y": 22, "label": "Ooty Charing Cross", "elevation_m": 2240, "hairpin": 14}
  ]'::jsonb,
  14, 314, 2240
from public.destinations where slug = 'ooty'
on conflict (destination_id) do update set
  waypoints = excluded.waypoints, hairpins = excluded.hairpins,
  start_elevation = excluded.start_elevation, end_elevation = excluded.end_elevation;

insert into public.routes (destination_id, waypoints, hairpins, start_elevation, end_elevation)
select id,
  '[
    {"x": 14, "y": 80, "label": "Salem Foothills Toll", "elevation_m": 278},
    {"x": 34, "y": 64, "label": "Hairpin Bend #7", "elevation_m": 690, "hairpin": 7},
    {"x": 54, "y": 48, "label": "Hairpin Bend #14", "elevation_m": 1120, "hairpin": 14},
    {"x": 72, "y": 34, "label": "Kurumbapatti Reserve", "elevation_m": 1360, "hairpin": 18},
    {"x": 88, "y": 22, "label": "Yercaud Emerald Lake", "elevation_m": 1515, "hairpin": 20}
  ]'::jsonb,
  20, 278, 1515
from public.destinations where slug = 'yercaud'
on conflict (destination_id) do update set
  waypoints = excluded.waypoints, hairpins = excluded.hairpins,
  start_elevation = excluded.start_elevation, end_elevation = excluded.end_elevation;

insert into public.routes (destination_id, waypoints, hairpins, start_elevation, end_elevation)
select id,
  '[
    {"x": 12, "y": 80, "label": "Aliyar Dam Checkpost", "elevation_m": 320},
    {"x": 32, "y": 65, "label": "Monkey Falls Bend", "elevation_m": 820, "hairpin": 14},
    {"x": 54, "y": 48, "label": "Loam''s View Point", "elevation_m": 1080, "hairpin": 26},
    {"x": 74, "y": 32, "label": "Waterfalls Tea Estate", "elevation_m": 1160, "hairpin": 35},
    {"x": 88, "y": 22, "label": "Valparai Town Centre", "elevation_m": 1193, "hairpin": 40}
  ]'::jsonb,
  40, 320, 1193
from public.destinations where slug = 'valparai'
on conflict (destination_id) do update set
  waypoints = excluded.waypoints, hairpins = excluded.hairpins,
  start_elevation = excluded.start_elevation, end_elevation = excluded.end_elevation;

insert into public.routes (destination_id, waypoints, hairpins, start_elevation, end_elevation)
select id,
  jsonb_build_array(
    jsonb_build_object('x', 12, 'y', 74, 'label', 'Salem Departure Hub', 'elevation_m', 278),
    jsonb_build_object('x', 35, 'y', 60, 'label', 'Highway Corridor', 'elevation_m', 210),
    jsonb_build_object('x', 58, 'y', 46, 'label', 'Midpoint Refreshment Stop', 'elevation_m', 140),
    jsonb_build_object('x', 76, 'y', 34, 'label', district || ' Approach', 'elevation_m', 65),
    jsonb_build_object('x', 88, 'y', 24, 'label', name || ' Arrival', 'elevation_m', 20)
  ),
  0, 278, 20
from public.destinations
where slug in ('mahabalipuram', 'madurai', 'rameshwaram', 'thanjavur', 'kanyakumari')
on conflict (destination_id) do update set
  waypoints = excluded.waypoints, hairpins = excluded.hairpins,
  start_elevation = excluded.start_elevation, end_elevation = excluded.end_elevation;

-- Clear and seed itinerary templates
delete from public.itinerary_templates;

-- Kodaikanal 3-Day / 2-Night template (matches Trip Summary design, ends with return to Salem)
insert into public.itinerary_templates (destination_id, day_no, start_time, duration_min, title, description, category, cost, note)
select id, 1, '06:30 AM', 150, 'Salem to Kodaikanal Hill Ascent', 'Morning TNSTC/SETC coach & mountain cab via 18 hairpin curves with Silver Cascade breakfast stop.', 'Transit', 1100, 'TNSTC + Shared Ghat Cab' from public.destinations where slug = 'kodaikanal'
union all
select id, 1, '10:00 AM', 90, 'Pine View Cottage Sanctuary', 'Valley-facing twin chalet suite with private wooden verandah and acclimatisation rest.', 'Stay', 2400, '2 Nights Reserved' from public.destinations where slug = 'kodaikanal'
union all
select id, 1, '02:30 PM', 210, 'Lake Cycling & Coaker''s Walk', 'Star-shaped Kodai lake circuit, canopy pine stroll, and cloud sunset view from Coaker''s edge.', 'Outdoors', 300, 'Tandem Cycle & Entry Pass' from public.destinations where slug = 'kodaikanal'
union all
select id, 1, '07:45 PM', 90, 'Chettinad Cloud Cafe', 'Kuzhi Paniyaram, black pepper rasam broth, and steaming locally roasted filter coffee.', 'Dining', 650, 'Estimated Dinner' from public.destinations where slug = 'kodaikanal'

union all
select id, 2, '08:30 AM', 120, 'Pillar Rocks & Guna Chasm', 'Three dramatic 122-meter vertical granite towers pierced by passing misty cloud sheets.', 'Sightseeing', 150, 'Morning Cloud Window' from public.destinations where slug = 'kodaikanal'
union all
select id, 2, '11:00 AM', 210, 'Berijam Lake Wilderness Safari', 'Forest Department token entry into the quiet shola forest reserve and freshwater lake trail.', 'Safari', 850, 'Forest Dept Eco-Token' from public.destinations where slug = 'kodaikanal'
union all
select id, 2, '04:30 PM', 120, 'Artisan Chocolate & Spice Guild', 'PT Road craft chocolatiers, pure hill eucalyptus oil, and dry ginger teas.', 'Culture', 500, 'Local Tasting Walk' from public.destinations where slug = 'kodaikanal'
union all
select id, 2, '08:00 PM', 90, 'Cottage Valley Firepit & Stargazing', 'Warm pine bonfire, roasted chestnuts, and clear mountain skies overlooking the valley.', 'Leisure', 0, 'Complimentary at Stay' from public.destinations where slug = 'kodaikanal'

union all
select id, 3, '09:00 AM', 150, 'Bryant Botanical Glasshouse', 'Historic 1908 landscaped park with flower beds, rose terrace, and heritage eucalyptus grove.', 'Botanical', 100, 'Glasshouse & Garden Entry' from public.destinations where slug = 'kodaikanal'
union all
select id, 3, '01:30 PM', 120, 'Kurinji Andavar Valley View', 'Hilltop temple overlooking Palani plains followed by a traditional banana-leaf lunch.', 'Heritage', 250, 'Valley Lookout & Lunch' from public.destinations where slug = 'kodaikanal'
union all
select id, 3, '05:30 PM', 150, 'Ghat Road Descent to Batlagundu', 'Smooth cab descent through Batlagundu foothills with scenic sunset valley viewpoints.', 'Descent', 400, 'Reserved Cab Transfer' from public.destinations where slug = 'kodaikanal'
union all
select id, 3, '09:00 PM', 210, 'SETC Sleeper Return to Salem', 'Comfortable overnight SETC / TNSTC return journey arriving back at Salem Junction.', 'Departure', 700, 'Return to Salem (Est.)' from public.destinations where slug = 'kodaikanal';

-- Templates for the remaining 8 Tamil Nadu destinations (all starting/returning Salem)
insert into public.itinerary_templates (destination_id, day_no, start_time, duration_min, title, description, category, cost, note)
-- Ooty
select id, 1, '06:00 AM', 180, 'Salem to Mettupalayam & Toy Train', 'Morning TNSTC bus to Mettupalayam connecting to the UNESCO Nilgiri Mountain Railway.', 'Transit', 1300, 'TNSTC + Toy Train' from public.destinations where slug = 'ooty'
union all
select id, 1, '01:00 PM', 120, 'Nilgiri Homestay Check-in', 'Tea-slope cottages above Ooty town with warm masala chai welcome.', 'Stay', 2800, '2 Nights Reserved' from public.destinations where slug = 'ooty'
union all
select id, 1, '04:00 PM', 150, 'Government Botanical Gardens & Lake', 'Terraced 55-acre botanical lawns and evening stroll along Ooty Lake.', 'Botanical', 450, 'Entry & Boating Est.' from public.destinations where slug = 'ooty'
union all
select id, 2, '08:30 AM', 180, 'Doddabetta Peak & Tea Factory', 'Highest Nilgiri ridge viewpoint followed by fresh orthodox tea tasting.', 'Sightseeing', 650, 'Peak & Museum Pass' from public.destinations where slug = 'ooty'
union all
select id, 2, '02:30 PM', 180, 'Pykara Falls & Pine Forest', 'Scenic pine groves, Wenlock Downs meadows, and Pykara reservoir boathouse.', 'Outdoors', 800, 'Cab & Entry' from public.destinations where slug = 'ooty'
union all
select id, 3, '09:30 AM', 150, 'Coonoor Sim''s Park & Dolphin''s Nose', 'Short heritage rail or cab hop to Coonoor valley viewpoints and chocolate shops.', 'Culture', 900, 'Local Sightseeing' from public.destinations where slug = 'ooty'
union all
select id, 3, '03:30 PM', 240, 'TNSTC Return Coach to Salem', 'Afternoon descent via Kotagiri/Mettupalayam returning to Salem.', 'Departure', 1300, 'Return to Salem (Est.)' from public.destinations where slug = 'ooty'

-- Yercaud
union all
select id, 1, '08:00 AM', 75, 'Salem to Yercaud 20-Hairpin Ascent', 'Quick morning TNSTC bus or cab climb up Shevaroy Hills.', 'Transit', 700, 'Salem Local / TNSTC' from public.destinations where slug = 'yercaud'
union all
select id, 1, '11:00 AM', 90, 'Coffee Estate Stay Check-in', 'Shade-grown Arabica plantation cottage with misty veranda.', 'Stay', 2200, '2 Nights Reserved' from public.destinations where slug = 'yercaud'
union all
select id, 1, '03:30 PM', 150, 'Emerald Lake & Anna Park', 'Row boating on Yercaud Lake and floral walk at Anna Park.', 'Outdoors', 500, 'Boating & Entry' from public.destinations where slug = 'yercaud'
union all
select id, 2, '08:30 AM', 180, 'Lady''s Seat, Pagoda Point & Servarayan Temple', 'Panoramic views over Salem plains and hilltop cave shrine.', 'Sightseeing', 700, 'Local Loop' from public.destinations where slug = 'yercaud'
union all
select id, 2, '02:30 PM', 150, 'Killiyur Falls & Pepper Walk', 'Forested steps to 300-ft cascade and spice estate tasting.', 'Outdoors', 800, 'Estate Trail' from public.destinations where slug = 'yercaud'
union all
select id, 3, '10:00 AM', 120, 'Shevaroy Estate Breakfast & Descent', 'Filter coffee, Salem thattu vadai snack pack, and short return ride to Salem.', 'Departure', 700, 'Return to Salem (Est.)' from public.destinations where slug = 'yercaud'

-- Mahabalipuram
union all
select id, 1, '06:00 AM', 360, 'Salem to Mahabalipuram SETC Express', 'Highway transit via Tindivanam onto East Coast Road.', 'Transit', 700, 'SETC Express' from public.destinations where slug = 'mahabalipuram'
union all
select id, 1, '02:00 PM', 120, 'Coastal Guesthouse & Beach Walk', 'Check-in near Othavadai Street and sunset breeze at the Shore.', 'Stay', 1600, '2 Nights Reserved' from public.destinations where slug = 'mahabalipuram'
union all
select id, 2, '07:00 AM', 240, 'Shore Temple, Five Rathas & Krishna''s Butterball', 'UNESCO Pallava monolithic carvings and rock-cut caves.', 'Heritage', 900, 'ASI Monument Pass' from public.destinations where slug = 'mahabalipuram'
union all
select id, 2, '04:00 PM', 150, 'Surfing Cove & Stone Carvers Lane', 'Evening wave watch and local granite sculpting workshops.', 'Culture', 700, 'Local Walk & Dinner' from public.destinations where slug = 'mahabalipuram'
union all
select id, 3, '09:30 AM', 360, 'Alamparai Fort Detour & Return to Salem', 'Coastal lagoon stop and afternoon SETC coach back to Salem.', 'Departure', 700, 'Return to Salem (Est.)' from public.destinations where slug = 'mahabalipuram'

-- Madurai
union all
select id, 1, '07:00 AM', 240, 'Salem to Madurai Express Rail / TNSTC', 'Morning journey south to the temple city of Madurai.', 'Transit', 750, 'Rail / TNSTC' from public.destinations where slug = 'madurai'
union all
select id, 1, '01:00 PM', 120, 'Heritage Inn & Kari Dosa Lunch', 'Check-in near West Tower Street and classic Madurai lunch.', 'Stay', 1800, '2 Nights Reserved' from public.destinations where slug = 'madurai'
union all
select id, 1, '05:00 PM', 180, 'Meenakshi Amman Temple Evening Darshan', 'Gopuram sculptures, Golden Lotus Tank, and evening temple music.', 'Heritage', 400, 'Guided Trail' from public.destinations where slug = 'madurai'
union all
select id, 2, '09:00 AM', 180, 'Thirumalai Nayakkar Palace & Gandhi Museum', '17th-century Indo-Saracenic pillars and South Indian history galleries.', 'Culture', 700, 'Palace Entry & Meals' from public.destinations where slug = 'madurai'
union all
select id, 2, '06:00 PM', 150, 'Famous Jigarthanda & Night Food Walk', 'Chilled almond-gum Jigarthanda and Vilakkuthoon street specialties.', 'Dining', 800, 'Food Trail' from public.destinations where slug = 'madurai'
union all
select id, 3, '10:00 AM', 240, 'Alagar Kovil & Return to Salem', 'Morning foothill shrine visit followed by afternoon return to Salem.', 'Departure', 750, 'Return to Salem (Est.)' from public.destinations where slug = 'madurai'

-- Rameshwaram
union all
select id, 1, '09:00 PM', 450, 'Salem to Rameshwaram Overnight SETC', 'Overnight sleeper coach crossing the iconic Pamban rail/road sea channel.', 'Transit', 800, 'SETC Overnight' from public.destinations where slug = 'rameshwaram'
union all
select id, 1, '08:00 AM', 120, 'Coastal Lodge Check-in & Agni Theertham', 'Morning sea dip and check-in near East Car Street.', 'Stay', 1500, '2 Nights Reserved' from public.destinations where slug = 'rameshwaram'
union all
select id, 2, '06:30 AM', 240, 'Ramanathaswamy Temple & Dhanushkodi 4x4', 'Longest pillared corridor and 4x4 sandbar ride to Arichal Munai.', 'Heritage', 1500, 'Temple & Dhanushkodi Est.' from public.destinations where slug = 'rameshwaram'
union all
select id, 3, '08:00 AM', 420, 'APJ Abdul Kalam Memorial & Return to Salem', 'Morning museum visit and daytime SETC/rail return to Salem.', 'Departure', 800, 'Return to Salem (Est.)' from public.destinations where slug = 'rameshwaram'

-- Thanjavur
union all
select id, 1, '07:00 AM', 240, 'Salem to Thanjavur via Trichy', 'Morning TNSTC / rail transit through the Cauvery delta.', 'Transit', 700, 'TNSTC / Rail' from public.destinations where slug = 'thanjavur'
union all
select id, 1, '01:00 PM', 120, 'Chola Courtyard Stay & Delta Lunch', 'Traditional Thanjavur lunch with curd rice and local appalam.', 'Stay', 1900, '2 Nights Reserved' from public.destinations where slug = 'thanjavur'
union all
select id, 2, '07:30 AM', 210, 'Brihadeeswarar Big Temple & Art Gallery', '1000-year-old Chola granite vimana, bronze sculptures, and Maratha Library.', 'Heritage', 1200, 'Palace & Meals' from public.destinations where slug = 'thanjavur'
union all
select id, 2, '04:30 PM', 150, 'Thanjavur Painting & Veena Workshop', 'Observe gold-foil Tanjore art and jackwood veena craftsmen.', 'Culture', 900, 'Craft Trail' from public.destinations where slug = 'thanjavur'
union all
select id, 3, '10:00 AM', 240, 'Airavatesvara Darasuram & Return to Salem', 'Optional UNESCO Chola temple stop before returning to Salem.', 'Departure', 700, 'Return to Salem (Est.)' from public.destinations where slug = 'thanjavur'

-- Valparai
union all
select id, 1, '06:00 AM', 300, 'Salem to Pollachi & 40-Hairpin Ghat Bus', 'TNSTC ascent past Monkey Falls and Aliyar Dam into tea valleys.', 'Transit', 600, 'TNSTC Ghat Bus' from public.destinations where slug = 'valparai'
union all
select id, 1, '01:00 PM', 120, 'Tea Estate Bungalow & Nallamudi View', 'Estate bungalow check-in and evening mist walk above Anamalai cliffs.', 'Stay', 1500, '1 Night Reserved' from public.destinations where slug = 'valparai'
union all
select id, 2, '07:30 AM', 240, 'Sholayar Dam, Balaji Temple & Athirappilly Ridge', 'Misty tea slopes, lion-tailed macaque spotting zones, and dam overlook.', 'Outdoors', 1500, 'Local Jeep & Meals' from public.destinations where slug = 'valparai'
union all
select id, 2, '03:00 PM', 300, 'Ghat Descent via Pollachi to Salem', 'Afternoon descent through 40 hairpins returning to Salem.', 'Departure', 600, 'Return to Salem (Est.)' from public.destinations where slug = 'valparai'

-- Kanyakumari
union all
select id, 1, '08:30 PM', 480, 'Salem to Kanyakumari Overnight SETC / Rail', 'Overnight journey to the southernmost tip of peninsular India.', 'Transit', 1150, 'SETC / Express Rail' from public.destinations where slug = 'kanyakumari'
union all
select id, 1, '07:00 AM', 150, 'Sea-View Stay & Vivekananda Rock Ferry', 'Ferry crossing to Vivekananda Rock Memorial and Thiruvalluvar Statue.', 'Stay', 2300, '2 Nights + Ferry' from public.destinations where slug = 'kanyakumari'
union all
select id, 2, '05:45 AM', 210, 'Triveni Sangam Sunrise & Padmanabhapuram Palace', 'Watch sunrise over three seas followed by wooden palace heritage tour.', 'Heritage', 2200, 'Palace & Coastal Meals' from public.destinations where slug = 'kanyakumari'
union all
select id, 3, '09:00 AM', 480, 'Vattakottai Fort & Return to Salem', 'Granite coastal fort morning walk before returning to Salem.', 'Departure', 1150, 'Return to Salem (Est.)' from public.destinations where slug = 'kanyakumari';
