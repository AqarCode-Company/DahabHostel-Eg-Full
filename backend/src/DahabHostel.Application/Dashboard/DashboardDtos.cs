using DahabHostel.Application.Requests;

namespace DahabHostel.Application.Dashboard;

public sealed record OverviewCounts(
    int BookingRequests,
    int TourRequests,
    int AirportPickups,
    int ContactMessages,
    int ActiveRooms,
    int TotalRooms,
    int ActiveTours,
    int TotalTours,
    int PendingReviews,
    int PublishedPosts,
    int TotalProfiles);

public sealed record OverviewResponse(
    OverviewCounts Counts,
    IReadOnlyList<RequestActivity> RecentActivity,
    IReadOnlyList<DailyCount> BookingsSeries,
    IReadOnlyList<NamedCount> RequestsByType);

public sealed record DailyCount(DateOnly Date, int Count);

public sealed record NamedCount(string Name, int Value);

public sealed record AnalyticsResponse(
    int Days,
    IReadOnlyList<DailyCount> BookingsSeries,
    IReadOnlyList<NamedCount> RequestsByType,
    int Rooms,
    int ActiveGuestCapacity,
    int Tours,
    int ActiveTours,
    double? AverageRating,
    int TotalReviews,
    int TotalRequests);
