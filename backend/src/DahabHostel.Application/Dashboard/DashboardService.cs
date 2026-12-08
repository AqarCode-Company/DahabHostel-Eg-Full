using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Requests;

namespace DahabHostel.Application.Dashboard;

/// <summary>
/// The overview and analytics screens: counts, the recent activity feed and the
/// bookings-per-day series. All the shape lives here; the API only serialises it.
/// </summary>
public sealed class DashboardService(
    IRequestStore requests,
    ICatalogStore catalog,
    IReviewStore reviews,
    IProfileStore profiles,
    IClock clock)
{
    private static readonly int[] AllowedWindows = [7, 30, 90];

    public async Task<OverviewResponse> GetOverviewAsync(CancellationToken ct)
    {
        var counts = new OverviewCounts(
            BookingRequests: await requests.CountAsync(RequestKind.Bookings, ct),
            TourRequests: await requests.CountAsync(RequestKind.TourRequests, ct),
            AirportPickups: await requests.CountAsync(RequestKind.Pickups, ct),
            ContactMessages: await requests.CountAsync(RequestKind.Contacts, ct),
            ActiveRooms: (await catalog.ListRoomsAsync(activeOnly: false, ct)).Count(room => room.IsActive == true),
            TotalRooms: (await catalog.ListRoomsAsync(activeOnly: false, ct)).Count,
            ActiveTours: (await catalog.ListToursAsync(activeOnly: false, ct)).Count(tour => tour.IsActive == true),
            TotalTours: (await catalog.ListToursAsync(activeOnly: false, ct)).Count,
            PendingReviews: await reviews.CountPendingAsync(ct),
            PublishedPosts: (await catalog.ListBlogPostsAsync(ct)).Count(post => post.IsPublished == true),
            TotalProfiles: await profiles.CountAsync(ct));

        var activity = new List<RequestActivity>();
        foreach (var kind in new[] { RequestKind.Bookings, RequestKind.TourRequests, RequestKind.Pickups, RequestKind.Contacts })
        {
            activity.AddRange(await requests.RecentAsync(kind, 10, ct));
        }

        var series = await BuildSeriesAsync(30, ct);

        var byType = new List<NamedCount>
        {
            new("bookings", counts.BookingRequests),
            new("tourRequests", counts.TourRequests),
            new("airportPickups", counts.AirportPickups),
            new("contactMessages", counts.ContactMessages)
        };

        var recent = activity.OrderByDescending(item => item.CreatedAt).Take(10).ToList();

        return new OverviewResponse(counts, recent, series, byType);
    }

    public async Task<AnalyticsResponse> GetAnalyticsAsync(int? days, CancellationToken ct)
    {
        var window = days is not null && AllowedWindows.Contains(days.Value) ? days.Value : 30;

        var rooms = await catalog.ListRoomsAsync(activeOnly: false, ct);
        var tours = await catalog.ListToursAsync(activeOnly: false, ct);
        var ratings = await reviews.RatingsAsync(ct);

        var byType = new List<NamedCount>
        {
            new("bookings", await requests.CountAsync(RequestKind.Bookings, ct)),
            new("tourRequests", await requests.CountAsync(RequestKind.TourRequests, ct)),
            new("airportPickups", await requests.CountAsync(RequestKind.Pickups, ct)),
            new("contactMessages", await requests.CountAsync(RequestKind.Contacts, ct))
        };

        return new AnalyticsResponse(
            Days: window,
            BookingsSeries: await BuildSeriesAsync(window, ct),
            RequestsByType: byType,
            Rooms: rooms.Count,
            ActiveGuestCapacity: rooms.Where(room => room.IsActive == true).Sum(room => room.Capacity ?? 1),
            Tours: tours.Count,
            ActiveTours: tours.Count(tour => tour.IsActive == true),
            AverageRating: ratings.Count > 0 ? Math.Round(ratings.Average(), 1) : null,
            TotalReviews: await reviews.CountAsync(ct),
            TotalRequests: byType.Sum(item => item.Value));
    }

    private async Task<IReadOnlyList<DailyCount>> BuildSeriesAsync(int days, CancellationToken ct)
    {
        var today = clock.Today;
        var first = today.AddDays(-(days - 1));
        var from = new DateTimeOffset(first.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);

        var stamps = await requests.BookingTimestampsSinceAsync(from, ct);

        var grouped = stamps
            .GroupBy(stamp => DateOnly.FromDateTime(stamp.UtcDateTime))
            .ToDictionary(group => group.Key, group => group.Count());

        var series = new List<DailyCount>(days);
        for (var date = first; date <= today; date = date.AddDays(1))
        {
            series.Add(new DailyCount(date, grouped.TryGetValue(date, out var count) ? count : 0));
        }

        return series;
    }
}
