// Tour data mirroring the live site (dahabhostel.com), field for field.
//
// Source: the tour objects shipped in the live site's own bundle
// (https://dahabhostel.com/assets/index-pjL32xlt.js, read 2026-12-08), with image
// paths mapped onto the copies in /public/images.
//
// The live shape keeps one entry per tour and puts the bookable options inside
// `variants`. Five legacy `.html` slugs are real entries with category "sub":
// they have no card on the tours grid, but their detail pages must keep working.

export type TourGalleryImage = { src: string; caption: string };

/** A run of offer text, optionally linking to another tour by slug. */
export type OfferPart = string | { text: string; slug?: string };

export type TourOffer = { title: string; parts: OfferPart[] };

export type TourVariant = {
  id: string;
  label: string;
  detailsIntro?: string;
  details?: string[];
  detailsOutro?: string;
  gallery?: TourGalleryImage[];
};

export type Tour = {
  slug: string;
  category: "history" | "adventure" | "leisure" | "sub";
  cardTitle: string;
  title: string;
  /** The tail of the live title after the last ";", e.g. "Day trip", "3 Nights, 4 Days". */
  duration: string;
  /** intro[] joined, kept for SEO descriptions. */
  description: string;
  intro: string[];
  detailsTitle?: string;
  image: string;
  gallery?: TourGalleryImage[];
  /** Legacy: the translated overlays still carry a bullet list under this key. */
  highlights?: string[];
  variants?: TourVariant[];
  inclusions?: string[];
  exclusions?: string[];
  extras?: string[];
  notes?: string[];
  offer?: TourOffer | null;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
};

export const liveTours: Tour[] = [
  {
    "slug": "giza-pyramids",
    "category": "history",
    "cardTitle": "Giza Pyramids and Sphinx",
    "title": "Giza Pyramids; Day trip",
    "duration": "Day trip",
    "description": "The Giza Necropolis stands on the Giza Plateau, on the outskirts of Cairo, Egypt. complex of ancient monuments includes the three pyramids known as the Great Pyramids, along with the massive sculpture known as the Great Sphinx. It is located 25 km southwest of Cairo city center. One of the monuments, the Great Pyramid of Giza, is the only remaining monument of the Seven Wonders of the Ancient World.",
    "intro": [
      "The Giza Necropolis stands on the Giza Plateau, on the outskirts of Cairo, Egypt. complex of ancient monuments includes the three pyramids known as the Great Pyramids, along with the massive sculpture known as the Great Sphinx.",
      "It is located 25 km southwest of Cairo city center. One of the monuments, the Great Pyramid of Giza, is the only remaining monument of the Seven Wonders of the Ancient World."
    ],
    "detailsTitle": "Tour Details",
    "image": "/images/tours--giza.webp",
    "variants": [
      {
        "id": "classic",
        "label": "Giza Pyramids, Saqqara, Memphis & Dahshur",
        "detailsIntro": "You will be picked up from Dahab hostel's reception early morning by our English speaking driver, and you will be transferred to;",
        "details": [
          "Giza Pyramids and Sphinx area",
          "Sakkara (The Step Pyramid) area",
          "Memphis Museum",
          "Dahshour (The Red Pyramid)"
        ],
        "detailsOutro": "The driver waits for you until you finish all your site seeing and brings you back to the hostel.",
        "gallery": [
          {
            "src": "/images/tours--giza-1.webp",
            "caption": "Pyramids of Giza"
          },
          {
            "src": "/images/tours--giza-2.webp",
            "caption": "Sakkara Pyramid"
          },
          {
            "src": "/images/tours--giza-3.webp",
            "caption": "Red Pyramid, Dahshour"
          },
          {
            "src": "/images/tours--giza-4.webp",
            "caption": "Red Pyramid, Dahshour"
          },
          {
            "src": "/images/tours--giza-5.webp",
            "caption": "Bent Pyramid, Dahshour"
          },
          {
            "src": "/images/tours--giza-6.webp",
            "caption": "Memphis Museum"
          }
        ]
      },
      {
        "id": "gem",
        "label": "Giza Pyramids & Grand Egyptian Museum",
        "detailsIntro": "You will be picked up from Dahab hostel's reception early morning by our English speaking driver, and you will be transferred to;",
        "details": [
          "Giza Pyramids and Sphinx area",
          "The Grand Egyptian Museum (GEM)"
        ],
        "detailsOutro": "The driver waits for you until you finish all your site seeing and brings you back to the hostel.",
        "gallery": [
          {
            "src": "/images/tours--gem-1.webp",
            "caption": "The Grand Egyptian Museum"
          },
          {
            "src": "/images/tours--gem-2.webp",
            "caption": "Colossus of Ramses II, GEM atrium"
          },
          {
            "src": "/images/tours--gem-3.webp",
            "caption": "The Grand Staircase, GEM"
          },
          {
            "src": "/images/tours--gem-4.webp",
            "caption": "Statue of King Akhenaten on the Grand Staircase, GEM"
          },
          {
            "src": "/images/tours--gem-5.webp",
            "caption": "The Hanging Obelisk, GEM"
          },
          {
            "src": "/images/tours--gem-6.webp",
            "caption": "View of the Pyramids of Giza from the GEM"
          }
        ]
      }
    ],
    "inclusions": [
      "Full day trip transportation with a private car and English speaking driver"
    ],
    "exclusions": [
      "Entrance fees to touristic sites."
    ],
    "extras": [
      "Tourist guides are optional for an extra charge (English, French, Spanish and German languages available)"
    ],
    "notes": [
      "This tour starts early in the morning, ends afternoon.",
      "Times are flexible upon your request, but please note that all sights open at 8:00 AM and close at 4:00 PM)"
    ],
    "offer": {
      "title": "Special Offer 2026",
      "parts": [
        "This tour is available for FREE when you book our best selling ",
        {
          "text": "4 Nights, 5 Days; Aswan, Luxor & Abu Simbel"
        },
        " or ",
        {
          "text": "3 Nights; 4 Days; Aswan, Luxor with Nile Cruise",
          "slug": "3-nights-4-days-aswan-luxor-with-nile-cruise"
        }
      ]
    },
    "metaTitle": "Giza Pyramids & Sphinx | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!",
    "metaDescription": "The Giza Necropolis stands on the Giza Plateau, on the outskirts of Cairo, Egypt. complex of ancient monuments includes the three pyramids known as the Great Pyramids, along with the massive sculpture known as the Great Sphinx",
    "metaKeywords": "dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, giza, pyramids, sphinx, tour,"
  },
  {
    "slug": "aswan-luxor-abu-simbel",
    "category": "history",
    "cardTitle": "Aswan, Luxor and Abu Simbel",
    "title": "Aswan, Luxor and Abu Simbel",
    "duration": "",
    "description": "Luxor has frequently been characterized as the \"world's greatest open air museum\", as the ruins of the temple complexes at Karnak and Luxor stand within the modern city. Immediately opposite, across the Nile River, lie the monuments, temples and tombs on the West Bank Necropolis, which include the Valley of the Kings and Valley of the Queens. Thousands of international tourists arrive annually to visit these monuments.",
    "intro": [
      "Luxor has frequently been characterized as the \"world's greatest open air museum\", as the ruins of the temple complexes at Karnak and Luxor stand within the modern city. Immediately opposite, across the Nile River, lie the monuments, temples and tombs on the West Bank Necropolis, which include the Valley of the Kings and Valley of the Queens.",
      "Thousands of international tourists arrive annually to visit these monuments."
    ],
    "detailsTitle": "",
    "image": "/images/tours--aswan.webp",
    "variants": [],
    "inclusions": [],
    "exclusions": [],
    "extras": [],
    "notes": [],
    "offer": {
      "title": "Special Offer 2026",
      "parts": [
        "Book our best selling Aswan, Luxor and Abu Simbel with Nile Cruise; ",
        {
          "text": "3 Nights, 4 Days",
          "slug": "3-nights-4-days-aswan-luxor-with-nile-cruise"
        },
        " Now and get FREE ",
        {
          "text": "Giza Pyramids; Daytrip",
          "slug": "giza-pyramids"
        },
        " and FREE hot air balloon ride in Luxor"
      ]
    },
    "metaTitle": "Aswan, Luxor & Abu Simbel with Nile Cruise | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!",
    "metaDescription": "Luxor has frequently been characterized as the \"world's greatest open air museum\", as the ruins of the temple complexes at Karnak and Luxor stand within the modern city. Immediately opposite, across the Nile River, lie the monuments, temples and tombs on",
    "metaKeywords": "dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, pyramids, sphinx, tour, luxor,"
  },
  {
    "slug": "islamic-coptic-cairo",
    "category": "history",
    "cardTitle": "Islamic and Coptic Cairo",
    "title": "City tour (Islamic and Coptic Cairo); Day trip",
    "duration": "Day trip",
    "description": "Islamic Cairo is a part of central Cairo noted for its historically important mosques and other Islamic monuments. It is overlooked by the Cairo Citadel. Islamic Cairo, also referred to as Medieval Cairo or Fatimid Cairo, the economic and administrative capital was in nearby Fustat. Coptic Cairo, part of old Cairo, was a stronghold for Christianity in Egypt until the Islamic era, though most of the current buildings of the churches in Coptic Cairo were built after the Muslim conquest of Egypt.",
    "intro": [
      "Islamic Cairo is a part of central Cairo noted for its historically important mosques and other Islamic monuments. It is overlooked by the Cairo Citadel. Islamic Cairo, also referred to as Medieval Cairo or Fatimid Cairo, the economic and administrative capital was in nearby Fustat.",
      "Coptic Cairo, part of old Cairo, was a stronghold for Christianity in Egypt until the Islamic era, though most of the current buildings of the churches in Coptic Cairo were built after the Muslim conquest of Egypt."
    ],
    "detailsTitle": "Tour details",
    "image": "/images/tours--islamic.webp",
    "variants": [],
    "inclusions": [
      "Full day trip transportation with a private car and English speaking driver"
    ],
    "exclusions": [
      "Entrance fees to touristic sites."
    ],
    "extras": [
      "Tourist guides are optional for an extra charge (English, French, Spanish and German languages available)"
    ],
    "notes": [
      "This tour starts early in the morning, ends afternoon.",
      "Times are flexible upon your request, but please note that all sights open at 8:00 AM and close at 4:00 PM)"
    ],
    "offer": null,
    "metaTitle": "Islamic & Coptic Cairo | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!",
    "metaDescription": "Islamic Cairo is a part of central Cairo noted for its historically important mosques and other Islamic monuments. It is overlooked by the Cairo Citadel. Islamic Cairo, also referred to as Medieval Cairo or Fatimid Cairo, the economic and administrative c",
    "metaKeywords": "dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, giza, pyramids, sphinx, tour,"
  },
  {
    "slug": "bahareya-oasis-white-desert",
    "category": "adventure",
    "cardTitle": "Bahareya Oasis (White desert)",
    "title": "Bahareya Oasis, White desert",
    "duration": "",
    "description": "The white desert has a white, cream color and has massive chalk rock formations that have been created as a result of occasional sandstorms in the area. The white desert is such a beautiful location for camping trips. A night under the stars in the White Desert is an experience never forgotten. As the sky turns pink then deepest fiery orange, the rock-shapes fade and silence is all around.",
    "intro": [
      "The white desert has a white, cream color and has massive chalk rock formations that have been created as a result of occasional sandstorms in the area. The white desert is such a beautiful location for camping trips.",
      "A night under the stars in the White Desert is an experience never forgotten. As the sky turns pink then deepest fiery orange, the rock-shapes fade and silence is all around."
    ],
    "detailsTitle": "",
    "image": "/images/tours--bahareya.webp",
    "variants": [],
    "inclusions": [],
    "exclusions": [],
    "extras": [],
    "notes": [],
    "offer": null,
    "metaTitle": "Bahareya Oasis (White Desert) | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!",
    "metaDescription": "The white desert has a white, cream color and has massive chalk rock formations that have been created as a result of occasional sandstorms in the area. The white desert is such a beautiful location for camping trips.     A night under the stars in th",
    "metaKeywords": "dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, pyramids, sphinx, tour, luxor,"
  },
  {
    "slug": "alexandria",
    "category": "adventure",
    "cardTitle": "Alexandria",
    "title": "Alexandria; Day trip",
    "duration": "Day trip",
    "description": "As Egypt’s second largest city Alexandria has plenty to see and do. We offer a one day tour for those short on time but still want to see all that they can. Early in the morning our driver will come to pick you up from reception. You will have the driver for the whole day and he will take you to see a number of sights before returning back to Cairo in the evening.",
    "intro": [
      "As Egypt’s second largest city Alexandria has plenty to see and do. We offer a one day tour for those short on time but still want to see all that they can.",
      "Early in the morning our driver will come to pick you up from reception. You will have the driver for the whole day and he will take you to see a number of sights before returning back to Cairo in the evening."
    ],
    "detailsTitle": "",
    "image": "/images/tours--alexandria.webp",
    "variants": [],
    "inclusions": [
      "Full day trip transportation with a private car and English speaking driver"
    ],
    "exclusions": [
      "Entrance fees to touristic sites."
    ],
    "extras": [],
    "notes": [
      "This tour starts early in the morning, ends afternoon."
    ],
    "offer": null,
    "metaTitle": "Alexandria",
    "metaDescription": "Luxor has frequently been characterized as the \"world's greatest open air museum\", as the ruins of the temple complexes at Karnak and Luxor stand within the modern city. Immediately opposite, across the Nile River, lie the monuments, temples and tombs on",
    "metaKeywords": "dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, pyramids, sphinx, tour, luxor,"
  },
  {
    "slug": "dahab-red-sea",
    "category": "adventure",
    "cardTitle": "Dahab, Red sea",
    "title": "Dahab (Red Sea); 2 Nights, 3 Days",
    "duration": "2 Nights, 3 Days",
    "description": "Departure from Cairo at midnight by Local Bus or Private air-conditioned bus to Dahab city. It takes around 8-9 Hrs.",
    "intro": [
      "Departure from Cairo at midnight by Local Bus or Private air-conditioned bus to Dahab city. It takes around 8-9 Hrs."
    ],
    "detailsTitle": "",
    "image": "/images/tours--dahab.webp",
    "variants": [],
    "inclusions": [
      "Snorkeling equipment is included in the price.",
      "Transportations are included in the price."
    ],
    "exclusions": [
      "Entrance fees to Blue hole \"10 USD/person\".",
      "Meals not mentioned in the itinerary."
    ],
    "extras": [],
    "notes": [],
    "offer": null,
    "metaTitle": "Dahab (Red Sea) | The best deals in Egypt! Cheap Budget Tours Trips to Egypt! Traveling to Egypt!Book your Tour Now!",
    "metaDescription": "Dahab is considered to be one of the Sinai's most treasured diving destinations. The nearby Blue Hole and Canyon are internationally famous dive spots. Snorkeling is also a popular activity with many reefs immediately adjacent to waterfront hotels. With i",
    "metaKeywords": "dahab, hostel, hotel, cheap, cairo, egypt, good, great, deal, bed, breakfast, lodge, accommodation, safe, downtown, central, location, friendly, staff, oasis, terrace, garden, outdoor, fun, atmosphere, travel, tahrir, guide, giza, pyramids, sphinx, tour"
  },
  {
    "slug": "siwa-oasis",
    "category": "adventure",
    "cardTitle": "Siwa Oasis",
    "title": "Siwa Oasis; 2 Nights, 3 Days",
    "duration": "2 Nights, 3 Days",
    "description": "You will be picked up from Dahab Hostel's reception and travel by night bus from Cairo to Siwa Oasis for a three-day adventure of nature, history and desert safari. On the last day, a night bus takes you back to Cairo.",
    "intro": [
      "You will be picked up from Dahab Hostel's reception and travel by night bus from Cairo to Siwa Oasis for a three-day adventure of nature, history and desert safari. On the last day, a night bus takes you back to Cairo."
    ],
    "detailsTitle": "",
    "image": "/images/7f5e910fdb3056ca3aba57fbdcf2a476.webp",
    "variants": [],
    "inclusions": [
      "Round-trip night bus between Cairo and Siwa",
      "Accommodation in a hostel (2 nights)",
      "3 breakfasts and 2 traditional Siwan dinners (Day 1 and Day 2)",
      "Transportation to sightseeing as mentioned in the itinerary",
      "4x4 jeep desert safari with sandboarding"
    ],
    "exclusions": [
      "Entrance fees to touristic sites"
    ],
    "extras": [],
    "notes": [
      "This is a shared tour package. The order of activities may vary depending on group availability and the number of participants.",
      "The desert safari may take place on any of the three days. All activities are included, but the schedule is flexible."
    ],
    "offer": null,
    "metaTitle": "Siwa Oasis Tour from Cairo 2 Nights, 3 Days | Dahab Hostel",
    "metaDescription": "Join our 2 nights, 3 days Siwa Oasis trip from Cairo by bus: salt lakes, Cleopatra Spring, Shali Fortress, Oracle Temple, desert safari and hot springs.",
    "metaKeywords": ""
  },
  {
    "slug": "3-nights-4-days-aswan-luxor-hostels-budget-trip",
    "category": "sub",
    "cardTitle": "Aswan, Abu Simbel, Felucca & Luxor Hostels Budget Trip; 3 Nights, 4 Days",
    "title": "Aswan, Abu Simbel, Felucca & Luxor Hostels Budget Trip; 3 Nights, 4 Days",
    "duration": "3 Nights, 4 Days",
    "description": "Departure from Cairo at night by bus at 8 PM; our representative will be waiting for you, you will be transferred to the hostel, our representative will explain the program in details and the places to be visited which is as follows:",
    "intro": [
      "Departure from Cairo at night by bus at 8 PM; our representative will be waiting for you, you will be transferred to the hostel, our representative will explain the program in details and the places to be visited which is as follows:"
    ],
    "detailsTitle": "",
    "image": "/images/tours--aswan.webp",
    "variants": [],
    "inclusions": [
      "1 night accommodation in an Aswan hostel and 1 night in a Luxor hostel",
      "1 night on board a traditional felucca, with lunch and dinner on Day 2 and breakfast on Day 3",
      "Transportation for all scheduled tours and to and from the sightseeing locations mentioned in the itinerary",
      "Transfer from the felucca arrival point (Aqaba Port) to Luxor",
      "Professional tour guides for all sightseeing tours, except Abu Simbel"
    ],
    "exclusions": [
      "Entrance fees to all temples and archaeological sites mentioned in the itinerary",
      "Tour guide at Abu Simbel Temple",
      "Meals and drinks not specifically mentioned in the inclusions",
      "Personal expenses and any additional services not mentioned in the package inclusions"
    ],
    "extras": [],
    "notes": [
      "Abu Simbel departure is at 4:00 AM, with the return to Aswan expected around 12:00 PM.",
      "Entrance fees are not included and must be paid separately by card at each site.",
      "The itinerary is subject to minor changes depending on local conditions and transportation schedules."
    ],
    "offer": null,
    "metaTitle": "Aswan, Luxor Hostels & Felucca Trip, 3 Nights | Dahab Hostel",
    "metaDescription": "Budget 3 nights, 4 days trip from Cairo: Aswan, Abu Simbel, a night on a felucca and Luxor, staying in hostels. Night bus and transfers included.",
    "metaKeywords": ""
  },
  {
    "slug": "3-nights-4-days-aswan-luxor-with-nile-cruise",
    "category": "sub",
    "cardTitle": "Aswan, Luxor with Nile Cruise; 3 Nights, 4 Days",
    "title": "Aswan, Luxor with Nile Cruise; 3 Nights, 4 Days",
    "duration": "3 Nights, 4 Days",
    "description": "",
    "intro": [],
    "detailsTitle": "",
    "image": "/images/tours--aswan.webp",
    "variants": [
      {
        "id": "luxor",
        "label": "Starting in Luxor",
        "detailsIntro": "",
        "details": [],
        "detailsOutro": "",
        "gallery": []
      },
      {
        "id": "aswan",
        "label": "Starting in Aswan",
        "detailsIntro": "",
        "details": [],
        "detailsOutro": "",
        "gallery": []
      }
    ],
    "inclusions": [],
    "exclusions": [
      "Entrance fees to the mentioned sites",
      "Beverages on the Nile Cruise boat",
      "Any extras not mentioned in the itinerary (e.g.: food, drinks)"
    ],
    "extras": [
      "Upgrade to Sleeper Train (roundtrip tickets): 100 USD/person - in a Double cabin. The upgrade includes dinner and breakfast on the train, excludes any beverages."
    ],
    "notes": [
      "This tour is available to start every day.",
      "The sightseeing activities are organized in small groups",
      "Excursions, Cruise Sailing; arrivals/departures times at each stop is subject to minor changes, Any updates will always be shown at the Lobby of the cruise. You can always reach out to us on +201090400310 for any inquiries during your trip."
    ],
    "offer": {
      "title": "Special Offer 2026",
      "parts": [
        "Book this tour Now and get FREE ",
        {
          "text": "Giza Pyramids; Daytrip",
          "slug": "giza-pyramids"
        },
        " and FREE hot air balloon ride in Luxor."
      ]
    },
    "metaTitle": "",
    "metaDescription": "",
    "metaKeywords": ""
  },
  {
    "slug": "2-nights-3-days-aswan-luxor--abu-simbel",
    "category": "sub",
    "cardTitle": "Aswan, Luxor & Abu Simbel 2 Nights, 3 Days",
    "title": "Aswan, Luxor & Abu Simbel 2 Nights, 3 Days",
    "duration": "",
    "description": "Departure from Cairo at night by 1st class train at 10 PM (12 hrs. trip to Aswan); our representative will be waiting for you, holding a sign with your name, you will be transferred to the Hotel, our representative will explain the program in details and the places to be visited which is as follows:",
    "intro": [
      "Departure from Cairo at night by 1st class train at 10 PM (12 hrs. trip to Aswan); our representative will be waiting for you, holding a sign with your name, you will be transferred to the Hotel, our representative will explain the program in details and the places to be visited which is as follows:"
    ],
    "detailsTitle": "",
    "image": "/images/tours--aswan.webp",
    "variants": [],
    "inclusions": [
      "Pick ups and transfers as mentioned",
      "Trips to the mentioned sites (excluding entrance fees)",
      "1st class train tickets (sitting train): Cairo – Aswan & Luxor – Cairo",
      "English speaking Egyptologist guide for the sights in Aswan & Luxor",
      "1 night accommodation in a 3*hotel in Aswan, including breakfast",
      "1 night accommodation in Luxor in 3* hotel, including breakfast",
      "All taxes and service charge"
    ],
    "exclusions": [
      "Entrance fees to the mentioned sites",
      "Egyptologist in Abu Simbel",
      "Any extras not mentioned in the itinerary (e.g.: food, drinks)"
    ],
    "extras": [
      "Upgrade to Sleeper Train (roundtrip tickets): 100 USD/person - in a Double cabin. The upgrade includes dinner and breakfast on the train, excludes any beverages.",
      "Upgrade to 4* or 5* hotel available on request."
    ],
    "notes": [
      "This tour is available to start every day.",
      "The sightseeing activities are organized in small groups"
    ],
    "offer": null,
    "metaTitle": "",
    "metaDescription": "",
    "metaKeywords": ""
  },
  {
    "slug": "1-night-2-days-bahareya-oasis-white-desert",
    "category": "sub",
    "cardTitle": "Bahareya Oasis (White Desert); 1 Night, 2 Days",
    "title": "Bahareya Oasis (White Desert); 1 Night, 2 Days",
    "duration": "1 Night, 2 Days",
    "description": "Departure from Cairo early in the morning by bus or microbus to Bahareya Oasis (around 4 hrs). Upon arrival the 4x4 Jeep tour starts early afternoon and you head into the vast desert for an unforgettable overnight camping adventure in the White Desert.",
    "intro": [
      "Departure from Cairo early in the morning by bus or microbus to Bahareya Oasis (around 4 hrs). Upon arrival the 4x4 Jeep tour starts early afternoon and you head into the vast desert for an unforgettable overnight camping adventure in the White Desert."
    ],
    "detailsTitle": "",
    "image": "/images/tours--bahareya.webp",
    "variants": [],
    "inclusions": [
      "Pickups and transfers as mentioned",
      "4x4 Jeep Safari tour in the White & Black Deserts",
      "1 night camping in the White Desert",
      "Bedouin BBQ dinner and breakfast",
      "English speaking driver",
      "All taxes and service charge"
    ],
    "exclusions": [
      "Entrance fees to touristic sites",
      "Any extras not mentioned in the itinerary (e.g.: drinks)"
    ],
    "extras": [
      "Upgrade to private transportation available on request.",
      "Tourist guides are optional for an extra charge (English, French, Spanish and German languages available)."
    ],
    "notes": [
      "This tour starts early in the morning from Cairo.",
      "The sightseeing activities are organized in small groups."
    ],
    "offer": null,
    "metaTitle": "",
    "metaDescription": "",
    "metaKeywords": ""
  },
  {
    "slug": "2-nights-3-days-bahareya-oasis-white-desert",
    "category": "sub",
    "cardTitle": "Bahareya Oasis (White Desert); 2 Nights, 3 Days",
    "title": "Bahareya Oasis (White Desert); 2 Nights, 3 Days",
    "duration": "2 Nights, 3 Days",
    "description": "Departure from Cairo early in the morning by bus or microbus to Bahareya Oasis (around 4 hrs). This extended version gives you a full day to explore the oasis and its hot springs before heading into the White Desert for an overnight camping adventure.",
    "intro": [
      "Departure from Cairo early in the morning by bus or microbus to Bahareya Oasis (around 4 hrs). This extended version gives you a full day to explore the oasis and its hot springs before heading into the White Desert for an overnight camping adventure."
    ],
    "detailsTitle": "",
    "image": "/images/tours--bahareya.webp",
    "variants": [],
    "inclusions": [
      "Pickups and transfers as mentioned",
      "4x4 Jeep Safari tour in the White & Black Deserts",
      "1 night accommodation in a camp-style hotel in Bahareya, including dinner and breakfast",
      "1 night camping in the White Desert",
      "Bedouin BBQ dinner and breakfast",
      "English speaking driver",
      "All taxes and service charge"
    ],
    "exclusions": [
      "Bus / microbus tickets to and from Bahareya Oasis",
      "Entrance fees to touristic sites",
      "Any extras not mentioned in the itinerary (e.g.: drinks)"
    ],
    "extras": [
      "Upgrade to private transportation available on request.",
      "Tourist guides are optional for an extra charge (English, French, Spanish and German languages available)."
    ],
    "notes": [
      "This tour starts early in the morning from Cairo.",
      "The sightseeing activities are organized in small groups."
    ],
    "offer": null,
    "metaTitle": "",
    "metaDescription": "",
    "metaKeywords": ""
  }
];
