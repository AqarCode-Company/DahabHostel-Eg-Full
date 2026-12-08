-- ============================================================================
-- Wayfera / Dahab Hostel — Seed Data
-- Run AFTER migration.sql in the Supabase SQL Editor
-- ============================================================================

-- ============================================================================
-- ROOMS
-- ============================================================================
insert into public.rooms (name, slug, price_egp, price_label, description, category, sort_order, image_url) values
  ('Bed in a Mixed 6 beds Dorm room', 'mixed-6-dorm', 600, '600 EGP', 'Deluxe mixed dorm with a private bathroom and A/C', 'dorm', 1, '/images/tours--collage.webp'),
  ('Deluxe Single; Ensuite', 'deluxe-single-ensuite', 1200, '1200 EGP', 'Deluxe room with Private Bathroom and Fan', 'private', 2, '/images/tours--terrace.webp'),
  ('Single; Shared bathroom', 'single-shared', 900, '900 EGP', 'Standard room with Fan', 'private', 3, '/images/tours--collage.webp'),
  ('Deluxe Double; Ensuite', 'deluxe-double-ensuite', 1800, '1800 EGP', 'Deluxe room with Private bathroom and A/C', 'private', 4, '/images/tours--terrace.webp'),
  ('Double; Shared bathroom', 'double-shared', 1200, '1200 EGP', 'Standard room with 2 Single beds and Fan', 'private', 5, '/images/tours--collage.webp'),
  ('Deluxe 3-Bed; Ensuite', 'deluxe-3bed-ensuite', 2400, '2400 EGP', 'Deluxe room with 3 Single bed, Private Bathroom and A/C', 'private', 6, '/images/tours--terrace.webp'),
  ('3-Bed; Shared bathroom', '3bed-shared', 1800, '1800 EGP', 'Standard room with 3 Single beds and Fan', 'private', 7, '/images/tours--collage.webp');

-- ============================================================================
-- TOURS
-- ============================================================================
insert into public.tours (slug, title, card_title, category, duration, description, image_url, highlights, inclusions, exclusions, notes, sort_order) values
  ('giza-pyramids', 'Giza Pyramids & Sphinx', 'Giza Pyramids & Sphinx; Day trip (Very Popular)', 'history', 'Day trip',
   'The Giza Necropolis stands on the Giza Plateau, on the outskirts of Cairo, Egypt. The complex includes the three Great Pyramids and the massive Great Sphinx, 25 km southwest of Cairo city center. The Great Pyramid is the only remaining monument of the Seven Wonders of the Ancient World.',
   '/images/tours--giza.webp',
   ARRAY['Giza Pyramids and Sphinx area', 'Sakkara (The Step Pyramid) area', 'Memphis Museum', 'Dahshour (The Red Pyramid)'],
   ARRAY['Full day trip transportation with a private car and English speaking driver', 'Entrance fees to touristic sites (optional add-on)'],
   ARRAY['Tourist guides are optional for an extra charge (English, French, Spanish and German available)', 'Personal expenses and extras not mentioned'],
   ARRAY['This tour starts early in the morning and ends in the afternoon.', 'All sights open at 8:00 AM and close at 4:00 PM; times are flexible upon request.', 'Special Offer 2026: this tour is FREE when you book our 4 Nights Aswan, Luxor & Abu Simbel or 3 Nights Aswan, Luxor with Nile Cruise tours.'],
   1),

  ('giza-grand-egyptian-museum', 'Giza Pyramids & Grand Egyptian Museum', 'Giza Pyramids & Grand Egyptian Museum', 'history', 'Day trip',
   'Combine the Giza Pyramids and Sphinx with the Grand Egyptian Museum (GEM), the largest archaeological museum in the world, home to the complete collection of Tutankhamun''s treasures.',
   '/images/tours--giza.webp',
   ARRAY['Giza Pyramids and Sphinx', 'Grand Egyptian Museum', 'Grand Staircase', 'Tutankhamun galleries'],
   ARRAY['Private car and English speaking driver', 'GEM tickets booked for you'],
   ARRAY['Tourist guides optional for an extra charge', 'Personal expenses'],
   ARRAY['All sights open at 8:00 AM and close at 4:00 PM.'],
   2),

  ('islamic-coptic-cairo', 'Islamic & Coptic Cairo', 'City tour (Islamic and Coptic Cairo); Day trip', 'history', 'Day trip',
   'Islamic Cairo is part of central Cairo noted for its historically important mosques and monuments, overlooked by the Cairo Citadel. Coptic Cairo was a stronghold for Christianity until the Islamic era.',
   '/images/tours--islamic.webp',
   ARRAY['The Citadel of Saladin (El-Qala)', 'Mohamed Ali Alabaster Mosque', 'Mosque of Amr Ibn Al As', 'Sultan Hassan Madrassa and Mosque', 'The Hanging Church', 'Church of St. Sergius (Abu Serga)', 'The Synagogue of Ben Ezra'],
   ARRAY['Transportation', 'Professional tour guide'],
   ARRAY['Entrance fees to sites', 'Personal expenses'],
   ARRAY['Times are flexible upon request.'],
   3),

  ('alexandria', 'Alexandria', 'Alexandria; Day trip', 'history', 'Day trip',
   'As Egypt''s second largest city, Alexandria has plenty to see and do. We offer a one day tour for those short on time but still wanting to see all that they can.',
   '/images/tours--alexandria.webp',
   ARRAY['Qaitbay Citadel', 'El Morsi Abu El Abais Mosque', 'The Library of Alexandria', 'Pompeii''s Pillar', 'Montaza beach and palace'],
   ARRAY['Full day private driver'],
   ARRAY['Entrance fees', 'Guide (optional)', 'Personal expenses'],
   ARRAY['Long day trip — approximately 6 AM to 10 PM.'],
   4),

  ('aswan-luxor-abu-simbel', 'Aswan, Luxor & Abu Simbel', '3 Nights, 4 Days; Aswan, Luxor & Abu Simbel with Nile Cruise (Best Seller)', 'history', '3 Nights, 4 Days',
   'Our best selling Nile Cruise. Luxor is known as the world''s greatest open air museum. Book now and get a FREE Giza Pyramids day trip and a FREE hot air balloon ride in Luxor.',
   '/images/tours--aswan.webp',
   ARRAY['Karnak & Luxor Temples', 'Valley of the Kings', 'Abu Simbel', 'Philae Temple', 'Hot air balloon in Luxor'],
   ARRAY['Pickups and transfers as mentioned', '1st class train tickets Cairo - Luxor and Aswan - Cairo', 'English speaking Egyptologist guide', '3 nights on 5-star Nile Cruise including all meals', 'All taxes and service charge'],
   ARRAY['Entrance fees to sites', 'Beverages on the cruise', 'Any extras not mentioned'],
   ARRAY['Upgrade to sleeper train: 100 USD per person in a double cabin, including dinner and breakfast.', 'Tour available every day; sightseeing in small groups.', 'Reach us on +201090400310 for inquiries during your trip.'],
   5),

  ('aswan-luxor-hostels-budget-trip', 'Aswan, Luxor Hostels & Felucca Budget Trip', '3 Nights, 4 Days; Aswan, Abu Simbel, Felucca & Luxor Hostels Budget Trip', 'adventure', '3 Nights, 4 Days',
   'Budget 3 nights, 4 days trip from Cairo: Aswan, Abu Simbel, a night on a felucca and Luxor, staying in hostels. Night bus and transfers included.',
   '/images/tours--aswan.webp',
   ARRAY['Philae Temple', 'Abu Simbel', 'Felucca overnight', 'Karnak & Luxor Temples', 'Valley of the Kings'],
   ARRAY['1 night in an Aswan hostel and 1 night in a Luxor hostel', '1 night on a traditional felucca with lunch, dinner and breakfast', 'All transportation for scheduled tours', 'Professional tour guides (except Abu Simbel)'],
   ARRAY['Entrance fees (paid by card at each site)', 'Meals and drinks not mentioned', 'Personal expenses'],
   ARRAY['Abu Simbel departure at 4 AM, return to Aswan around noon.', 'Itinerary subject to minor changes depending on local conditions.'],
   6),

  ('bahareya-oasis-white-desert', 'Bahareya Oasis, White and Black Deserts', 'Bahareya Oasis (White Desert); 2 Nights, 3 Days (Great Value for Money)', 'adventure', '1 or 2 Nights',
   'The White Desert has massive chalk rock formations created by occasional sandstorms. A night under the stars here is an experience never forgotten, as the sky turns pink then fiery orange.',
   '/images/tours--bahareya.webp',
   ARRAY['4x4 Jeep Safari', 'White Desert camping', 'Crystal Mountain', 'Black Desert', 'Bedouin BBQ dinner'],
   ARRAY['1 night camp-style hotel', '1 night camping in the White Desert', '4x4 Jeep Safari', 'Bedouin BBQ dinner', 'English speaking driver'],
   ARRAY['Extras not mentioned', 'Optional tour guides', 'Drinks'],
   ARRAY['Tour starts early in the morning from Cairo.', 'Sightseeing in small groups.'],
   7),

  ('dahab-red-sea', 'Dahab (Red Sea)', 'Dahab (Red Sea); 2 Nights, 3 Days', 'adventure', '2 Nights, 3 Days',
   'One of Sinai''s most treasured diving destinations. The Blue Hole and Canyon are internationally famous dive spots.',
   '/images/tours--dahab.webp',
   '{}', '{}', '{}', '{}',
   8),

  ('siwa-oasis', 'Siwa Oasis', 'Siwa Oasis Tour from Cairo, 2 Nights 3 Days', 'adventure', '2 Nights, 3 Days',
   'Salt lakes, Cleopatra Spring, Shali Fortress, Oracle Temple, desert safari and hot springs.',
   '/images/7f5e910fdb3056ca3aba57fbdcf2a476.webp',
   '{}', '{}', '{}', '{}',
   9),

  ('aswan-luxor-nile-cruise', 'Aswan & Luxor with Nile Cruise', 'Aswan, Luxor with Nile Cruise; 3 Nights, 4 Days', 'history', '3 Nights, 4 Days',
   'A 5-star Nile cruise from Luxor or Aswan with hot air balloon ride and Abu Simbel.',
   '/images/tours--aswan.webp',
   '{}', '{}', '{}', '{}',
   10),

  ('aswan-luxor-hotels', 'Aswan, Luxor & Abu Simbel Hotels', 'Aswan, Luxor & Abu Simbel 2 Nights, 3 Days', 'history', '2 Nights, 3 Days',
   'Classic 3-day trip by 1st class train staying in 3-star hotels.',
   '/images/tours--aswan.webp',
   '{}', '{}', '{}', '{}',
   11);

-- ============================================================================
-- TOUR ITINERARIES
-- ============================================================================
-- Giza Pyramids
insert into public.tour_itinerary (tour_id, day_label, description, sort_order)
select t.id, 'Full day',
  'You will be picked up from Dahab Hostel''s reception early morning by our English speaking driver, and transferred to the Giza Pyramids and Sphinx area, Sakkara (The Step Pyramid) area, Memphis Museum and Dahshour (The Red Pyramid). The driver waits for you until you finish sightseeing and brings you back to the hostel.',
  1
from public.tours t where t.slug = 'giza-pyramids';

-- Giza + GEM
insert into public.tour_itinerary (tour_id, day_label, description, sort_order)
select t.id, 'Full day',
  'Morning visit to the Giza Pyramids and Sphinx, followed by the Grand Egyptian Museum. Grand Egyptian Museum tickets are sold online only for a set time slot; we will book it for you when you join our tour.',
  1
from public.tours t where t.slug = 'giza-grand-egyptian-museum';

-- Islamic & Coptic Cairo
insert into public.tour_itinerary (tour_id, day_label, description, sort_order)
select t.id, 'Full day',
  'A guided city tour through Islamic Cairo (the Citadel, Mohamed Ali Mosque, Ibn Tulun Mosque, Sultan Hassan Mosque) and Coptic Cairo (the Hanging Church, Abu Serga, Ben Ezra Synagogue, St. Barbara Church).',
  1
from public.tours t where t.slug = 'islamic-coptic-cairo';

-- Alexandria
insert into public.tour_itinerary (tour_id, day_label, description, sort_order)
select t.id, 'Full day',
  'Early in the morning our driver will pick you up from reception. You will have the driver for the whole day to see a number of sights before returning to Cairo in the evening.',
  1
from public.tours t where t.slug = 'alexandria';

-- Aswan Luxor Abu Simbel (Nile Cruise)
insert into public.tour_itinerary (tour_id, day_label, description, sort_order)
select t.id, v.day_label, v.description, v.sort_order
from public.tours t,
(values
  ('Day 1', 'Check in to the 5-star Nile cruise; visit Karnak and Luxor Temples on the East Bank. Overnight on board.', 1),
  ('Day 2', 'Free hot air balloon ride, then the West Bank: Valley of the Kings, Temple of Queen Hatshepsut and Colossi of Memnon. Sail towards Aswan.', 2),
  ('Day 3', 'Visit the Temple of Horus in Edfu and the Temple of Sobek in Kom Ombo. Continue to Aswan.', 3),
  ('Day 4', 'Abu Simbel, Philae Temple and the Aswan High Dam. Evening train back to Cairo.', 4)
) as v(day_label, description, sort_order)
where t.slug = 'aswan-luxor-abu-simbel';

-- Aswan Luxor Budget Trip
insert into public.tour_itinerary (tour_id, day_label, description, sort_order)
select t.id, v.day_label, v.description, v.sort_order
from public.tours t,
(values
  ('Day 1', 'Depart Cairo by bus at 8 PM. Visit Philae Temple in Aswan; overnight in the Aswan hostel.', 1),
  ('Day 2', 'At 4 AM transfer to Abu Simbel. Return around 1 PM, then a traditional felucca sailing with lunch and dinner; overnight under the stars.', 2),
  ('Day 3', 'Arrive Aqaba Port around 7 AM, transfer to Luxor. Explore Karnak and Luxor Temples; overnight in the Luxor hostel.', 3),
  ('Day 4', 'Visit the Valley of the Kings, Colossi of Memnon and Hatshepsut Temple; night bus back to Cairo.', 4)
) as v(day_label, description, sort_order)
where t.slug = 'aswan-luxor-hostels-budget-trip';

-- Bahareya
insert into public.tour_itinerary (tour_id, day_label, description, sort_order)
select t.id, v.day_label, v.description, v.sort_order
from public.tours t,
(values
  ('Day 1', 'Depart Cairo by bus to Bahareya Oasis (about 4 hrs). Transfer to a camp-style hotel, lunch, then a local village tour, sand dunes, English Mountain, Flower Stone, Salt Lake and hot springs.', 1),
  ('Day 2', '4x4 Jeep Safari: hot water spring, Bedouin villages, Akabat Desert dunes and Crystal Mountain. Camp overnight in the White Desert with a Bedouin BBQ dinner under the stars.', 2),
  ('Day 3', 'After breakfast, visit the Black Desert with its dark cones and rocks. Return to Cairo around 5 PM.', 3)
) as v(day_label, description, sort_order)
where t.slug = 'bahareya-oasis-white-desert';

-- ============================================================================
-- TOUR GALLERY IMAGES
-- ============================================================================
-- Giza Pyramids
insert into public.tour_gallery (tour_id, image_url, caption, sort_order)
select t.id, v.url, v.caption, v.sort_order
from public.tours t,
(values
  ('/images/tours--giza-1.webp', 'Pyramids of Giza', 1),
  ('/images/tours--giza-2.webp', 'Sakkara Pyramid', 2),
  ('/images/tours--giza-3.webp', 'Red Pyramid, Dahshour', 3),
  ('/images/tours--giza-4.webp', 'Bent Pyramid, Dahshour', 4)
) as v(url, caption, sort_order)
where t.slug = 'giza-pyramids';

-- Giza + GEM
insert into public.tour_gallery (tour_id, image_url, caption, sort_order)
select t.id, v.url, v.caption, v.sort_order
from public.tours t,
(values
  ('/images/tours--gem-1.webp', 'The Grand Egyptian Museum', 1),
  ('/images/tours--gem-2.webp', 'Colossus of Ramses II, GEM atrium', 2),
  ('/images/tours--gem-3.webp', 'The Grand Staircase, GEM', 3),
  ('/images/tours--gem-6.webp', 'View of the Pyramids of Giza from the GEM', 4)
) as v(url, caption, sort_order)
where t.slug = 'giza-grand-egyptian-museum';

-- Islamic & Coptic Cairo
insert into public.tour_gallery (tour_id, image_url, caption, sort_order)
select t.id, v.url, v.caption, v.sort_order
from public.tours t,
(values
  ('/images/tours--islamic-1.webp', 'Mohamed Ali (Alabaster) Mosque at the Citadel', 1),
  ('/images/tours--islamic-5.webp', 'Inside Sultan Hassan Mosque', 2),
  ('/images/tours--islamic-7.webp', 'Entrance of the Hanging Church Basilica', 3),
  ('/images/tours--islamic-8.webp', 'Ibn Tulun Mosque', 4)
) as v(url, caption, sort_order)
where t.slug = 'islamic-coptic-cairo';

-- Aswan Luxor Nile Cruise
insert into public.tour_gallery (tour_id, image_url, caption, sort_order)
select t.id, v.url, v.caption, v.sort_order
from public.tours t,
(values
  ('/images/tours--aswan-1.webp', 'Pillars of Karnak Temple, Luxor', 1),
  ('/images/tours--aswan-2.webp', 'Abu Simbel', 2),
  ('/images/tours--aswan-7.webp', '5-Star Nile Cruise', 3),
  ('/images/tours--aswan-13.webp', 'Valley of the Kings, Luxor West Bank', 4)
) as v(url, caption, sort_order)
where t.slug = 'aswan-luxor-abu-simbel';

-- Aswan Budget
insert into public.tour_gallery (tour_id, image_url, caption, sort_order)
select t.id, v.url, v.caption, v.sort_order
from public.tours t,
(values
  ('/images/tours--aswan-5.webp', 'Feluccas on the Nile in magical Aswan', 1),
  ('/images/tours--aswan-6.webp', 'Nile in Aswan', 2),
  ('/images/tours--aswan-10.webp', 'Colossi of Memnon, Luxor', 3),
  ('/images/tours--aswan-12.webp', 'Philae Temple, Aswan', 4)
) as v(url, caption, sort_order)
where t.slug = 'aswan-luxor-hostels-budget-trip';

-- White Desert
insert into public.tour_gallery (tour_id, image_url, caption, sort_order)
select t.id, v.url, v.caption, v.sort_order
from public.tours t,
(values
  ('/images/tours--wd-1.webp', 'The White Desert', 1),
  ('/images/tours--wd-2.webp', 'The Black Desert', 2),
  ('/images/tours--wd-3.webp', 'Chalky rock formations', 3),
  ('/images/tours--wd-5.webp', '4x4 Jeep Safari', 4),
  ('/images/tours--wd-7.webp', 'Crystal Mountain', 5)
) as v(url, caption, sort_order)
where t.slug = 'bahareya-oasis-white-desert';

-- Dahab
insert into public.tour_gallery (tour_id, image_url, caption, sort_order)
select t.id, v.url, v.caption, v.sort_order
from public.tours t,
(values
  ('/images/tours--dahab-1.webp', 'Dahab City', 1),
  ('/images/tours--dahab-3.webp', 'The famous Blue Hole', 2),
  ('/images/tours--dahab-6.webp', 'Red Sea corals', 3)
) as v(url, caption, sort_order)
where t.slug = 'dahab-red-sea';

-- ============================================================================
-- ENTRANCE FEES
-- ============================================================================
insert into public.fee_groups (group_name, tagline, note, sort_order) values
  ('Cairo Attractions', 'Discover Giza with Us', null, 1),
  ('Islamic & Coptic Cairo', 'Discover the heart of Cairo’s history', null, 2),
  ('Luxor, Aswan & Abu Simbel', 'Uncover the secrets of Luxor, Aswan & Abu Simbel', null, 3),
  ('Alexandria Attractions', 'Come Sail into Alexandria’s Timeless Charm', null, 4),
  ('Dahab Attractions', 'Experience the Chill Vibes of Dahab', null, 5),
  ('Siwa Attractions', 'Discover Siwa with Us', 'Shali Fortress is free to visit.', 6),
  ('Fayoum Attractions', null, null, 7),
  ('White Desert', 'Uncover the Magic of the White Desert', null, 8);

-- Cairo Attractions
insert into public.fee_items (group_id, site_name, price, is_addon, sort_order)
select g.id, v.site_name, v.price, v.is_addon, v.sort_order
from public.fee_groups g,
(values
  ('Giza Pyramids and Sphinx Area', 'EGP 700', false, 1),
  ('Saqqara', 'EGP 600', false, 2),
  ('Memphis Museum', 'EGP 200', false, 3),
  ('Grand Egyptian Museum', 'EGP 1830', false, 4),
  ('Dahshur (The Red & Bend Pyramid)', 'EGP 200', false, 5),
  ('Inside Khufu Pyramid', 'EGP 1500', false, 6),
  ('Pyramids Sound & Light Show', 'EGP 1000', false, 7)
) as v(site_name, price, is_addon, sort_order)
where g.group_name = 'Cairo Attractions';

-- Islamic & Coptic Cairo
insert into public.fee_items (group_id, site_name, price, is_addon, sort_order)
select g.id, v.site_name, v.price, v.is_addon, v.sort_order
from public.fee_groups g,
(values
  ('The Citadel of Saladin (El-Qala)', 'EGP 550', false, 1),
  ('Mosque of El-Rifai', 'EGP 220', false, 2),
  ('Sultan Hassan Madrassa and Mosque', 'EGP 220', false, 3)
) as v(site_name, price, is_addon, sort_order)
where g.group_name = 'Islamic & Coptic Cairo';

-- Luxor, Aswan & Abu Simbel
insert into public.fee_items (group_id, site_name, price, is_addon, sort_order)
select g.id, v.site_name, v.price, v.is_addon, v.sort_order
from public.fee_groups g,
(values
  ('Karnak Temple', 'EGP 600', false, 1),
  ('Luxor Temple', 'EGP 500', false, 2),
  ('Valley of the Kings', 'EGP 750', false, 3),
  ('The Temple of Queen Hatshepsut', 'EGP 440', false, 4),
  ('The Temple Of Horus (Edfu)', 'EGP 550', false, 5),
  ('Temple of Sobek in Kom Ombo', 'EGP 450', false, 6),
  ('Abu Simbel', 'EGP 750', false, 7),
  ('Philae Templet', 'EGP 550', false, 8),
  ('Aswan High Dam', 'EGP 200', false, 9),
  ('Sound and Light Show (Karnak temple)', 'EGP 960', true, 10),
  ('Sound and Light Show (Abu Simbel)', 'EGP 1000', true, 11),
  ('Sound and Light Show (Edfu)', 'EGP 675', true, 12),
  ('Sound and Light Show (Philae Temple)', 'EGP 1000', true, 13)
) as v(site_name, price, is_addon, sort_order)
where g.group_name = 'Luxor, Aswan & Abu Simbel';

-- Alexandria Attractions
insert into public.fee_items (group_id, site_name, price, is_addon, sort_order)
select g.id, v.site_name, v.price, v.is_addon, v.sort_order
from public.fee_groups g,
(values
  ('Citadel of Qaitbay', 'EGP 200', false, 1),
  ('The Library of Alexandria', 'EGP 150', false, 2),
  ('Pompey’s Pillar', 'EGP 150', false, 3),
  ('Montaza beach and palace', 'EGP 25', false, 4)
) as v(site_name, price, is_addon, sort_order)
where g.group_name = 'Alexandria Attractions';

-- Dahab Attractions
insert into public.fee_items (group_id, site_name, price, is_addon, sort_order)
select g.id, v.site_name, v.price, v.is_addon, v.sort_order
from public.fee_groups g,
(values
  ('Blue Hole', 'EGP 500', false, 1)
) as v(site_name, price, is_addon, sort_order)
where g.group_name = 'Dahab Attractions';

-- Siwa Attractions
insert into public.fee_items (group_id, site_name, price, is_addon, sort_order)
select g.id, v.site_name, v.price, v.is_addon, v.sort_order
from public.fee_groups g,
(values
  ('Temple of the Oracle of Amun (Alexander’s Temple)', 'EGP 120', false, 1),
  ('Mountain of the Dead', 'EGP 120', false, 2)
) as v(site_name, price, is_addon, sort_order)
where g.group_name = 'Siwa Attractions';

-- Fayoum Attractions
insert into public.fee_items (group_id, site_name, price, is_addon, sort_order)
select g.id, v.site_name, v.price, v.is_addon, v.sort_order
from public.fee_groups g,
(values
  ('Qasr Qarun (Dionysias)', 'EGP 150', false, 1),
  ('Hawara Pyramid', 'EGP 150', false, 2),
  ('Lahun Pyramid', 'EGP 150', false, 3),
  ('Karanis', 'EGP 150', false, 4)
) as v(site_name, price, is_addon, sort_order)
where g.group_name = 'Fayoum Attractions';

-- White Desert
insert into public.fee_items (group_id, site_name, price, is_addon, sort_order)
select g.id, v.site_name, v.price, v.is_addon, v.sort_order
from public.fee_groups g,
(values
  ('National park', 'EGP 250', false, 1)
) as v(site_name, price, is_addon, sort_order)
where g.group_name = 'White Desert';

insert into public.gallery (image_url, caption, group_tag, sort_order) values
  ('/images/photos/room-0-double-ensuite.webp', 'Deluxe Double; Ensuite', 'room', 1),
  ('/images/photos/room-1-dorm-1.webp', 'Mixed Dorm Room', 'room', 2),
  ('/images/photos/room-2-42ae3007-3fe1-42fa-8b7e-db439af2b3f5.webp', 'Mixed Dorm Room', 'room', 3),
  ('/images/photos/room-3-img-4619.webp', 'Female Dorm Room', 'room', 4),
  ('/images/photos/room-4-e5098763-60c9-484b-9dc8-cfd20b6a8357.webp', 'Deluxe Quadruple; Ensuite', 'room', 5),
  ('/images/photos/room-5-dorm-12.webp', 'Mixed Dorm Room', 'room', 6),
  ('/images/photos/room-6-89d176d4-a19d-4730-92dd-e70e7a7aa126.webp', 'Mixed Dorm Room', 'room', 7),
  ('/images/photos/room-7-single-shared-bathroom.webp', 'Single; Shared bathroom', 'room', 8),
  ('/images/photos/room-8-img-4047.webp', 'Deluxe Double; Ensuite', 'room', 9),
  ('/images/photos/room-9-img-5925.webp', 'Shared Bathroom', 'room', 10),
  ('/images/photos/room-10-793ecd09-47b0-42af-a598-3945363d6d59.webp', 'Our Rooms', 'room', 11),
  ('/images/photos/room-11-ensuite-bathroom-female-dorm.webp', 'Ensuite bathroom', 'room', 12),
  ('/images/photos/room-12-95ac64e9-e9b4-4e51-823f-a7b7f242aec6.webp', 'Deluxe Triple; Ensuite', 'room', 13),
  ('/images/photos/room-13-img-5105.webp', 'Shared Bathroom', 'room', 14),
  ('/images/photos/room-14-img-5916.webp', 'Shared Bathroom', 'room', 15),
  ('/images/photos/room-15-img-4430.webp', 'Shared Bathroom', 'room', 16),
  ('/images/photos/terrace-0-8382316.webp', 'Our outdoor terrace', 'terrace', 17),
  ('/images/photos/terrace-1-8653876.webp', 'Our rooftop terrace', 'terrace', 18),
  ('/images/photos/terrace-2-128626.webp', 'Our outdoor terrace', 'terrace', 19),
  ('/images/photos/terrace-3-8993991.webp', 'Our outdoor terrace', 'terrace', 20),
  ('/images/photos/terrace-4-6111831.webp', 'Our rooftop terrace', 'terrace', 21),
  ('/images/photos/terrace-5-7655053.webp', 'Our outdoor terrace', 'terrace', 22),
  ('/images/photos/terrace-6-2494378.webp', 'Our rooftop terrace', 'terrace', 23),
  ('/images/photos/terrace-7-8931241.webp', 'Guest reading and enjoying the sun', 'terrace', 24),
  ('/images/photos/terrace-8-8727655.webp', 'Corridor', 'terrace', 25),
  ('/images/photos/terrace-9-8746907.webp', 'Our rooftop terrace', 'terrace', 26),
  ('/images/photos/terrace-10-7181697.webp', 'Our outdoor terrace', 'terrace', 27),
  ('/images/photos/terrace-11-2176192.webp', 'Flowers', 'terrace', 28),
  ('/images/photos/terrace-12-1693017.webp', 'Your room directly by the terrace', 'terrace', 29),
  ('/images/photos/terrace-13-4371104.webp', 'Plants', 'terrace', 30),
  ('/images/photos/terrace-14-1799900.webp', 'Bamboo shaded areas', 'terrace', 31),
  ('/images/photos/terrace-15-3739744.webp', 'Our outdoor terrace', 'terrace', 32),
  ('/images/photos/terrace-16-843624.webp', 'Bamboo shaded areas', 'terrace', 33),
  ('/images/photos/terrace-17-488992.webp', 'Cactus', 'terrace', 34),
  ('/images/photos/terrace-18-1248503.webp', 'The Terrace', 'terrace', 35),
  ('/images/photos/terrace-19-8450459.webp', 'Ali, Receptionist', 'terrace', 36);


-- ============================================================================
-- BLOG POSTS (placeholder slugs)
-- ============================================================================
insert into public.blog_posts (title, slug, image_url, is_published, published_at) values
  ('Travelling to Egypt: Is it Safe?', 'travelling-to-egypt-is-it-safe', '/images/blog--pyramid-1.webp', true, now()),
  ('Discover the Giza Pyramids', 'discover-the-giza-pyramids', '/images/blog--pyramid-2.webp', true, now()),
  ('Budget Travel Tips for Cairo', 'budget-travel-tips-for-cairo', '/images/blog--pyramid-3.webp', true, now());

-- ============================================================================
-- SITE SETTINGS
-- ============================================================================
insert into public.site_settings (key, value) values
  ('site', '{
    "name": "Dahab Hostel",
    "fullName": "Dahab Hostel Cairo",
    "tagline": "Your Oasis in the City...",
    "title": "#1 Best Hostel Egypt - Best small Hostel in Africa — Dahab Hostel Cairo",
    "description": "Award-winning Rooftop hostel in Downtown Cairo city center. Rooftop terraces to relax, study or be social and meet solo travelers. Dorms and private rooms, 24/7 reception, airport pickup and budget tours.",
    "url": "https://dahabhostel.com",
    "email": "info@dahabhostel.com",
    "phone": "+20 2 257 99104",
    "mobile": "+201090400310",
    "address": "26 Mahmoud Bassiouny St. Talaat Harb Sq. 11556 Cairo, Egypt",
    "building": "Building No. 26 – Rooftop 7th floor",
    "foundSince": 1998,
    "guests": "over 800,000 guests",
    "bookingUrl": "https://hotels.cloudbeds.com/en/reservation/eQvcYi?currency=egp"
  }'::jsonb),
  ('room_rates_note', '"*Prices are per Room per Night in Egyptian Pounds"'::jsonb),
  ('airport_pickup_prices', '[
    "Cairo Airport — 550 EGP per Car (1 to 3 PaX)",
    "Sphinx Airport — 1000 EGP per Car (1 to 3 PaX)",
    "For groups of more than 3 PaX, please contact us for a price quote."
  ]'::jsonb),
  ('fee_notes', '[
    "Entrance fees listed above are excluded and must be paid by card only at the sites.",
    "However, if you book the tour with us, you can pay in cash.",
    "Grand Egyptian Museum tickets are sold online only, for a set time slot. We will book it for you when you join our tour."
  ]'::jsonb),
  ('provided_amenities', '[
    "Privates and Dorms", "Open 24/7", "Safety deposit box", "No curfew",
    "Friendly staff", "Travel info", "Airport pickup service", "FREE WiFi",
    "Breakfast", "Guest kitchen", "Luggage storage", "Laundry service"
  ]'::jsonb);
