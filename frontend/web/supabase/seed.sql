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
--
-- Mirrors dahabhostel.com field for field: one row per tour (the five legacy
-- `.html` slugs are category 'sub' detail pages), with the bookable options in
-- public.tour_variants.
-- ============================================================================
insert into public.tours (slug, title, card_title, category, duration, description, intro, details_title, image_url, inclusions, exclusions, notes, extras, offer, meta_title, meta_description, meta_keywords, sort_order) values
  ('giza-pyramids', 'Giza Pyramids; Day trip', 'Giza Pyramids and Sphinx', 'history', 'Day trip',
   'The Giza Necropolis stands on the Giza Plateau, on the outskirts of Cairo, Egypt. complex of ancient monuments includes the three pyramids known as the Great Pyramids, along with the massive sculpture known as the Great Sphinx. It is located 25 km southwest of Cairo city center. One of the monuments, the Great Pyramid of Giza, is the only remaining monument of the Seven Wonders of the Ancient World.',
   ARRAY['The Giza Necropolis stands on the Giza Plateau, on the outskirts of Cairo, Egypt. complex of ancient monuments includes the three pyramids known as the Great Pyramids, along with the massive sculpture known as the Great Sphinx.', 'It is located 25 km southwest of Cairo city center. One of the monuments, the Great Pyramid of Giza, is the only remaining monument of the Seven Wonders of the Ancient World.']::text[], 'Tour Details', '/images/tours--giza.webp',
   ARRAY['Full day trip transportation with a private car and English speaking driver']::text[], ARRAY['Entrance fees to touristic sites.']::text[], ARRAY['This tour starts early in the morning, ends afternoon.', 'Times are flexible upon your request, but please note that all sights open at 8:00 AM and close at 4:00 PM)']::text[], ARRAY['Tourist guides are optional for an extra charge (English, French, Spanish and German languages available)']::text[],
   '{"title": "Special Offer 2026", "parts": ["This tour is available for FREE when you book our best selling ", {"text": "4 Nights, 5 Days; Aswan, Luxor & Abu Simbel"}, " or ", {"text": "3 Nights; 4 Days; Aswan, Luxor with Nile Cruise", "slug": "3-nights-4-days-aswan-luxor-with-nile-cruise"}]}'::jsonb, 'Giza Pyramids & Sphinx | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!', 'The Giza Necropolis stands on the Giza Plateau, on the outskirts of Cairo, Egypt. complex of ancient monuments includes the three pyramids known as the Great Pyramids, along with the massive sculpture known as the Great Sphinx', 'dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, giza, pyramids, sphinx, tour,',
   1),
  ('aswan-luxor-abu-simbel', 'Aswan, Luxor and Abu Simbel', 'Aswan, Luxor and Abu Simbel', 'history', '',
   'Luxor has frequently been characterized as the "world''s greatest open air museum", as the ruins of the temple complexes at Karnak and Luxor stand within the modern city. Immediately opposite, across the Nile River, lie the monuments, temples and tombs on the West Bank Necropolis, which include the Valley of the Kings and Valley of the Queens. Thousands of international tourists arrive annually to visit these monuments.',
   ARRAY['Luxor has frequently been characterized as the "world''s greatest open air museum", as the ruins of the temple complexes at Karnak and Luxor stand within the modern city. Immediately opposite, across the Nile River, lie the monuments, temples and tombs on the West Bank Necropolis, which include the Valley of the Kings and Valley of the Queens.', 'Thousands of international tourists arrive annually to visit these monuments.']::text[], '', '/images/tours--aswan.webp',
   '{}', '{}', '{}', '{}',
   '{"title": "Special Offer 2026", "parts": ["Book our best selling Aswan, Luxor and Abu Simbel with Nile Cruise; ", {"text": "3 Nights, 4 Days", "slug": "3-nights-4-days-aswan-luxor-with-nile-cruise"}, " Now and get FREE ", {"text": "Giza Pyramids; Daytrip", "slug": "giza-pyramids"}, " and FREE hot air balloon ride in Luxor"]}'::jsonb, 'Aswan, Luxor & Abu Simbel with Nile Cruise | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!', 'Luxor has frequently been characterized as the "world''s greatest open air museum", as the ruins of the temple complexes at Karnak and Luxor stand within the modern city. Immediately opposite, across the Nile River, lie the monuments, temples and tombs on', 'dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, pyramids, sphinx, tour, luxor,',
   2),
  ('islamic-coptic-cairo', 'City tour (Islamic and Coptic Cairo); Day trip', 'Islamic and Coptic Cairo', 'history', 'Day trip',
   'Islamic Cairo is a part of central Cairo noted for its historically important mosques and other Islamic monuments. It is overlooked by the Cairo Citadel. Islamic Cairo, also referred to as Medieval Cairo or Fatimid Cairo, the economic and administrative capital was in nearby Fustat. Coptic Cairo, part of old Cairo, was a stronghold for Christianity in Egypt until the Islamic era, though most of the current buildings of the churches in Coptic Cairo were built after the Muslim conquest of Egypt.',
   ARRAY['Islamic Cairo is a part of central Cairo noted for its historically important mosques and other Islamic monuments. It is overlooked by the Cairo Citadel. Islamic Cairo, also referred to as Medieval Cairo or Fatimid Cairo, the economic and administrative capital was in nearby Fustat.', 'Coptic Cairo, part of old Cairo, was a stronghold for Christianity in Egypt until the Islamic era, though most of the current buildings of the churches in Coptic Cairo were built after the Muslim conquest of Egypt.']::text[], 'Tour details', '/images/tours--islamic.webp',
   ARRAY['Full day trip transportation with a private car and English speaking driver']::text[], ARRAY['Entrance fees to touristic sites.']::text[], ARRAY['This tour starts early in the morning, ends afternoon.', 'Times are flexible upon your request, but please note that all sights open at 8:00 AM and close at 4:00 PM)']::text[], ARRAY['Tourist guides are optional for an extra charge (English, French, Spanish and German languages available)']::text[],
   null, 'Islamic & Coptic Cairo | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!', 'Islamic Cairo is a part of central Cairo noted for its historically important mosques and other Islamic monuments. It is overlooked by the Cairo Citadel. Islamic Cairo, also referred to as Medieval Cairo or Fatimid Cairo, the economic and administrative c', 'dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, giza, pyramids, sphinx, tour,',
   3),
  ('bahareya-oasis-white-desert', 'Bahareya Oasis, White desert', 'Bahareya Oasis (White desert)', 'adventure', '',
   'The white desert has a white, cream color and has massive chalk rock formations that have been created as a result of occasional sandstorms in the area. The white desert is such a beautiful location for camping trips. A night under the stars in the White Desert is an experience never forgotten. As the sky turns pink then deepest fiery orange, the rock-shapes fade and silence is all around.',
   ARRAY['The white desert has a white, cream color and has massive chalk rock formations that have been created as a result of occasional sandstorms in the area. The white desert is such a beautiful location for camping trips.', 'A night under the stars in the White Desert is an experience never forgotten. As the sky turns pink then deepest fiery orange, the rock-shapes fade and silence is all around.']::text[], '', '/images/tours--bahareya.webp',
   '{}', '{}', '{}', '{}',
   null, 'Bahareya Oasis (White Desert) | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!', 'The white desert has a white, cream color and has massive chalk rock formations that have been created as a result of occasional sandstorms in the area. The white desert is such a beautiful location for camping trips.     A night under the stars in th', 'dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, pyramids, sphinx, tour, luxor,',
   4),
  ('alexandria', 'Alexandria; Day trip', 'Alexandria', 'adventure', 'Day trip',
   'As Egypt’s second largest city Alexandria has plenty to see and do. We offer a one day tour for those short on time but still want to see all that they can. Early in the morning our driver will come to pick you up from reception. You will have the driver for the whole day and he will take you to see a number of sights before returning back to Cairo in the evening.',
   ARRAY['As Egypt’s second largest city Alexandria has plenty to see and do. We offer a one day tour for those short on time but still want to see all that they can.', 'Early in the morning our driver will come to pick you up from reception. You will have the driver for the whole day and he will take you to see a number of sights before returning back to Cairo in the evening.']::text[], '', '/images/tours--alexandria.webp',
   ARRAY['Full day trip transportation with a private car and English speaking driver']::text[], ARRAY['Entrance fees to touristic sites.']::text[], ARRAY['This tour starts early in the morning, ends afternoon.']::text[], '{}',
   null, 'Alexandria', 'Luxor has frequently been characterized as the "world''s greatest open air museum", as the ruins of the temple complexes at Karnak and Luxor stand within the modern city. Immediately opposite, across the Nile River, lie the monuments, temples and tombs on', 'dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, pyramids, sphinx, tour, luxor,',
   5),
  ('dahab-red-sea', 'Dahab (Red Sea); 2 Nights, 3 Days', 'Dahab, Red sea', 'adventure', '2 Nights, 3 Days',
   'Departure from Cairo at midnight by Local Bus or Private air-conditioned bus to Dahab city. It takes around 8-9 Hrs.',
   ARRAY['Departure from Cairo at midnight by Local Bus or Private air-conditioned bus to Dahab city. It takes around 8-9 Hrs.']::text[], '', '/images/tours--dahab.webp',
   ARRAY['Snorkeling equipment is included in the price.', 'Transportations are included in the price.']::text[], ARRAY['Entrance fees to Blue hole "10 USD/person".', 'Meals not mentioned in the itinerary.']::text[], '{}', '{}',
   null, 'Dahab (Red Sea) | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!', 'Dahab is considered to be one of the Sinai''s most treasured diving destinations. The nearby Blue Hole and Canyon are internationally famous dive spots. Snorkeling is also a popular activity with many reefs immediately adjacent to waterfront hotels. With i', 'dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, giza, pyramids, sphinx, tour',
   6),
  ('siwa-oasis', 'Siwa Oasis; 2 Nights, 3 Days', 'Siwa Oasis', 'adventure', '2 Nights, 3 Days',
   'You will be picked up from Dahab Hostel''s reception and travel by night bus from Cairo to Siwa Oasis for a three-day adventure of nature, history and desert safari. On the last day, a night bus takes you back to Cairo.',
   ARRAY['You will be picked up from Dahab Hostel''s reception and travel by night bus from Cairo to Siwa Oasis for a three-day adventure of nature, history and desert safari. On the last day, a night bus takes you back to Cairo.']::text[], '', '/images/7f5e910fdb3056ca3aba57fbdcf2a476.webp',
   ARRAY['Round-trip night bus between Cairo and Siwa', 'Accommodation in a hostel (2 nights)', '3 breakfasts and 2 traditional Siwan dinners (Day 1 and Day 2)', 'Transportation to sightseeing as mentioned in the itinerary', '4x4 jeep desert safari with sandboarding']::text[], ARRAY['Entrance fees to touristic sites']::text[], ARRAY['This is a shared tour package. The order of activities may vary depending on group availability and the number of participants.', 'The desert safari may take place on any of the three days. All activities are included, but the schedule is flexible.']::text[], '{}',
   null, 'Siwa Oasis Tour from Cairo 2 Nights, 3 Days | Dahab Hostel', 'Join our 2 nights, 3 days Siwa Oasis trip from Cairo by bus: salt lakes, Cleopatra Spring, Shali Fortress, Oracle Temple, desert safari and hot springs.', '',
   7),
  ('3-nights-4-days-aswan-luxor-hostels-budget-trip', 'Aswan, Abu Simbel, Felucca & Luxor Hostels Budget Trip; 3 Nights, 4 Days', 'Aswan, Abu Simbel, Felucca & Luxor Hostels Budget Trip; 3 Nights, 4 Days', 'sub', '3 Nights, 4 Days',
   'Departure from Cairo at night by bus at 8 PM; our representative will be waiting for you, you will be transferred to the hostel, our representative will explain the program in details and the places to be visited which is as follows:',
   ARRAY['Departure from Cairo at night by bus at 8 PM; our representative will be waiting for you, you will be transferred to the hostel, our representative will explain the program in details and the places to be visited which is as follows:']::text[], '', '/images/tours--aswan.webp',
   ARRAY['1 night accommodation in an Aswan hostel and 1 night in a Luxor hostel', '1 night on board a traditional felucca, with lunch and dinner on Day 2 and breakfast on Day 3', 'Transportation for all scheduled tours and to and from the sightseeing locations mentioned in the itinerary', 'Transfer from the felucca arrival point (Aqaba Port) to Luxor', 'Professional tour guides for all sightseeing tours, except Abu Simbel']::text[], ARRAY['Entrance fees to all temples and archaeological sites mentioned in the itinerary', 'Tour guide at Abu Simbel Temple', 'Meals and drinks not specifically mentioned in the inclusions', 'Personal expenses and any additional services not mentioned in the package inclusions']::text[], ARRAY['Abu Simbel departure is at 4:00 AM, with the return to Aswan expected around 12:00 PM.', 'Entrance fees are not included and must be paid separately by card at each site.', 'The itinerary is subject to minor changes depending on local conditions and transportation schedules.']::text[], '{}',
   null, 'Aswan, Luxor Hostels & Felucca Trip, 3 Nights | Dahab Hostel', 'Budget 3 nights, 4 days trip from Cairo: Aswan, Abu Simbel, a night on a felucca and Luxor, staying in hostels. Night bus and transfers included.', '',
   8),
  ('3-nights-4-days-aswan-luxor-with-nile-cruise', 'Aswan, Luxor with Nile Cruise; 3 Nights, 4 Days', 'Aswan, Luxor with Nile Cruise; 3 Nights, 4 Days', 'sub', '3 Nights, 4 Days',
   '',
   '{}', '', '/images/tours--aswan.webp',
   '{}', ARRAY['Entrance fees to the mentioned sites', 'Beverages on the Nile Cruise boat', 'Any extras not mentioned in the itinerary (e.g.: food, drinks)']::text[], ARRAY['This tour is available to start every day.', 'The sightseeing activities are organized in small groups', 'Excursions, Cruise Sailing; arrivals/departures times at each stop is subject to minor changes, Any updates will always be shown at the Lobby of the cruise. You can always reach out to us on +201090400310 for any inquiries during your trip.']::text[], ARRAY['Upgrade to Sleeper Train (roundtrip tickets): 100 USD/person - in a Double cabin. The upgrade includes dinner and breakfast on the train, excludes any beverages.']::text[],
   '{"title": "Special Offer 2026", "parts": ["Book this tour Now and get FREE ", {"text": "Giza Pyramids; Daytrip", "slug": "giza-pyramids"}, " and FREE hot air balloon ride in Luxor."]}'::jsonb, '', '', '',
   9),
  ('2-nights-3-days-aswan-luxor--abu-simbel', 'Aswan, Luxor & Abu Simbel 2 Nights, 3 Days', 'Aswan, Luxor & Abu Simbel 2 Nights, 3 Days', 'sub', '',
   'Departure from Cairo at night by 1st class train at 10 PM (12 hrs. trip to Aswan); our representative will be waiting for you, holding a sign with your name, you will be transferred to the Hotel, our representative will explain the program in details and the places to be visited which is as follows:',
   ARRAY['Departure from Cairo at night by 1st class train at 10 PM (12 hrs. trip to Aswan); our representative will be waiting for you, holding a sign with your name, you will be transferred to the Hotel, our representative will explain the program in details and the places to be visited which is as follows:']::text[], '', '/images/tours--aswan.webp',
   ARRAY['Pick ups and transfers as mentioned', 'Trips to the mentioned sites (excluding entrance fees)', '1st class train tickets (sitting train): Cairo – Aswan & Luxor – Cairo', 'English speaking Egyptologist guide for the sights in Aswan & Luxor', '1 night accommodation in a 3*hotel in Aswan, including breakfast', '1 night accommodation in Luxor in 3* hotel, including breakfast', 'All taxes and service charge']::text[], ARRAY['Entrance fees to the mentioned sites', 'Egyptologist in Abu Simbel', 'Any extras not mentioned in the itinerary (e.g.: food, drinks)']::text[], ARRAY['This tour is available to start every day.', 'The sightseeing activities are organized in small groups']::text[], ARRAY['Upgrade to Sleeper Train (roundtrip tickets): 100 USD/person - in a Double cabin. The upgrade includes dinner and breakfast on the train, excludes any beverages.', 'Upgrade to 4* or 5* hotel available on request.']::text[],
   null, '', '', '',
   10),
  ('1-night-2-days-bahareya-oasis-white-desert', 'Bahareya Oasis (White Desert); 1 Night, 2 Days', 'Bahareya Oasis (White Desert); 1 Night, 2 Days', 'sub', '1 Night, 2 Days',
   'Departure from Cairo early in the morning by bus or microbus to Bahareya Oasis (around 4 hrs). Upon arrival the 4x4 Jeep tour starts early afternoon and you head into the vast desert for an unforgettable overnight camping adventure in the White Desert.',
   ARRAY['Departure from Cairo early in the morning by bus or microbus to Bahareya Oasis (around 4 hrs). Upon arrival the 4x4 Jeep tour starts early afternoon and you head into the vast desert for an unforgettable overnight camping adventure in the White Desert.']::text[], '', '/images/tours--bahareya.webp',
   ARRAY['Pickups and transfers as mentioned', '4x4 Jeep Safari tour in the White & Black Deserts', '1 night camping in the White Desert', 'Bedouin BBQ dinner and breakfast', 'English speaking driver', 'All taxes and service charge']::text[], ARRAY['Entrance fees to touristic sites', 'Any extras not mentioned in the itinerary (e.g.: drinks)']::text[], ARRAY['This tour starts early in the morning from Cairo.', 'The sightseeing activities are organized in small groups.']::text[], ARRAY['Upgrade to private transportation available on request.', 'Tourist guides are optional for an extra charge (English, French, Spanish and German languages available).']::text[],
   null, '', '', '',
   11),
  ('2-nights-3-days-bahareya-oasis-white-desert', 'Bahareya Oasis (White Desert); 2 Nights, 3 Days', 'Bahareya Oasis (White Desert); 2 Nights, 3 Days', 'sub', '2 Nights, 3 Days',
   'Departure from Cairo early in the morning by bus or microbus to Bahareya Oasis (around 4 hrs). This extended version gives you a full day to explore the oasis and its hot springs before heading into the White Desert for an overnight camping adventure.',
   ARRAY['Departure from Cairo early in the morning by bus or microbus to Bahareya Oasis (around 4 hrs). This extended version gives you a full day to explore the oasis and its hot springs before heading into the White Desert for an overnight camping adventure.']::text[], '', '/images/tours--bahareya.webp',
   ARRAY['Pickups and transfers as mentioned', '4x4 Jeep Safari tour in the White & Black Deserts', '1 night accommodation in a camp-style hotel in Bahareya, including dinner and breakfast', '1 night camping in the White Desert', 'Bedouin BBQ dinner and breakfast', 'English speaking driver', 'All taxes and service charge']::text[], ARRAY['Bus / microbus tickets to and from Bahareya Oasis', 'Entrance fees to touristic sites', 'Any extras not mentioned in the itinerary (e.g.: drinks)']::text[], ARRAY['This tour starts early in the morning from Cairo.', 'The sightseeing activities are organized in small groups.']::text[], ARRAY['Upgrade to private transportation available on request.', 'Tourist guides are optional for an extra charge (English, French, Spanish and German languages available).']::text[],
   null, '', '', '',
   12);

-- ============================================================================
-- TOUR VARIANTS
-- ============================================================================
insert into public.tour_variants (tour_id, variant_key, label, details_intro, details, details_outro, gallery, sort_order)
select t.id, 'classic', 'Giza Pyramids, Saqqara, Memphis & Dahshur', 'You will be picked up from Dahab hostel''s reception early morning by our English speaking driver, and you will be transferred to;',
  ARRAY['Giza Pyramids and Sphinx area', 'Sakkara (The Step Pyramid) area', 'Memphis Museum', 'Dahshour (The Red Pyramid)']::text[], 'The driver waits for you until you finish all your site seeing and brings you back to the hostel.',
  '[{"src": "/images/tours--giza-1.webp", "caption": "Pyramids of Giza"}, {"src": "/images/tours--giza-2.webp", "caption": "Sakkara Pyramid"}, {"src": "/images/tours--giza-3.webp", "caption": "Red Pyramid, Dahshour"}, {"src": "/images/tours--giza-4.webp", "caption": "Red Pyramid, Dahshour"}, {"src": "/images/tours--giza-5.webp", "caption": "Bent Pyramid, Dahshour"}, {"src": "/images/tours--giza-6.webp", "caption": "Memphis Museum"}]'::jsonb, 1
from public.tours t where t.slug = 'giza-pyramids';
insert into public.tour_variants (tour_id, variant_key, label, details_intro, details, details_outro, gallery, sort_order)
select t.id, 'gem', 'Giza Pyramids & Grand Egyptian Museum', 'You will be picked up from Dahab hostel''s reception early morning by our English speaking driver, and you will be transferred to;',
  ARRAY['Giza Pyramids and Sphinx area', 'The Grand Egyptian Museum (GEM)']::text[], 'The driver waits for you until you finish all your site seeing and brings you back to the hostel.',
  '[{"src": "/images/tours--gem-1.webp", "caption": "The Grand Egyptian Museum"}, {"src": "/images/tours--gem-2.webp", "caption": "Colossus of Ramses II, GEM atrium"}, {"src": "/images/tours--gem-3.webp", "caption": "The Grand Staircase, GEM"}, {"src": "/images/tours--gem-4.webp", "caption": "Statue of King Akhenaten on the Grand Staircase, GEM"}, {"src": "/images/tours--gem-5.webp", "caption": "The Hanging Obelisk, GEM"}, {"src": "/images/tours--gem-6.webp", "caption": "View of the Pyramids of Giza from the GEM"}]'::jsonb, 2
from public.tours t where t.slug = 'giza-pyramids';
insert into public.tour_variants (tour_id, variant_key, label, details_intro, details, details_outro, gallery, sort_order)
select t.id, 'luxor', 'Starting in Luxor', '',
  '{}', '',
  '[]'::jsonb, 1
from public.tours t where t.slug = '3-nights-4-days-aswan-luxor-with-nile-cruise';
insert into public.tour_variants (tour_id, variant_key, label, details_intro, details, details_outro, gallery, sort_order)
select t.id, 'aswan', 'Starting in Aswan', '',
  '{}', '',
  '[]'::jsonb, 2
from public.tours t where t.slug = '3-nights-4-days-aswan-luxor-with-nile-cruise';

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
