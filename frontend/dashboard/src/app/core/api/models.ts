/**
 * Wire types for the ASP.NET API under /api/v1.
 *
 * The API serialises camelCase JSON and returns the entity shapes from
 * backend/src/DahabHostel.Domain/Entities, so these interfaces mirror those
 * files field for field. Keep them in step with the backend.
 */

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface OverviewCounts {
  bookingRequests: number;
  tourRequests: number;
  airportPickups: number;
  contactMessages: number;
  activeRooms: number;
  totalRooms: number;
  activeTours: number;
  totalTours: number;
  pendingReviews: number;
  publishedPosts: number;
  totalProfiles: number;
}

export interface DailyCount {
  date: string;
  count: number;
}

export interface NamedCount {
  name: string;
  value: number;
}

export interface RequestActivity {
  type: string;
  id: number;
  name: string;
  email: string;
  detail?: string | null;
  createdAt: string;
  status?: string | null;
}

export interface Overview {
  counts: OverviewCounts;
  recentActivity: RequestActivity[];
  bookingsSeries: DailyCount[];
  requestsByType: NamedCount[];
}

export interface Analytics {
  days: number;
  bookingsSeries: DailyCount[];
  requestsByType: NamedCount[];
  rooms: number;
  activeGuestCapacity: number;
  tours: number;
  activeTours: number;
  averageRating: number | null;
  totalReviews: number;
  totalRequests: number;
}

export type RequestKind = 'bookings' | 'tour-requests' | 'pickups' | 'contacts';

export interface RequestRow {
  id: number;
  name: string;
  email: string;
  room?: string | null;
  checkIn?: string | null;
  checkOut?: string | null;
  guests?: number | null;
  message?: string | null;
  period?: string | null;
  destinations?: string | null;
  phone?: string | null;
  airport?: string | null;
  arrivalDate?: string | null;
  arrivalTime?: string | null;
  flightNo?: string | null;
  persons?: number | null;
  subject?: string | null;
  createdAt: string;
}

export interface Room {
  id: number;
  name: string;
  slug: string;
  priceEgp: number;
  priceLabel: string;
  description?: string | null;
  category: string;
  capacity?: number | null;
  amenities: string[];
  imageUrl?: string | null;
  sortOrder?: number | null;
  isActive?: boolean | null;
  createdAt: string;
  updatedAt: string;
}

export interface Tour {
  id: number;
  slug: string;
  title: string;
  cardTitle?: string | null;
  category: string;
  duration?: string | null;
  description?: string | null;
  imageUrl?: string | null;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  notes: string[];
  sortOrder?: number | null;
  isActive?: boolean | null;
  createdAt: string;
  updatedAt: string;
}

export interface BlogPost {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string | null;
  imageUrl?: string | null;
  authorId?: string | null;
  isPublished?: boolean | null;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface GalleryImage {
  id: number;
  imageUrl: string;
  caption?: string | null;
  groupTag?: string | null;
  sortOrder?: number | null;
  createdAt: string;
}

export interface FeeItem {
  id: number;
  groupId: number;
  siteName: string;
  price: string;
  isAddon?: boolean | null;
  sortOrder?: number | null;
}

export interface FeeGroup {
  id: number;
  groupName: string;
  tagline?: string | null;
  note?: string | null;
  sortOrder?: number | null;
  items: FeeItem[];
}

export interface Review {
  id: number;
  authorName: string;
  authorEmail?: string | null;
  userId?: string | null;
  rating?: number | null;
  title?: string | null;
  body: string;
  isApproved?: boolean | null;
  createdAt: string;
}

export interface SiteSetting {
  key: string;
  value: string;
  updatedAt: string;
}

export interface Profile {
  id: string;
  email?: string | null;
  fullName?: string | null;
  avatarUrl?: string | null;
  role: string;
  phone?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TourVariant {
  id?: number;
  variantKey: string;
  label: string;
  detailsIntro?: string | null;
  details: string[];
  detailsOutro?: string | null;
  sortOrder?: number | null;
}

export interface TourItineraryDay {
  id?: number;
  dayLabel: string;
  description: string;
  sortOrder?: number | null;
}

export interface TourImage {
  id?: number;
  imageUrl: string;
  caption?: string | null;
  sortOrder?: number | null;
}

/** A tour with its children, as the admin editor loads it. */
export interface TourDetail extends Tour {
  variants: TourVariant[];
  itinerary: TourItineraryDay[];
  gallery: TourImage[];
}

export type RoomWrite = Omit<Room, 'id' | 'createdAt' | 'updatedAt'>;

export type TourWrite = Omit<Tour, 'id' | 'createdAt' | 'updatedAt'> & {
  variants: TourVariant[];
  itinerary: TourItineraryDay[];
  gallery: TourImage[];
};

export type BlogPostWrite = Omit<BlogPost, 'id' | 'createdAt' | 'updatedAt' | 'authorId'>;

export type GalleryWrite = Omit<GalleryImage, 'id' | 'createdAt'>;

export type FeeGroupWrite = Omit<FeeGroup, 'id' | 'items'>;

export type FeeItemWrite = Omit<FeeItem, 'id'>;

export interface ReviewWrite {
  authorName: string;
  body: string;
  authorEmail?: string | null;
  rating?: number | null;
  title?: string | null;
  isApproved?: boolean | null;
}

export interface ProfileWrite {
  fullName: string;
  phone?: string | null;
  avatarUrl?: string | null;
}

/** The admin edit form for one request row; the API keeps only the fields its table has. */
export interface RequestWrite {
  name: string;
  email: string;
  room?: string | null;
  checkIn?: string | null;
  checkOut?: string | null;
  guests?: number | null;
  message?: string | null;
  period?: string | null;
  destinations?: string | null;
  phone?: string | null;
  airport?: string | null;
  arrivalDate?: string | null;
  arrivalTime?: string | null;
  flightNo?: string | null;
  persons?: number | null;
  subject?: string | null;
}
