export type Photo = { src: string; caption: string; group: "room" | "terrace" };

const tours = (name: string) => `/images/tours--${name}.webp`;

export const gallery: Photo[] = [
  { src: "/images/photos/room-0-double-ensuite.webp", caption: "Deluxe Double; Ensuite", group: "room" },
  { src: "/images/photos/room-1-dorm-1.webp", caption: "Mixed Dorm Room", group: "room" },
  { src: "/images/photos/room-2-42ae3007-3fe1-42fa-8b7e-db439af2b3f5.webp", caption: "Mixed Dorm Room", group: "room" },
  { src: "/images/photos/room-3-img-4619.webp", caption: "Female Dorm Room", group: "room" },
  { src: "/images/photos/room-4-e5098763-60c9-484b-9dc8-cfd20b6a8357.webp", caption: "Deluxe Quadruple; Ensuite", group: "room" },
  { src: "/images/photos/room-5-dorm-12.webp", caption: "Mixed Dorm Room", group: "room" },
  { src: "/images/photos/room-6-89d176d4-a19d-4730-92dd-e70e7a7aa126.webp", caption: "Mixed Dorm Room", group: "room" },
  { src: "/images/photos/room-7-single-shared-bathroom.webp", caption: "Single; Shared bathroom", group: "room" },
  { src: "/images/photos/room-8-img-4047.webp", caption: "Deluxe Double; Ensuite", group: "room" },
  { src: "/images/photos/room-9-img-5925.webp", caption: "Shared Bathroom", group: "room" },
  { src: "/images/photos/room-10-793ecd09-47b0-42af-a598-3945363d6d59.webp", caption: "Our Rooms", group: "room" },
  { src: "/images/photos/room-11-ensuite-bathroom-female-dorm.webp", caption: "Ensuite bathroom", group: "room" },
  { src: "/images/photos/room-12-95ac64e9-e9b4-4e51-823f-a7b7f242aec6.webp", caption: "Deluxe Triple; Ensuite", group: "room" },
  { src: "/images/photos/room-13-img-5105.webp", caption: "Shared Bathroom", group: "room" },
  { src: "/images/photos/room-14-img-5916.webp", caption: "Shared Bathroom", group: "room" },
  { src: "/images/photos/room-15-img-4430.webp", caption: "Shared Bathroom", group: "room" },
  { src: "/images/photos/terrace-0-8382316.webp", caption: "Our outdoor terrace", group: "terrace" },
  { src: "/images/photos/terrace-1-8653876.webp", caption: "Our rooftop terrace", group: "terrace" },
  { src: "/images/photos/terrace-2-128626.webp", caption: "Our outdoor terrace", group: "terrace" },
  { src: "/images/photos/terrace-3-8993991.webp", caption: "Our outdoor terrace", group: "terrace" },
  { src: "/images/photos/terrace-4-6111831.webp", caption: "Our rooftop terrace", group: "terrace" },
  { src: "/images/photos/terrace-5-7655053.webp", caption: "Our outdoor terrace", group: "terrace" },
  { src: "/images/photos/terrace-6-2494378.webp", caption: "Our rooftop terrace", group: "terrace" },
  { src: "/images/photos/terrace-7-8931241.webp", caption: "Guest reading and enjoying the sun", group: "terrace" },
  { src: "/images/photos/terrace-8-8727655.webp", caption: "Corridor", group: "terrace" },
  { src: "/images/photos/terrace-9-8746907.webp", caption: "Our rooftop terrace", group: "terrace" },
  { src: "/images/photos/terrace-10-7181697.webp", caption: "Our outdoor terrace", group: "terrace" },
  { src: "/images/photos/terrace-11-2176192.webp", caption: "Flowers", group: "terrace" },
  { src: "/images/photos/terrace-12-1693017.webp", caption: "Your room directly by the terrace", group: "terrace" },
  { src: "/images/photos/terrace-13-4371104.webp", caption: "Plants", group: "terrace" },
  { src: "/images/photos/terrace-14-1799900.webp", caption: "Bamboo shaded areas", group: "terrace" },
  { src: "/images/photos/terrace-15-3739744.webp", caption: "Our outdoor terrace", group: "terrace" },
  { src: "/images/photos/terrace-16-843624.webp", caption: "Bamboo shaded areas", group: "terrace" },
  { src: "/images/photos/terrace-17-488992.webp", caption: "Cactus", group: "terrace" },
  { src: "/images/photos/terrace-18-1248503.webp", caption: "The Terrace", group: "terrace" },
  { src: "/images/photos/terrace-19-8450459.webp", caption: "Ali, Receptionist", group: "terrace" },
];

export const blogPosts = [
  { title: "Travelling to Egypt: Is it Safe?", image: "/images/blog--pyramid-1.webp", href: "/blog" },
  { title: "Discover the Giza Pyramids", image: "/images/blog--pyramid-2.webp", href: "/blog" },
  { title: "Budget Travel Tips for Cairo", image: "/images/blog--pyramid-3.webp", href: "/blog" },
];
