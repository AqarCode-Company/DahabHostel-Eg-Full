using DahabHostel.Api.Http;
using DahabHostel.Application.Catalog;
using DahabHostel.Application.Requests;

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

        api.MapGet("/tours", async (CatalogQueryService catalog, CancellationToken ct) =>
            Results.Ok(await catalog.ListActiveToursAsync(ct)));

        api.MapGet("/tours/{slug}", async (string slug, CatalogQueryService catalog, CancellationToken ct) =>
        {
            var tour = await catalog.FindActiveTourAsync(slug, ct);
            return tour is null ? Results.NotFound() : Results.Ok(tour);
        });

        api.MapGet("/rooms", async (CatalogQueryService catalog, CancellationToken ct) =>
            Results.Ok(await catalog.ListActiveRoomsAsync(ct)));

        api.MapGet("/gallery", async (CatalogQueryService catalog, CancellationToken ct) =>
            Results.Ok(await catalog.ListGalleryAsync(ct)));

        api.MapGet("/fees", async (CatalogQueryService catalog, CancellationToken ct) =>
        {
            var groups = await catalog.ListFeeGroupsAsync(ct);
            return Results.Ok(groups.Select(FeeGroupResponse.From).ToList());
        });

        api.MapGet("/reviews", async (CatalogQueryService catalog, CancellationToken ct) =>
            Results.Ok(await catalog.ListApprovedReviewsAsync(ct)));

        api.MapPost("/contact", async (ContactRequestDto request, RequestSubmissionService forms, CancellationToken ct) =>
            Honeypot(request.Website) ?? (await forms.SubmitContactAsync(request, ct)).ToCreated())
            .RequireRateLimiting(RateLimits.PublicForms)
            .AddEndpointFilter(new BodySizeLimitFilter(16 * 1024));

        api.MapPost("/tour-requests", async (TourRequestDto request, RequestSubmissionService forms, CancellationToken ct) =>
            Honeypot(request.Website) ?? (await forms.SubmitTourRequestAsync(request, ct)).ToCreated())
            .RequireRateLimiting(RateLimits.PublicForms)
            .AddEndpointFilter(new BodySizeLimitFilter(16 * 1024));

        api.MapPost("/bookings", async (BookingRequestDto request, RequestSubmissionService forms, CancellationToken ct) =>
            Honeypot(request.Website) ?? (await forms.SubmitBookingAsync(request, ct)).ToCreated())
            .RequireRateLimiting(RateLimits.PublicForms)
            .AddEndpointFilter(new BodySizeLimitFilter(16 * 1024));

        api.MapPost("/airport-pickups", async (AirportPickupDto request, RequestSubmissionService forms, CancellationToken ct) =>
            Honeypot(request.Website) ?? (await forms.SubmitAirportPickupAsync(request, ct)).ToCreated())
            .RequireRateLimiting(RateLimits.PublicForms)
            .AddEndpointFilter(new BodySizeLimitFilter(16 * 1024));

        return app;
    }

    /// <summary>
    /// Real visitors never see or fill the hidden field, so a filled one gets a
    /// quiet 202 and nothing is written.
    /// </summary>
    private static IResult? Honeypot(string? website) =>
        string.IsNullOrWhiteSpace(website) ? null : Results.Accepted();

    private static IResult ToCreated(this Application.Common.Result result) =>
        result.Succeeded ? Results.Created() : result.Error!.ToProblem();
}
