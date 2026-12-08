using DahabHostel.Api.Contracts;
using DahabHostel.Domain.Entities;
using DahabHostel.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace DahabHostel.Api.Endpoints;

/// <summary>
/// The public surface the Next.js site and the Angular dashboard read from.
/// Writes land in the same request tables the forms already use, so switching
/// a form from a direct Supabase insert to this API is a one-line change.
/// </summary>
public static class PublicEndpoints
{
    public static IEndpointRouteBuilder MapPublicEndpoints(this IEndpointRouteBuilder app)
    {
        var api = app.MapGroup("/api/v1");

        api.MapGet("/tours", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.Tours
                .AsNoTracking()
                .Where(tour => tour.IsActive == true)
                .OrderBy(tour => tour.SortOrder)
                .ToListAsync(ct)));

        api.MapGet("/tours/{slug}", async (string slug, DahabHostelDbContext db, CancellationToken ct) =>
        {
            var tour = await db.Tours
                .AsNoTracking()
                .Include(t => t.Itinerary.OrderBy(i => i.SortOrder))
                .Include(t => t.Gallery.OrderBy(g => g.SortOrder))
                .FirstOrDefaultAsync(t => t.Slug == slug && t.IsActive == true, ct);

            return tour is null ? Results.NotFound() : Results.Ok(tour);
        });

        api.MapGet("/rooms", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.Rooms
                .AsNoTracking()
                .Where(room => room.IsActive == true)
                .OrderBy(room => room.SortOrder)
                .ToListAsync(ct)));

        api.MapGet("/gallery", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.GalleryImages.AsNoTracking().OrderBy(image => image.SortOrder).ToListAsync(ct)));

        api.MapGet("/fees", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.FeeGroups
                .AsNoTracking()
                .Include(group => group.Items.OrderBy(item => item.SortOrder))
                .OrderBy(group => group.SortOrder)
                .ToListAsync(ct)));

        api.MapGet("/reviews", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.Reviews
                .AsNoTracking()
                .Where(review => review.IsApproved == true)
                .OrderByDescending(review => review.CreatedAt)
                .ToListAsync(ct)));

        api.MapPost("/contact", async (ContactRequestDto request, DahabHostelDbContext db, CancellationToken ct) =>
        {
            var problem = Validate(request.Name, request.Email, request.Message, request.Website);
            if (problem is not null)
            {
                return problem;
            }

            db.ContactMessages.Add(new ContactMessage
            {
                Name = request.Name!.Trim(),
                Email = request.Email!.Trim(),
                Subject = request.Subject?.Trim(),
                Message = request.Message!.Trim(),
                CreatedAt = DateTimeOffset.UtcNow
            });

            await db.SaveChangesAsync(ct);
            return Results.Created();
        });

        api.MapPost("/tour-requests", async (TourRequestDto request, DahabHostelDbContext db, CancellationToken ct) =>
        {
            var problem = Validate(request.Name, request.Email, null, request.Website);
            if (problem is not null)
            {
                return problem;
            }

            db.TourRequests.Add(new TourRequest
            {
                Name = request.Name!.Trim(),
                Email = request.Email!.Trim(),
                Guests = request.Guests,
                Period = request.Period?.Trim(),
                Destinations = request.Destinations?.Trim(),
                Message = request.Message?.Trim(),
                CreatedAt = DateTimeOffset.UtcNow
            });

            await db.SaveChangesAsync(ct);
            return Results.Created();
        });

        api.MapPost("/bookings", async (BookingRequestDto request, DahabHostelDbContext db, CancellationToken ct) =>
        {
            var problem = Validate(request.Name, request.Email, null, request.Website);
            if (problem is not null)
            {
                return problem;
            }

            if (request.CheckIn is not null && request.CheckOut is not null && request.CheckOut <= request.CheckIn)
            {
                return Results.ValidationProblem(new Dictionary<string, string[]>
                {
                    ["checkOut"] = ["Check-out must be after check-in."]
                });
            }

            db.BookingRequests.Add(new BookingRequest
            {
                Name = request.Name!.Trim(),
                Email = request.Email!.Trim(),
                Room = request.Room?.Trim(),
                CheckIn = request.CheckIn,
                CheckOut = request.CheckOut,
                Guests = request.Guests,
                Message = request.Message?.Trim(),
                CreatedAt = DateTimeOffset.UtcNow
            });

            await db.SaveChangesAsync(ct);
            return Results.Created();
        });

        api.MapPost("/airport-pickups", async (AirportPickupDto request, DahabHostelDbContext db, CancellationToken ct) =>
        {
            var problem = Validate(request.Name, request.Email, null, request.Website);
            if (problem is not null)
            {
                return problem;
            }

            db.AirportPickups.Add(new AirportPickup
            {
                Name = request.Name!.Trim(),
                Email = request.Email!.Trim(),
                Phone = request.Phone?.Trim(),
                Airport = request.Airport?.Trim(),
                ArrivalDate = request.ArrivalDate?.Trim(),
                ArrivalTime = request.ArrivalTime?.Trim(),
                FlightNo = request.FlightNo?.Trim(),
                Persons = request.Persons,
                CreatedAt = DateTimeOffset.UtcNow
            });

            await db.SaveChangesAsync(ct);
            return Results.Created();
        });

        return app;
    }

    private static IResult? Validate(string? name, string? email, string? body, string? honeypot)
    {
        var errors = new Dictionary<string, string[]>();

        // Honeypot: real visitors never see or fill this field.
        if (!string.IsNullOrWhiteSpace(honeypot))
        {
            return Results.Accepted();
        }

        if (string.IsNullOrWhiteSpace(name))
        {
            errors["name"] = ["Name is required."];
        }

        if (string.IsNullOrWhiteSpace(email) || !email.Contains('@', StringComparison.Ordinal))
        {
            errors["email"] = ["A valid email address is required."];
        }

        if (body is not null && body.Trim().Length > 5000)
        {
            errors["message"] = ["Message is too long."];
        }

        return errors.Count > 0 ? Results.ValidationProblem(errors) : null;
    }
}
