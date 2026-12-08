// Blog posts mirroring the live site (dahabhostel.com), field for field.
//
// Source: the post objects shipped in the live site's own bundle
// (https://dahabhostel.com/assets/index-pjL32xlt.js, read 2026-12-08). Bodies are
// reproduced verbatim: this is the hostel's own copy, not ours to rewrite.
// Images were fetched from the live site and stored as WebP under /public/images/blog.

export type BlogLink = { text: string; href: string };

export type BlogPost = {
  slug: string;
  title: string;
  /** Display date exactly as the live site prints it, e.g. "16/6/2013". */
  date: string;
  /** Sortable ISO date, e.g. "2013-06-16". */
  dateSort: string;
  comments: number;
  categories: string[];
  archive: string;
  youtubeId?: string;
  image?: string;
  gallery?: string[];
  links?: BlogLink[];
  body: string[];
};

export const blogPosts: BlogPost[] = [
  {
    "slug": "travelling-to-egypt-is-it-safe-hear-it-from-real-travelers-at-dahab-hostel-in-cairo",
    "title": "Travelling to Egypt: Is it Safe? Hear it from real travelers at Dahab Hostel in Cairo",
    "date": "16/6/2013",
    "dateSort": "2013-06-16",
    "comments": 4,
    "categories": [
      "Cairo",
      "Egypt",
      "News",
      "Tourism"
    ],
    "archive": "06-2013",
    "youtubeId": "cihq3FI4ssI",
    "body": [
      "We have interviewed our guests about their experience in travelling to Cairo, Egypt 2 years after the revolution.",
      "They share with us how they liked Dahab hostel and how different the situation is from what we always see on the news and media.",
      "Please, share this video with your friends so they can all get involved :)"
    ]
  },
  {
    "slug": "winner-certificate-of-excellence-2013-from-tripadvisor",
    "title": "Winner! Certificate of Excellence 2013 from TripAdvisor",
    "date": "22/5/2013",
    "dateSort": "2013-05-22",
    "comments": 3,
    "categories": [
      "News",
      "Tripadvisror"
    ],
    "archive": "05-2013",
    "image": "/images/blog/certificate-excellence-2013.webp",
    "body": [
      "Congratulate us! TripAdvisor has recognised Dahab Hostel with a 2013 Certificate of Excellence for the second year on a row after our 2012 certificate.",
      "This prestigious award, which places us in the top-performing 10% of all businesses worldwide on TripAdvisor, is given to businesses that consistently earn high ratings from TripAdvisor travellers."
    ]
  },
  {
    "slug": "russian-photographers-secretly-climb-the-pyramids-to-capture-gorgeous-images",
    "title": "Russian photographers secretly climb the Pyramids to capture gorgeous images",
    "date": "19/4/2013",
    "dateSort": "2013-04-19",
    "comments": 6,
    "categories": [
      "Archeology",
      "Egypt",
      "Giza Pyramids",
      "Photography",
      "Photos"
    ],
    "archive": "04-2013",
    "gallery": [
      "/images/blog/pyramid-1.webp",
      "/images/blog/pyramid-2.webp",
      "/images/blog/pyramid-3.webp",
      "/images/blog/pyramid-4.webp",
      "/images/blog/pyramid-5.webp",
      "/images/blog/pyramid-6.webp"
    ],
    "body": [
      "Russian photographers caused quite a controversy 4 weeks ago when they published a set of stunning images captured from the top of the Great Pyramid of Giza. The photos, published on Mokhorov's LiveJournal page, provide a rare view of one of the Seven Wonders of the Ancient World.",
      "Once the pyramids complex had closed to tourists, Makhorov and his two friends, Vitaliy Raskalov and Marat Dupri, staked out for nearly five hours, hiding themselves from Egypt's armed guards. Once the coast was clear, they climbed 481-feet to the top of the pyramids, where they captured amazing shots of the Giza Necropolis, while avoiding the sights of the guards below. According to Raskalov, they would have faced between one and three years in jail, had they been caught.",
      "\"I've always been drawn to Egypt,\" Makhorov wrote. \"For as long as I can remember my dream was to get to the top of the Great Pyramid of Giza.\"",
      "\"We didn't want to insult anyone,\" He continued. \"We were just following the dream.\"",
      "What is your reaction to this act?",
      "Are you WOWed by the images, or you think it is insulting to the culture?"
    ],
    "links": [
      {
        "text": "Mokhorov's LiveJournal page",
        "href": "http://raskalov-vit.livejournal.com/131308.html?thread=7219180"
      }
    ]
  },
  {
    "slug": "arifa-band-practicing-at-dahab-hostel",
    "title": "ARIFA Band practicing at Dahab Hostel",
    "date": "4/4/2013",
    "dateSort": "2013-04-04",
    "comments": 1,
    "categories": [
      "Cairo",
      "Music"
    ],
    "archive": "04-2013",
    "youtubeId": "YW18bgfINAM",
    "body": [
      "This multinational band stayed at Dahab hostel while they were performing at the Cairo Jazz Festival on the 17th to 19th March 2011",
      "Arifa's secret is the creative chemistry between its four members. Coming from Romania, Turkey, the Netherlands and Germany their music is just as diverse as their origins, moving from traditional Turkish and Balkan sounds to jazz and classical music.",
      "Enjoy their jam session at Dahab hostel's roof :)"
    ]
  }
];
