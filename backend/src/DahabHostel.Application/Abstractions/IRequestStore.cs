using DahabHostel.Application.Common;
using DahabHostel.Application.Requests;
using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Abstractions;

public interface IRequestStore
{
    Task AddContactMessageAsync(ContactMessage message, CancellationToken ct);

    Task AddTourRequestAsync(TourRequest request, CancellationToken ct);

    Task AddBookingRequestAsync(BookingRequest request, CancellationToken ct);

    Task AddAirportPickupAsync(AirportPickup pickup, CancellationToken ct);

    Task<int> CountAsync(RequestKind kind, CancellationToken ct);

    Task<PagedResult<RequestRow>> PageAsync(RequestKind kind, string? search, int page, int pageSize, CancellationToken ct);

    Task<IReadOnlyList<RequestActivity>> RecentAsync(RequestKind kind, int take, CancellationToken ct);

    Task<bool> DeleteAsync(RequestKind kind, long id, CancellationToken ct);

    Task<bool> UpdateAsync(RequestKind kind, long id, RequestWriteDto input, CancellationToken ct);

    Task<IReadOnlyList<DateTimeOffset>> BookingTimestampsSinceAsync(DateTimeOffset from, CancellationToken ct);
}
