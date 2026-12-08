using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Abstractions;

public interface ICatalogStore
{
    Task<IReadOnlyList<Tour>> ListToursAsync(bool activeOnly, CancellationToken ct);

    Task<Tour?> FindTourAsync(string slug, CancellationToken ct);

    Task<IReadOnlyList<Room>> ListRoomsAsync(bool activeOnly, CancellationToken ct);

    Task<Room?> FindRoomAsync(long id, CancellationToken ct);

    Task UpdateRoomAsync(Room room, CancellationToken ct);

    Task<Tour?> FindTourByIdAsync(long id, CancellationToken ct);

    Task UpdateTourAsync(Tour tour, CancellationToken ct);

    Task<IReadOnlyList<GalleryImage>> ListGalleryAsync(CancellationToken ct);

    Task<IReadOnlyList<FeeGroup>> ListFeeGroupsAsync(CancellationToken ct);

    Task<IReadOnlyList<BlogPost>> ListBlogPostsAsync(CancellationToken ct);
}
