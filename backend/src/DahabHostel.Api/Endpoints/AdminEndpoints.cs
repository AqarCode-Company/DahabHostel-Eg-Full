using System.Security.Claims;
using System.Text.Json;
using DahabHostel.Api.Auth;
using DahabHostel.Api.Contracts;
using DahabHostel.Domain.Entities;
using DahabHostel.Infrastructure;
using Microsoft.EntityFrameworkCore;

namespace DahabHostel.Api.Endpoints;

/// <summary>
/// Everything the Angular dashboard needs. Each route replaces one admin screen
/// of the Next.js dashboard that is being retired, so the port is a route swap
/// rather than a redesign.
/// </summary>
public static class AdminEndpoints
{
    private const int DefaultPageSize = 20;
    private const int MaxPageSize = 100;

    public static IEndpointRouteBuilder MapAdminEndpoints(this IEndpointRouteBuilder app)
    {
        var admin = app.MapGroup("/api/v1/admin").RequireAuthorization("Admin");

        admin.MapGet("/overview", GetOverviewAsync);
        admin.MapGet("/analytics", GetAnalyticsAsync);

        admin.MapGet("/requests/{kind}", GetRequestsAsync);
        admin.MapDelete("/requests/{kind}/{id:long}", DeleteRequestAsync);

        admin.MapGet("/reviews", GetReviewsAsync);
        admin.MapPost("/reviews/{id:long}/approve", (long id, DahabHostelDbContext db, CancellationToken ct) => SetReviewApprovalAsync(id, true, db, ct));
        admin.MapPost("/reviews/{id:long}/unapprove", (long id, DahabHostelDbContext db, CancellationToken ct) => SetReviewApprovalAsync(id, false, db, ct));
        admin.MapDelete("/reviews/{id:long}", async (long id, DahabHostelDbContext db, CancellationToken ct) =>
            await db.Reviews.Where(review => review.Id == id).ExecuteDeleteAsync(ct) > 0 ? Results.NoContent() : Results.NotFound());

        admin.MapGet("/rooms", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.Rooms.AsNoTracking().OrderBy(room => room.SortOrder).ToListAsync(ct)));
        admin.MapPatch("/rooms/{id:long}/active", async (long id, ActiveToggleDto body, DahabHostelDbContext db, CancellationToken ct) =>
        {
            var room = await db.Rooms.FirstOrDefaultAsync(r => r.Id == id, ct);
            if (room is null)
            {
                return Results.NotFound();
            }

            room.IsActive = body.IsActive ?? false;
            room.UpdatedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync(ct);
            return Results.Ok(new { room.Id, room.IsActive });
        });

        admin.MapGet("/tours", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.Tours.AsNoTracking().OrderBy(tour => tour.SortOrder).ToListAsync(ct)));
        admin.MapPatch("/tours/{id:long}/active", async (long id, ActiveToggleDto body, DahabHostelDbContext db, CancellationToken ct) =>
        {
            var tour = await db.Tours.FirstOrDefaultAsync(t => t.Id == id, ct);
            if (tour is null)
            {
                return Results.NotFound();
            }

            tour.IsActive = body.IsActive ?? false;
            tour.UpdatedAt = DateTimeOffset.UtcNow;
            await db.SaveChangesAsync(ct);
            return Results.Ok(new { tour.Id, tour.IsActive });
        });

        admin.MapGet("/blog-posts", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.BlogPosts.AsNoTracking().OrderByDescending(post => post.CreatedAt).ToListAsync(ct)));

        admin.MapGet("/gallery", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.GalleryImages.AsNoTracking().OrderBy(image => image.SortOrder).ToListAsync(ct)));

        admin.MapGet("/fees", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.FeeGroups
                .AsNoTracking()
                .Include(group => group.Items.OrderBy(item => item.SortOrder))
                .OrderBy(group => group.SortOrder)
                .ToListAsync(ct)));

        admin.MapGet("/settings", async (DahabHostelDbContext db, CancellationToken ct) =>
            Results.Ok(await db.SiteSettings.AsNoTracking().OrderBy(setting => setting.Key).ToListAsync(ct)));
        admin.MapPut("/settings/{key}", PutSettingAsync);

        admin.MapGet("/profiles", GetProfilesAsync);
        admin.MapPut("/profiles/{id:guid}/role", PutRoleAsync);

        return app;
    }

    private static async Task<IResult> GetOverviewAsync(DahabHostelDbContext db, CancellationToken ct)
    {
        var counts = new OverviewCounts(
            BookingRequests: await db.BookingRequests.CountAsync(ct),
            TourRequests: await db.TourRequests.CountAsync(ct),
            AirportPickups: await db.AirportPickups.CountAsync(ct),
            ContactMessages: await db.ContactMessages.CountAsync(ct),
            ActiveRooms: await db.Rooms.CountAsync(room => room.IsActive == true, ct),
            TotalRooms: await db.Rooms.CountAsync(ct),
            ActiveTours: await db.Tours.CountAsync(tour => tour.IsActive == true, ct),
            TotalTours: await db.Tours.CountAsync(ct),
            PendingReviews: await db.Reviews.CountAsync(review => review.IsApproved != true, ct),
            PublishedPosts: await db.BlogPosts.CountAsync(post => post.IsPublished == true, ct),
            TotalProfiles: await db.Profiles.CountAsync(ct));

        var activity = new List<ActivityItem>();

        activity.AddRange(await db.BookingRequests.AsNoTracking()
            .OrderByDescending(row => row.CreatedAt).Take(10)
            .Select(row => new ActivityItem("booking", row.Id, row.Name, row.Email, row.Room, row.CreatedAt, null))
            .ToListAsync(ct));

        activity.AddRange(await db.TourRequests.AsNoTracking()
            .OrderByDescending(row => row.CreatedAt).Take(10)
            .Select(row => new ActivityItem("tour_request", row.Id, row.Name, row.Email, row.Destinations, row.CreatedAt, null))
            .ToListAsync(ct));

        activity.AddRange(await db.AirportPickups.AsNoTracking()
            .OrderByDescending(row => row.CreatedAt).Take(10)
            .Select(row => new ActivityItem("pickup", row.Id, row.Name, row.Email, row.Airport, row.CreatedAt, null))
            .ToListAsync(ct));

        activity.AddRange(await db.ContactMessages.AsNoTracking()
            .OrderByDescending(row => row.CreatedAt).Take(10)
            .Select(row => new ActivityItem("contact", row.Id, row.Name, row.Email, row.Subject, row.CreatedAt, null))
            .ToListAsync(ct));

        activity.AddRange(await db.Reviews.AsNoTracking()
            .OrderByDescending(row => row.CreatedAt).Take(10)
            .Select(row => new ActivityItem("review", row.Id, row.AuthorName, row.AuthorEmail ?? string.Empty, row.Title, row.CreatedAt, row.IsApproved == true ? "approved" : "pending"))
            .ToListAsync(ct));

        var recent = activity.OrderByDescending(item => item.CreatedAt).Take(10).ToList();
        var series = await BuildSeriesAsync(db, 30, ct);

        var byType = new List<NamedCount>
        {
            new("bookings", counts.BookingRequests),
            new("tourRequests", counts.TourRequests),
            new("airportPickups", counts.AirportPickups),
            new("contactMessages", counts.ContactMessages)
        };

        return Results.Ok(new OverviewResponse(counts, recent, series, byType));
    }

    private static async Task<IResult> GetAnalyticsAsync(DahabHostelDbContext db, int? days, CancellationToken ct)
    {
        var window = days is 7 or 90 ? days.Value : 30;

        var series = await BuildSeriesAsync(db, window, ct);

        var rooms = await db.Rooms.AsNoTracking().ToListAsync(ct);
        var tours = await db.Tours.AsNoTracking().ToListAsync(ct);
        var rated = await db.Reviews.AsNoTracking()
            .Where(review => review.Rating != null)
            .Select(review => review.Rating!.Value)
            .ToListAsync(ct);

        var byType = new List<NamedCount>
        {
            new("bookings", await db.BookingRequests.CountAsync(ct)),
            new("tourRequests", await db.TourRequests.CountAsync(ct)),
            new("airportPickups", await db.AirportPickups.CountAsync(ct)),
            new("contactMessages", await db.ContactMessages.CountAsync(ct))
        };

        return Results.Ok(new AnalyticsResponse(
            Days: window,
            BookingsSeries: series,
            RequestsByType: byType,
            Rooms: rooms.Count,
            ActiveGuestCapacity: rooms.Where(room => room.IsActive == true).Sum(room => room.Capacity ?? 1),
            Tours: tours.Count,
            ActiveTours: tours.Count(tour => tour.IsActive == true),
            AverageRating: rated.Count > 0 ? Math.Round(rated.Average(), 1) : null,
            TotalReviews: await db.Reviews.CountAsync(ct),
            TotalRequests: byType.Sum(item => item.Value)));
    }

    private static async Task<IReadOnlyList<DailyCount>> BuildSeriesAsync(DahabHostelDbContext db, int days, CancellationToken ct)
    {
        var today = DateOnly.FromDateTime(DateTime.UtcNow);
        var first = today.AddDays(-(days - 1));
        var from = new DateTimeOffset(first.ToDateTime(TimeOnly.MinValue), TimeSpan.Zero);

        var stamps = await db.BookingRequests.AsNoTracking()
            .Where(request => request.CreatedAt >= from)
            .Select(request => request.CreatedAt)
            .ToListAsync(ct);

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

    private static async Task<IResult> GetRequestsAsync(string kind, DahabHostelDbContext db, int? page, int? pageSize, string? search, CancellationToken ct)
    {
        var term = string.IsNullOrWhiteSpace(search) ? null : $"%{search.Trim()}%";

        switch (kind)
        {
            case "bookings":
            {
                var query = db.BookingRequests.AsNoTracking();
                if (term is not null)
                {
                    query = query.Where(row => EF.Functions.ILike(row.Name, term) || EF.Functions.ILike(row.Email, term));
                }

                return await PagedAsync(query.OrderByDescending(row => row.CreatedAt), page, pageSize, ct);
            }

            case "tour-requests":
            {
                var query = db.TourRequests.AsNoTracking();
                if (term is not null)
                {
                    query = query.Where(row => EF.Functions.ILike(row.Name, term) || EF.Functions.ILike(row.Email, term));
                }

                return await PagedAsync(query.OrderByDescending(row => row.CreatedAt), page, pageSize, ct);
            }

            case "pickups":
            {
                var query = db.AirportPickups.AsNoTracking();
                if (term is not null)
                {
                    query = query.Where(row => EF.Functions.ILike(row.Name, term) || EF.Functions.ILike(row.Email, term));
                }

                return await PagedAsync(query.OrderByDescending(row => row.CreatedAt), page, pageSize, ct);
            }

            case "contacts":
            {
                var query = db.ContactMessages.AsNoTracking();
                if (term is not null)
                {
                    query = query.Where(row =>
                        EF.Functions.ILike(row.Name, term) ||
                        EF.Functions.ILike(row.Email, term) ||
                        (row.Subject != null && EF.Functions.ILike(row.Subject, term)));
                }

                return await PagedAsync(query.OrderByDescending(row => row.CreatedAt), page, pageSize, ct);
            }

            default:
                return Results.NotFound(new { error = $"Unknown request kind '{kind}'. Use bookings, tour-requests, pickups or contacts." });
        }
    }

    private static async Task<IResult> DeleteRequestAsync(string kind, long id, DahabHostelDbContext db, CancellationToken ct)
    {
        var deleted = kind switch
        {
            "bookings" => await db.BookingRequests.Where(row => row.Id == id).ExecuteDeleteAsync(ct),
            "tour-requests" => await db.TourRequests.Where(row => row.Id == id).ExecuteDeleteAsync(ct),
            "pickups" => await db.AirportPickups.Where(row => row.Id == id).ExecuteDeleteAsync(ct),
            "contacts" => await db.ContactMessages.Where(row => row.Id == id).ExecuteDeleteAsync(ct),
            _ => -1
        };

        return deleted switch
        {
            -1 => Results.NotFound(new { error = $"Unknown request kind '{kind}'." }),
            0 => Results.NotFound(),
            _ => Results.NoContent()
        };
    }

    private static async Task<IResult> GetReviewsAsync(DahabHostelDbContext db, string? status, int? page, int? pageSize, string? search, CancellationToken ct)
    {
        var query = db.Reviews.AsNoTracking();

        if (status is "pending")
        {
            query = query.Where(review => review.IsApproved != true);
        }
        else if (status is "approved")
        {
            query = query.Where(review => review.IsApproved == true);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = $"%{search.Trim()}%";
            query = query.Where(review => EF.Functions.ILike(review.AuthorName, term) || EF.Functions.ILike(review.Body, term));
        }

        return await PagedAsync(query.OrderByDescending(review => review.CreatedAt), page, pageSize, ct);
    }

    private static async Task<IResult> SetReviewApprovalAsync(long id, bool approved, DahabHostelDbContext db, CancellationToken ct)
    {
        var review = await db.Reviews.FirstOrDefaultAsync(row => row.Id == id, ct);
        if (review is null)
        {
            return Results.NotFound();
        }

        review.IsApproved = approved;
        await db.SaveChangesAsync(ct);
        return Results.Ok(new { review.Id, review.IsApproved });
    }

    private static async Task<IResult> GetProfilesAsync(DahabHostelDbContext db, int? page, int? pageSize, string? search, CancellationToken ct)
    {
        var query = db.Profiles.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = $"%{search.Trim()}%";
            query = query.Where(profile =>
                (profile.Email != null && EF.Functions.ILike(profile.Email, term)) ||
                (profile.FullName != null && EF.Functions.ILike(profile.FullName, term)));
        }

        return await PagedAsync(query.OrderByDescending(profile => profile.CreatedAt), page, pageSize, ct);
    }

    private static async Task<IResult> PutRoleAsync(Guid id, RoleChangeDto body, ClaimsPrincipal user, DahabHostelDbContext db, CancellationToken ct)
    {
        var role = body.Role?.Trim().ToLowerInvariant();

        if (role is not ("guest" or "staff" or "admin"))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["role"] = ["Role must be guest, staff or admin."]
            });
        }

        var profile = await db.Profiles.FirstOrDefaultAsync(row => row.Id == id, ct);
        if (profile is null)
        {
            return Results.NotFound();
        }

        if (profile.Id == CurrentUser.Id(user) && role != "admin")
        {
            return Results.Problem("You cannot remove your own administrator access.", statusCode: 409);
        }

        if (role != "admin" && profile.Role == "admin")
        {
            var admins = await db.Profiles.CountAsync(row => row.Role == "admin", ct);
            if (admins <= 1)
            {
                return Results.Problem("The last administrator cannot be demoted.", statusCode: 409);
            }
        }

        profile.Role = role;
        profile.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);

        return Results.Ok(new { profile.Id, profile.Role });
    }

    private static async Task<IResult> PutSettingAsync(string key, HttpRequest request, DahabHostelDbContext db, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(key) || key.Length > 160)
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["key"] = ["Setting keys must be 1-160 characters."]
            });
        }

        using var reader = new StreamReader(request.Body);
        var raw = await reader.ReadToEndAsync(ct);

        if (string.IsNullOrWhiteSpace(raw))
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["value"] = ["A JSON value is required."]
            });
        }

        try
        {
            using var _ = JsonDocument.Parse(raw);
        }
        catch (JsonException)
        {
            return Results.ValidationProblem(new Dictionary<string, string[]>
            {
                ["value"] = ["Value must be valid JSON."]
            });
        }

        var setting = await db.SiteSettings.FirstOrDefaultAsync(row => row.Key == key, ct);
        if (setting is null)
        {
            setting = new SiteSetting { Key = key };
            db.SiteSettings.Add(setting);
        }

        setting.Value = raw;
        setting.UpdatedAt = DateTimeOffset.UtcNow;
        await db.SaveChangesAsync(ct);

        return Results.Ok(setting);
    }

    private static async Task<IResult> PagedAsync<T>(IQueryable<T> query, int? page, int? pageSize, CancellationToken ct)
    {
        var currentPage = page is > 0 ? page.Value : 1;
        var size = pageSize is > 0 and <= MaxPageSize ? pageSize.Value : DefaultPageSize;

        var total = await query.CountAsync(ct);
        var items = await query.Skip((currentPage - 1) * size).Take(size).ToListAsync(ct);

        return Results.Ok(new PagedResult<T>(items, total, currentPage, size, (int)Math.Ceiling(total / (double)size)));
    }
}
