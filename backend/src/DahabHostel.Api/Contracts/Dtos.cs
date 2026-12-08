namespace DahabHostel.Api.Contracts;

public sealed record PagedResult<T>(IReadOnlyList<T> Items, int Total, int Page, int PageSize, int TotalPages);

public sealed record ContactRequestDto(string? Name, string? Email, string? Subject, string? Message, string? Website);

public sealed record TourRequestDto(string? Name, string? Email, int? Guests, string? Period, string? Destinations, string? Message, string? Website);

public sealed record BookingRequestDto(string? Name, string? Email, string? Room, DateOnly? CheckIn, DateOnly? CheckOut, int? Guests, string? Message, string? Website);

public sealed record AirportPickupDto(string? Name, string? Email, string? Phone, string? Airport, string? ArrivalDate, string? ArrivalTime, string? FlightNo, int? Persons, string? Website);

public sealed record RoleChangeDto(string? Role);

public sealed record ActivityItem(string Type, long Id, string Name, string Email, string? Detail, DateTimeOffset CreatedAt, string? Status);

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

public sealed record OverviewResponse(OverviewCounts Counts, IReadOnlyList<ActivityItem> RecentActivity, IReadOnlyList<DailyCount> BookingsSeries, IReadOnlyList<NamedCount> RequestsByType);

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

public sealed record ActiveToggleDto(bool? IsActive);
