using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Application.Requests;
using DahabHostel.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DahabHostel.Infrastructure.Persistence;

public sealed class EfRequestStore(DahabHostelDbContext db) : IRequestStore
{
    public async Task AddContactMessageAsync(ContactMessage message, CancellationToken ct)
    {
        db.ContactMessages.Add(message);
        await db.SaveChangesAsync(ct);
    }

    public async Task AddTourRequestAsync(TourRequest request, CancellationToken ct)
    {
        db.TourRequests.Add(request);
        await db.SaveChangesAsync(ct);
    }

    public async Task AddBookingRequestAsync(BookingRequest request, CancellationToken ct)
    {
        db.BookingRequests.Add(request);
        await db.SaveChangesAsync(ct);
    }

    public async Task AddAirportPickupAsync(AirportPickup pickup, CancellationToken ct)
    {
        db.AirportPickups.Add(pickup);
        await db.SaveChangesAsync(ct);
    }

    public Task<int> CountAsync(RequestKind kind, CancellationToken ct) => kind switch
    {
        RequestKind.Bookings => db.BookingRequests.CountAsync(ct),
        RequestKind.TourRequests => db.TourRequests.CountAsync(ct),
        RequestKind.Pickups => db.AirportPickups.CountAsync(ct),
        _ => db.ContactMessages.CountAsync(ct)
    };

    public async Task<PagedResult<RequestRow>> PageAsync(RequestKind kind, string? search, int page, int pageSize, CancellationToken ct)
    {
        var term = string.IsNullOrWhiteSpace(search) ? null : $"%{search.Trim()}%";

        return kind switch
        {
            RequestKind.Bookings => await PageRowsAsync(
                db.BookingRequests.AsNoTracking()
                    .Where(row => term == null || EF.Functions.ILike(row.Name, term) || EF.Functions.ILike(row.Email, term))
                    .OrderByDescending(row => row.CreatedAt)
                    .Select(row => new RequestRow(row.Id, row.Name, row.Email, row.Room, row.CheckIn, row.CheckOut, row.Guests, row.Message, null, null, null, null, null, null, null, null, null, row.CreatedAt)),
                page, pageSize, ct),
            RequestKind.TourRequests => await PageRowsAsync(
                db.TourRequests.AsNoTracking()
                    .Where(row => term == null || EF.Functions.ILike(row.Name, term) || EF.Functions.ILike(row.Email, term))
                    .OrderByDescending(row => row.CreatedAt)
                    .Select(row => new RequestRow(row.Id, row.Name, row.Email, null, null, null, row.Guests, row.Message, row.Period, row.Destinations, null, null, null, null, null, null, null, row.CreatedAt)),
                page, pageSize, ct),
            RequestKind.Pickups => await PageRowsAsync(
                db.AirportPickups.AsNoTracking()
                    .Where(row => term == null || EF.Functions.ILike(row.Name, term) || EF.Functions.ILike(row.Email, term))
                    .OrderByDescending(row => row.CreatedAt)
                    .Select(row => new RequestRow(row.Id, row.Name, row.Email, null, null, null, null, null, null, null, row.Phone, row.Airport, row.ArrivalDate, row.ArrivalTime, row.FlightNo, row.Persons, null, row.CreatedAt)),
                page, pageSize, ct),
            _ => await PageRowsAsync(
                db.ContactMessages.AsNoTracking()
                    .Where(row => term == null ||
                                  EF.Functions.ILike(row.Name, term) ||
                                  EF.Functions.ILike(row.Email, term) ||
                                  (row.Subject != null && EF.Functions.ILike(row.Subject, term)))
                    .OrderByDescending(row => row.CreatedAt)
                    .Select(row => new RequestRow(row.Id, row.Name, row.Email, null, null, null, null, row.Message, null, null, null, null, null, null, null, null, row.Subject, row.CreatedAt)),
                page, pageSize, ct)
        };
    }

    public async Task<IReadOnlyList<RequestActivity>> RecentAsync(RequestKind kind, int take, CancellationToken ct) => kind switch
    {
        RequestKind.Bookings => await db.BookingRequests.AsNoTracking()
            .OrderByDescending(row => row.CreatedAt).Take(take)
            .Select(row => new RequestActivity("booking", row.Id, row.Name, row.Email, row.Room, row.CreatedAt, null))
            .ToListAsync(ct),
        RequestKind.TourRequests => await db.TourRequests.AsNoTracking()
            .OrderByDescending(row => row.CreatedAt).Take(take)
            .Select(row => new RequestActivity("tour_request", row.Id, row.Name, row.Email, row.Destinations, row.CreatedAt, null))
            .ToListAsync(ct),
        RequestKind.Pickups => await db.AirportPickups.AsNoTracking()
            .OrderByDescending(row => row.CreatedAt).Take(take)
            .Select(row => new RequestActivity("pickup", row.Id, row.Name, row.Email, row.Airport, row.CreatedAt, null))
            .ToListAsync(ct),
        _ => await db.ContactMessages.AsNoTracking()
            .OrderByDescending(row => row.CreatedAt).Take(take)
            .Select(row => new RequestActivity("contact", row.Id, row.Name, row.Email, row.Subject, row.CreatedAt, null))
            .ToListAsync(ct)
    };

    public Task<bool> DeleteAsync(RequestKind kind, long id, CancellationToken ct) => kind switch
    {
        RequestKind.Bookings => DeleteAsync(db.BookingRequests.Where(row => row.Id == id), ct),
        RequestKind.TourRequests => DeleteAsync(db.TourRequests.Where(row => row.Id == id), ct),
        RequestKind.Pickups => DeleteAsync(db.AirportPickups.Where(row => row.Id == id), ct),
        _ => DeleteAsync(db.ContactMessages.Where(row => row.Id == id), ct)
    };

    public async Task<bool> UpdateAsync(RequestKind kind, long id, RequestWriteDto input, CancellationToken ct)
    {
        switch (kind)
        {
            case RequestKind.Bookings:
            {
                var row = await db.BookingRequests.FirstOrDefaultAsync(item => item.Id == id, ct);
                if (row is null) return false;
                row.Name = input.Name!.Trim();
                row.Email = input.Email!.Trim();
                row.Room = Text(input.Room);
                row.CheckIn = input.CheckIn;
                row.CheckOut = input.CheckOut;
                row.Guests = input.Guests;
                row.Message = Text(input.Message);
                break;
            }
            case RequestKind.TourRequests:
            {
                var row = await db.TourRequests.FirstOrDefaultAsync(item => item.Id == id, ct);
                if (row is null) return false;
                row.Name = input.Name!.Trim();
                row.Email = input.Email!.Trim();
                row.Guests = input.Guests;
                row.Period = Text(input.Period);
                row.Destinations = Text(input.Destinations);
                row.Message = Text(input.Message);
                break;
            }
            case RequestKind.Pickups:
            {
                var row = await db.AirportPickups.FirstOrDefaultAsync(item => item.Id == id, ct);
                if (row is null) return false;
                row.Name = input.Name!.Trim();
                row.Email = input.Email!.Trim();
                row.Phone = Text(input.Phone);
                row.Airport = Text(input.Airport);
                row.ArrivalDate = Text(input.ArrivalDate);
                row.ArrivalTime = Text(input.ArrivalTime);
                row.FlightNo = Text(input.FlightNo);
                row.Persons = input.Persons;
                break;
            }
            default:
            {
                var row = await db.ContactMessages.FirstOrDefaultAsync(item => item.Id == id, ct);
                if (row is null) return false;
                row.Name = input.Name!.Trim();
                row.Email = input.Email!.Trim();
                row.Subject = Text(input.Subject);
                row.Message = input.Message!.Trim();
                break;
            }
        }

        await db.SaveChangesAsync(ct);
        return true;
    }

    public async Task<IReadOnlyList<DateTimeOffset>> BookingTimestampsSinceAsync(DateTimeOffset from, CancellationToken ct) =>
        await db.BookingRequests.AsNoTracking()
            .Where(request => request.CreatedAt >= from)
            .Select(request => request.CreatedAt)
            .ToListAsync(ct);

    private async Task<bool> DeleteAsync<T>(IQueryable<T> query, CancellationToken ct) where T : class =>
        await query.ExecuteDeleteAsync(ct) > 0;

    private static string? Text(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static async Task<PagedResult<RequestRow>> PageRowsAsync(IQueryable<RequestRow> query, int page, int pageSize, CancellationToken ct)
    {
        var total = await query.CountAsync(ct);
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync(ct);
        return new PagedResult<RequestRow>(items, total, page, pageSize, (int)Math.Ceiling(total / (double)pageSize));
    }
}
