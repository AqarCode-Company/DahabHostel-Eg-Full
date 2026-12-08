export type FeeGroup = {
  group: string;
  tagline?: string;
  rows: [string, string][];
  note?: string;
  addons?: [string, string][];
};

export const entranceFees: FeeGroup[] = [
  {
    group: "Cairo Attractions",
    tagline: "Discover Giza with Us",
    rows: [
      ["Giza Pyramids and Sphinx Area", "EGP 700"],
      ["Saqqara", "EGP 600"],
      ["Memphis Museum", "EGP 200"],
      ["Grand Egyptian Museum", "EGP 1830"],
      ["Dahshur (The Red & Bend Pyramid)", "EGP 200"],
      ["Inside Khufu Pyramid", "EGP 1500"],
      ["Pyramids Sound & Light Show", "EGP 1000"],
    ],
  },
  {
    group: "Islamic & Coptic Cairo",
    tagline: "Discover the heart of Cairo’s history",
    rows: [
      ["The Citadel of Saladin (El-Qala)", "EGP 550"],
      ["Mosque of El-Rifai", "EGP 220"],
      ["Sultan Hassan Madrassa and Mosque", "EGP 220"],
    ],
  },
  {
    group: "Luxor, Aswan & Abu Simbel",
    tagline: "Uncover the secrets of Luxor, Aswan & Abu Simbel",
    rows: [
      ["Karnak Temple", "EGP 600"],
      ["Luxor Temple", "EGP 500"],
      ["Valley of the Kings", "EGP 750"],
      ["The Temple of Queen Hatshepsut", "EGP 440"],
      ["The Temple Of Horus (Edfu)", "EGP 550"],
      ["Temple of Sobek in Kom Ombo", "EGP 450"],
      ["Abu Simbel", "EGP 750"],
      ["Philae Templet", "EGP 550"],
      ["Aswan High Dam", "EGP 200"],
    ],
    addons: [
      ["Sound and Light Show (Karnak temple)", "EGP 960"],
      ["Sound and Light Show (Abu Simbel)", "EGP 1000"],
      ["Sound and Light Show (Edfu)", "EGP 675"],
      ["Sound and Light Show (Philae Temple)", "EGP 1000"],
    ],
  },
  {
    group: "Alexandria Attractions",
    tagline: "Come Sail into Alexandria’s Timeless Charm",
    rows: [
      ["Citadel of Qaitbay", "EGP 200"],
      ["The Library of Alexandria", "EGP 150"],
      ["Pompey’s Pillar", "EGP 150"],
      ["Montaza beach and palace", "EGP 25"],
    ],
  },
  {
    group: "Dahab Attractions",
    tagline: "Experience the Chill Vibes of Dahab",
    rows: [
      ["Blue Hole", "EGP 500"],
    ],
  },
  {
    group: "Siwa Attractions",
    tagline: "Discover Siwa with Us",
    rows: [
      ["Temple of the Oracle of Amun (Alexander’s Temple)", "EGP 120"],
      ["Mountain of the Dead", "EGP 120"],
    ],
    note: "Shali Fortress is free to visit.",
  },
  {
    group: "Fayoum Attractions",
    rows: [
      ["Qasr Qarun (Dionysias)", "EGP 150"],
      ["Hawara Pyramid", "EGP 150"],
      ["Lahun Pyramid", "EGP 150"],
      ["Karanis", "EGP 150"],
    ],
  },
  {
    group: "White Desert",
    tagline: "Uncover the Magic of the White Desert",
    rows: [
      ["National park", "EGP 250"],
    ],
  },
];

export const feeNotes = [
  "Entrance fees listed above are excluded and must be paid by card only at the sites.",
  "However, if you book the tour with us, you can pay in cash.",
  "Grand Egyptian Museum tickets are sold online only, for a set time slot. We will book it for you when you join our tour.",
];
