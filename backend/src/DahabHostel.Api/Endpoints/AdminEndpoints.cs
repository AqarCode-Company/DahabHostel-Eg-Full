using DahabHostel.Api.Auth;
using DahabHostel.Api.Http;
using DahabHostel.Application.Catalog;
using DahabHostel.Application.Dashboard;
using DahabHostel.Application.Profiles;
using DahabHostel.Application.Requests;
using DahabHostel.Application.Reviews;
using DahabHostel.Application.Settings;

namespace DahabHostel.Api.Endpoints;

/// <summary>
/// Everything the Angular dashboard needs. Each route replaces one admin screen
/// of the Next.js dashboard that is being retired, so the port is a route swap
/// rather than a redesign.
/// </summary>
public static class AdminEndpoints
{
    public static IEndpointRouteBuilder MapAdminEndpoints(this IEndpointRouteBuilder app)
    {
        var admin = app.MapGroup("/api/v1/admin").RequireAuthorization("Admin");

        admin.MapGet("/overview", async (DashboardService dashboard, CancellationToken ct) =>
            Results.Ok(await dashboard.GetOverviewAsync(ct)));

        admin.MapGet("/analytics", async (int? days, DashboardService dashboard, CancellationToken ct) =>
            Results.Ok(await dashboard.GetAnalyticsAsync(days, ct)));

        admin.MapGet("/requests/{kind}", async (string kind, RequestInboxService inbox, int? page, int? pageSize, string? search, CancellationToken ct) =>
            RequestKindParser.TryParse(kind, out var parsed)
                ? Results.Ok(await inbox.PageAsync(parsed, search, page, pageSize, ct))
                : Results.NotFound(new { error = $"Unknown request kind '{kind}'. Use bookings, tour-requests, pickups or contacts." }));

        admin.MapDelete("/requests/{kind}/{id:long}", async (string kind, long id, RequestInboxService inbox, CancellationToken ct) =>
        {
            if (!RequestKindParser.TryParse(kind, out var parsed))
            {
                return Results.NotFound(new { error = $"Unknown request kind '{kind}'." });
            }

            return await inbox.DeleteAsync(parsed, id, ct) ? Results.NoContent() : Results.NotFound();
        });

        admin.MapPut("/requests/{kind}/{id:long}", async (string kind, long id, RequestWriteDto body, RequestInboxService inbox, CancellationToken ct) =>
        {
            if (!RequestKindParser.TryParse(kind, out var parsed))
            {
                return Results.NotFound(new { error = $"Unknown request kind '{kind}'." });
            }

            return (await inbox.UpdateAsync(parsed, id, body, ct)).ToNoContent();
        });

        admin.MapGet("/reviews", async (ReviewService reviews, string? status, int? page, int? pageSize, string? search, CancellationToken ct) =>
            Results.Ok(await reviews.PageAsync(status, search, page, pageSize, ct)));

        admin.MapPost("/reviews/{id:long}/approve", async (long id, ReviewService reviews, CancellationToken ct) =>
            (await reviews.SetApprovedAsync(id, true, ct)).ToOk(review => Results.Ok(new { review.Id, review.IsApproved })));

        admin.MapPost("/reviews/{id:long}/unapprove", async (long id, ReviewService reviews, CancellationToken ct) =>
            (await reviews.SetApprovedAsync(id, false, ct)).ToOk(review => Results.Ok(new { review.Id, review.IsApproved })));

        admin.MapDelete("/reviews/{id:long}", async (long id, ReviewService reviews, CancellationToken ct) =>
            await reviews.DeleteAsync(id, ct) ? Results.NoContent() : Results.NotFound());

        admin.MapPost("/reviews", async (ReviewWriteDto body, ReviewService reviews, CancellationToken ct) =>
            (await reviews.CreateAsync(body, ct)).ToOk(review => Results.Created($"/api/v1/admin/reviews/{review.Id}", review)));

        admin.MapPut("/reviews/{id:long}", async (long id, ReviewWriteDto body, ReviewService reviews, CancellationToken ct) =>
            (await reviews.UpdateAsync(id, body, ct)).ToOk(review => Results.Ok(review)));

        admin.MapGet("/rooms", async (AdminCatalogService catalog, CancellationToken ct) =>
            Results.Ok(await catalog.ListRoomsAsync(ct)));

        admin.MapPatch("/rooms/{id:long}/active", async (long id, ActiveToggleDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.SetRoomActiveAsync(id, body.IsActive ?? false, ct))
                .ToOk(room => Results.Ok(new { room.Id, room.IsActive })));

        admin.MapPost("/rooms", async (RoomWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.CreateRoomAsync(body, ct)).ToOk(room => Results.Created($"/api/v1/admin/rooms/{room.Id}", room)));

        admin.MapPut("/rooms/{id:long}", async (long id, RoomWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.UpdateRoomAsync(id, body, ct)).ToOk(room => Results.Ok(room)));

        admin.MapDelete("/rooms/{id:long}", async (long id, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.DeleteRoomAsync(id, ct)).ToNoContent());

        admin.MapGet("/tours", async (AdminCatalogService catalog, CancellationToken ct) =>
            Results.Ok(await catalog.ListToursAsync(ct)));

        admin.MapPatch("/tours/{id:long}/active", async (long id, ActiveToggleDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.SetTourActiveAsync(id, body.IsActive ?? false, ct))
                .ToOk(tour => Results.Ok(new { tour.Id, tour.IsActive })));

        admin.MapGet("/tours/{id:long}", async (long id, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.GetTourAsync(id, ct)).ToOk(tour => Results.Ok(tour)));

        admin.MapPost("/tours", async (TourWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.CreateTourAsync(body, ct)).ToOk(tour => Results.Created($"/api/v1/admin/tours/{tour.Id}", tour)));

        admin.MapPut("/tours/{id:long}", async (long id, TourWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.UpdateTourAsync(id, body, ct)).ToOk(tour => Results.Ok(tour)));

        admin.MapDelete("/tours/{id:long}", async (long id, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.DeleteTourAsync(id, ct)).ToNoContent());

        admin.MapGet("/blog-posts", async (AdminCatalogService catalog, CancellationToken ct) =>
            Results.Ok(await catalog.ListBlogPostsAsync(ct)));

        admin.MapPost("/blog-posts", async (BlogPostWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.CreateBlogPostAsync(body, ct)).ToOk(post => Results.Created($"/api/v1/admin/blog-posts/{post.Id}", post)));

        admin.MapPut("/blog-posts/{id:long}", async (long id, BlogPostWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.UpdateBlogPostAsync(id, body, ct)).ToOk(post => Results.Ok(post)));

        admin.MapDelete("/blog-posts/{id:long}", async (long id, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.DeleteBlogPostAsync(id, ct)).ToNoContent());

        admin.MapGet("/gallery", async (AdminCatalogService catalog, CancellationToken ct) =>
            Results.Ok(await catalog.ListGalleryAsync(ct)));

        admin.MapPost("/gallery", async (GalleryWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.CreateGalleryImageAsync(body, ct)).ToOk(image => Results.Created($"/api/v1/admin/gallery/{image.Id}", image)));

        admin.MapPut("/gallery/{id:long}", async (long id, GalleryWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.UpdateGalleryImageAsync(id, body, ct)).ToOk(image => Results.Ok(image)));

        admin.MapDelete("/gallery/{id:long}", async (long id, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.DeleteGalleryImageAsync(id, ct)).ToNoContent());

        admin.MapGet("/fees", async (AdminCatalogService catalog, CancellationToken ct) =>
        {
            var groups = await catalog.ListFeeGroupsAsync(ct);
            return Results.Ok(groups.Select(FeeGroupResponse.From).ToList());
        });

        admin.MapPost("/fee-groups", async (FeeGroupWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.CreateFeeGroupAsync(body, ct)).ToOk(group => Results.Created($"/api/v1/admin/fee-groups/{group.Id}", group)));

        admin.MapPut("/fee-groups/{id:long}", async (long id, FeeGroupWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.UpdateFeeGroupAsync(id, body, ct)).ToOk(group => Results.Ok(group)));

        admin.MapDelete("/fee-groups/{id:long}", async (long id, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.DeleteFeeGroupAsync(id, ct)).ToNoContent());

        admin.MapPost("/fee-items", async (FeeItemWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.CreateFeeItemAsync(body, ct)).ToOk(item => Results.Created($"/api/v1/admin/fee-items/{item.Id}", item)));

        admin.MapPut("/fee-items/{id:long}", async (long id, FeeItemWriteDto body, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.UpdateFeeItemAsync(id, body, ct)).ToOk(item => Results.Ok(item)));

        admin.MapDelete("/fee-items/{id:long}", async (long id, AdminCatalogService catalog, CancellationToken ct) =>
            (await catalog.DeleteFeeItemAsync(id, ct)).ToNoContent());

        admin.MapGet("/settings", async (SettingsService settings, CancellationToken ct) =>
            Results.Ok(await settings.ListAsync(ct)));

        admin.MapPut("/settings/{key}", async (string key, HttpRequest request, SettingsService settings, CancellationToken ct) =>
        {
            using var reader = new StreamReader(request.Body);
            var raw = await reader.ReadToEndAsync(ct);

            return (await settings.PutAsync(key, raw, ct)).ToOk(setting => Results.Ok(setting));
        });

        admin.MapPut("/profiles/{id:guid}", async (Guid id, ProfileWriteDto body, ProfileService profiles, CancellationToken ct) =>
            (await profiles.UpdateDetailsAsync(id, body, ct)).ToOk(profile => Results.Ok(profile)));

        admin.MapGet("/profiles", async (ProfileService profiles, int? page, int? pageSize, string? search, CancellationToken ct) =>
            Results.Ok(await profiles.PageAsync(search, page, pageSize, ct)));

        admin.MapPut("/profiles/{id:guid}/role", async (Guid id, RoleChangeDto body, ProfileService profiles, HttpContext http, CancellationToken ct) =>
            (await profiles.ChangeRoleAsync(id, body.Role, CurrentUser.Id(http.User), ct))
                .ToOk(profile => Results.Ok(new { profile.Id, profile.Role })));

        return app;
    }
}

public sealed record RoleChangeDto(string? Role);

public sealed record ActiveToggleDto(bool? IsActive);
