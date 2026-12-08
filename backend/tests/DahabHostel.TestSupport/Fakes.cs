using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Application.Requests;
using DahabHostel.Domain.Entities;

namespace DahabHostel.TestSupport;

/// <summary>
/// In-memory doubles for the Application interfaces. They keep the tests fast
/// and make the use cases provable without a database or a container.
/// </summary>
public sealed class FixedClock(DateTimeOffset now) : IClock
{
    public DateTimeOffset UtcNow { get; set; } = now;

    public DateOnly Today => DateOnly.FromDateTime(UtcNow.UtcDateTime);
}

public sealed class FakeCatalogStore : ICatalogStore
{
    public List<Tour> Tours { get; } = [];

    public List<Room> Rooms { get; } = [];

    public List<GalleryImage> Gallery { get; } = [];

    public List<FeeGroup> FeeGroups { get; } = [];

    public List<BlogPost> BlogPosts { get; } = [];

    public Task<IReadOnlyList<Tour>> ListToursAsync(bool activeOnly, CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<Tour>>(Tours.Where(tour => !activeOnly || tour.IsActive == true).ToList());

    public Task<Tour?> FindTourAsync(string slug, CancellationToken ct) =>
        Task.FromResult(Tours.FirstOrDefault(tour => tour.Slug == slug && tour.IsActive == true));

    public Task<IReadOnlyList<Room>> ListRoomsAsync(bool activeOnly, CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<Room>>(Rooms.Where(room => !activeOnly || room.IsActive == true).ToList());

    public Task<Room?> FindRoomAsync(long id, CancellationToken ct) => Task.FromResult(Rooms.FirstOrDefault(room => room.Id == id));

    public Task UpdateRoomAsync(Room room, CancellationToken ct) => Task.CompletedTask;

    public Task<Tour?> FindTourByIdAsync(long id, CancellationToken ct) => Task.FromResult(Tours.FirstOrDefault(tour => tour.Id == id));

    public Task UpdateTourAsync(Tour tour, CancellationToken ct) => Task.CompletedTask;

    public Task<IReadOnlyList<GalleryImage>> ListGalleryAsync(CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<GalleryImage>>(Gallery);

    public Task<IReadOnlyList<FeeGroup>> ListFeeGroupsAsync(CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<FeeGroup>>(FeeGroups);

    public Task<IReadOnlyList<BlogPost>> ListBlogPostsAsync(CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<BlogPost>>(BlogPosts);
}

public sealed class FakeRequestStore : IRequestStore
{
    public List<ContactMessage> Contacts { get; } = [];

    public List<TourRequest> Tours { get; } = [];

    public List<BookingRequest> Bookings { get; } = [];

    public List<AirportPickup> Pickups { get; } = [];

    public Task AddContactMessageAsync(ContactMessage message, CancellationToken ct)
    {
        Contacts.Add(message);
        return Task.CompletedTask;
    }

    public Task AddTourRequestAsync(TourRequest request, CancellationToken ct)
    {
        Tours.Add(request);
        return Task.CompletedTask;
    }

    public Task AddBookingRequestAsync(BookingRequest request, CancellationToken ct)
    {
        Bookings.Add(request);
        return Task.CompletedTask;
    }

    public Task AddAirportPickupAsync(AirportPickup pickup, CancellationToken ct)
    {
        Pickups.Add(pickup);
        return Task.CompletedTask;
    }

    public Task<int> CountAsync(RequestKind kind, CancellationToken ct) => Task.FromResult(kind switch
    {
        RequestKind.Bookings => Bookings.Count,
        RequestKind.TourRequests => Tours.Count,
        RequestKind.Pickups => Pickups.Count,
        _ => Contacts.Count
    });

    public Task<PagedResult<RequestRow>> PageAsync(RequestKind kind, string? search, int page, int pageSize, CancellationToken ct)
    {
        var rows = kind switch
        {
            RequestKind.Bookings => Bookings.Select(row => new RequestRow(row.Id, row.Name, row.Email, row.Room, row.CheckIn, row.CheckOut, row.Guests, row.Message, CreatedAt: row.CreatedAt)).ToList(),
            RequestKind.TourRequests => Tours.Select(row => new RequestRow(row.Id, row.Name, row.Email, Guests: row.Guests, Message: row.Message, Period: row.Period, Destinations: row.Destinations, CreatedAt: row.CreatedAt)).ToList(),
            RequestKind.Pickups => Pickups.Select(row => new RequestRow(row.Id, row.Name, row.Email, Phone: row.Phone, Airport: row.Airport, CreatedAt: row.CreatedAt)).ToList(),
            _ => Contacts.Select(row => new RequestRow(row.Id, row.Name, row.Email, Message: row.Message, Subject: row.Subject, CreatedAt: row.CreatedAt)).ToList()
        };

        if (!string.IsNullOrWhiteSpace(search))
        {
            rows = rows.Where(row => row.Name.Contains(search, StringComparison.OrdinalIgnoreCase) ||
                                     row.Email.Contains(search, StringComparison.OrdinalIgnoreCase)).ToList();
        }

        var items = rows.Skip((page - 1) * pageSize).Take(pageSize).ToList();
        return Task.FromResult(new PagedResult<RequestRow>(items, rows.Count, page, pageSize, (int)Math.Ceiling(rows.Count / (double)pageSize)));
    }

    public Task<IReadOnlyList<RequestActivity>> RecentAsync(RequestKind kind, int take, CancellationToken ct)
    {
        var rows = kind switch
        {
            RequestKind.Bookings => Bookings.Select(row => new RequestActivity("booking", row.Id, row.Name, row.Email, row.Room, row.CreatedAt, null)),
            RequestKind.TourRequests => Tours.Select(row => new RequestActivity("tour_request", row.Id, row.Name, row.Email, row.Destinations, row.CreatedAt, null)),
            RequestKind.Pickups => Pickups.Select(row => new RequestActivity("pickup", row.Id, row.Name, row.Email, row.Airport, row.CreatedAt, null)),
            _ => Contacts.Select(row => new RequestActivity("contact", row.Id, row.Name, row.Email, row.Subject, row.CreatedAt, null))
        };

        return Task.FromResult<IReadOnlyList<RequestActivity>>(rows.OrderByDescending(row => row.CreatedAt).Take(take).ToList());
    }

    public Task<bool> DeleteAsync(RequestKind kind, long id, CancellationToken ct)
    {
        var removed = kind switch
        {
            RequestKind.Bookings => Bookings.RemoveAll(row => row.Id == id),
            RequestKind.TourRequests => Tours.RemoveAll(row => row.Id == id),
            RequestKind.Pickups => Pickups.RemoveAll(row => row.Id == id),
            _ => Contacts.RemoveAll(row => row.Id == id)
        };

        return Task.FromResult(removed > 0);
    }

    public Task<IReadOnlyList<DateTimeOffset>> BookingTimestampsSinceAsync(DateTimeOffset from, CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<DateTimeOffset>>(Bookings.Where(row => row.CreatedAt >= from).Select(row => row.CreatedAt).ToList());
}

public sealed class FakeProfileStore : IProfileStore
{
    public List<Profile> Profiles { get; } = [];

    public Task<PagedResult<Profile>> PageAsync(string? search, int page, int pageSize, CancellationToken ct)
    {
        var rows = string.IsNullOrWhiteSpace(search)
            ? Profiles
            : Profiles.Where(profile => (profile.Email ?? string.Empty).Contains(search, StringComparison.OrdinalIgnoreCase) ||
                                        (profile.FullName ?? string.Empty).Contains(search, StringComparison.OrdinalIgnoreCase)).ToList();

        var items = rows.Skip((page - 1) * pageSize).Take(pageSize).ToList();
        return Task.FromResult(new PagedResult<Profile>(items, rows.Count, page, pageSize, (int)Math.Ceiling(rows.Count / (double)pageSize)));
    }

    public Task<Profile?> FindAsync(Guid id, CancellationToken ct) => Task.FromResult(Profiles.FirstOrDefault(profile => profile.Id == id));

    public Task<int> CountAsync(CancellationToken ct) => Task.FromResult(Profiles.Count);

    public Task<int> CountAdminsAsync(CancellationToken ct) => Task.FromResult(Profiles.Count(profile => profile.Role == "admin"));

    public Task UpdateAsync(Profile profile, CancellationToken ct) => Task.CompletedTask;

    public Task<bool> IsAdminAsync(Guid id, CancellationToken ct) =>
        Task.FromResult(Profiles.Any(profile => profile.Id == id && profile.Role == "admin"));
}

public sealed class FakeReviewStore : IReviewStore
{
    public List<Review> Reviews { get; } = [];

    public Task<IReadOnlyList<Review>> ListApprovedAsync(CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<Review>>(Reviews.Where(review => review.IsApproved == true).ToList());

    public Task<PagedResult<Review>> PageAsync(string? status, string? search, int page, int pageSize, CancellationToken ct)
    {
        var rows = Reviews.AsEnumerable();

        if (status is "pending")
        {
            rows = rows.Where(review => review.IsApproved != true);
        }
        else if (status is "approved")
        {
            rows = rows.Where(review => review.IsApproved == true);
        }

        var list = rows.ToList();
        var items = list.Skip((page - 1) * pageSize).Take(pageSize).ToList();
        return Task.FromResult(new PagedResult<Review>(items, list.Count, page, pageSize, (int)Math.Ceiling(list.Count / (double)pageSize)));
    }

    public Task<Review?> FindAsync(long id, CancellationToken ct) => Task.FromResult(Reviews.FirstOrDefault(review => review.Id == id));

    public Task UpdateAsync(Review review, CancellationToken ct) => Task.CompletedTask;

    public Task<bool> DeleteAsync(long id, CancellationToken ct) => Task.FromResult(Reviews.RemoveAll(review => review.Id == id) > 0);

    public Task<int> CountPendingAsync(CancellationToken ct) => Task.FromResult(Reviews.Count(review => review.IsApproved != true));

    public Task<int> CountAsync(CancellationToken ct) => Task.FromResult(Reviews.Count);

    public Task<IReadOnlyList<int>> RatingsAsync(CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<int>>(Reviews.Where(review => review.Rating != null).Select(review => review.Rating!.Value).ToList());
}

public sealed class FakeSettingsStore : ISettingsStore
{
    public Dictionary<string, SiteSetting> Settings { get; } = [];

    public Task<IReadOnlyList<SiteSetting>> ListAsync(CancellationToken ct) =>
        Task.FromResult<IReadOnlyList<SiteSetting>>(Settings.Values.OrderBy(setting => setting.Key).ToList());

    public Task<SiteSetting> UpsertAsync(string key, string jsonValue, DateTimeOffset now, CancellationToken ct)
    {
        var setting = new SiteSetting { Key = key, Value = jsonValue, UpdatedAt = now };
        Settings[key] = setting;
        return Task.FromResult(setting);
    }
}
