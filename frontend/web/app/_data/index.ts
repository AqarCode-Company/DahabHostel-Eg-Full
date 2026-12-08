export { site, images, mainNav, footerNav, socialLinks, provided, type NavItem } from "./site";
export { rooms, roomRatesNote, airportPickupPrices, type Room } from "./rooms";
export {
  type Tour,
  type TourVariant,
  type TourGalleryImage,
  type TourOffer,
  type OfferPart,
} from "./tours-live";
export { entranceFees, feeNotes, type FeeGroup } from "./fees";
export { about, home } from "./content";
export { location, cityInfo } from "./content2";
export { gallery, type Photo } from "./gallery";
export { blogPosts, type BlogPost, type BlogLink } from "./blog-live";

import { liveTours } from "./tours-live";
import type { Tour } from "./tours-live";

export const tours: Tour[] = liveTours;

export function getTour(slug: string) {
  return tours.find((tour) => tour.slug === slug);
}
