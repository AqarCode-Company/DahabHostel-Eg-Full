/**
 * The API names request kinds after its own members (`tourRequests`,
 * `airportPickups`, `tour_request`). Screens show what the hostel calls them.
 */
const LABELS: Record<string, string> = {
  bookings: 'Bookings',
  booking: 'Booking',
  tourRequests: 'Tour requests',
  tour_request: 'Tour request',
  'tour-requests': 'Tour requests',
  airportPickups: 'Airport pickups',
  pickup: 'Airport pickup',
  pickups: 'Airport pickups',
  contactMessages: 'Messages',
  contact: 'Message',
  contacts: 'Messages',
};

export function requestTypeLabel(name: string | null | undefined): string {
  if (!name) {
    return 'Request';
  }
  return LABELS[name] ?? LABELS[name.toLowerCase()] ?? name;
}
