using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Catalog;

/// <summary>
/// The admin catalog screens: list everything, flip a row active or inactive.
/// </summary>
public sealed class AdminCatalogService(ICatalogStore store, IClock clock)
{
    public Task<IReadOnlyList<Room>> ListRoomsAsync(CancellationToken ct) => store.ListRoomsAsync(activeOnly: false, ct);

    public Task<IReadOnlyList<Tour>> ListToursAsync(CancellationToken ct) => store.ListToursAsync(activeOnly: false, ct);

    public Task<IReadOnlyList<GalleryImage>> ListGalleryAsync(CancellationToken ct) => store.ListGalleryAsync(ct);

    public Task<IReadOnlyList<FeeGroup>> ListFeeGroupsAsync(CancellationToken ct) => store.ListFeeGroupsAsync(ct);

    public Task<IReadOnlyList<BlogPost>> ListBlogPostsAsync(CancellationToken ct) => store.ListBlogPostsAsync(ct);

    public async Task<Result<Room>> SetRoomActiveAsync(long id, bool isActive, CancellationToken ct)
    {
        var room = await store.FindRoomAsync(id, ct);
        if (room is null)
        {
            return Result<Room>.Fail(AppError.NotFound("Room not found."));
        }

        room.IsActive = isActive;
        room.UpdatedAt = clock.UtcNow;
        await store.UpdateRoomAsync(room, ct);
        return Result<Room>.Ok(room);
    }

    public async Task<Result<Tour>> SetTourActiveAsync(long id, bool isActive, CancellationToken ct)
    {
        var tour = await store.FindTourByIdAsync(id, ct);
        if (tour is null)
        {
            return Result<Tour>.Fail(AppError.NotFound("Tour not found."));
        }

        tour.IsActive = isActive;
        tour.UpdatedAt = clock.UtcNow;
        await store.UpdateTourAsync(tour, ct);
        return Result<Tour>.Ok(tour);
    }
}
