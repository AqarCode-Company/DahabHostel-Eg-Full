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

    // ---- admin writes -------------------------------------------------------

    Task SaveChangesAsync(CancellationToken ct);

    Task<Room?> FindRoomBySlugAsync(string slug, CancellationToken ct);

    Task<Room> AddRoomAsync(Room room, CancellationToken ct);

    Task DeleteRoomAsync(Room room, CancellationToken ct);

    Task<Tour?> FindTourBySlugAsync(string slug, CancellationToken ct);

    /// <summary>The tour with its variants, itinerary and gallery loaded for editing.</summary>
    Task<Tour?> FindTourWithChildrenAsync(long id, CancellationToken ct);

    Task<Tour> AddTourAsync(Tour tour, CancellationToken ct);

    Task DeleteTourAsync(Tour tour, CancellationToken ct);

    Task<BlogPost?> FindBlogPostAsync(long id, CancellationToken ct);

    Task<BlogPost?> FindBlogPostBySlugAsync(string slug, CancellationToken ct);

    Task<BlogPost> AddBlogPostAsync(BlogPost post, CancellationToken ct);

    Task DeleteBlogPostAsync(BlogPost post, CancellationToken ct);

    Task<GalleryImage?> FindGalleryImageAsync(long id, CancellationToken ct);

    Task<GalleryImage> AddGalleryImageAsync(GalleryImage image, CancellationToken ct);

    Task DeleteGalleryImageAsync(GalleryImage image, CancellationToken ct);

    Task<FeeGroup?> FindFeeGroupAsync(long id, CancellationToken ct);

    Task<FeeGroup> AddFeeGroupAsync(FeeGroup group, CancellationToken ct);

    Task DeleteFeeGroupAsync(FeeGroup group, CancellationToken ct);

    Task<FeeItem?> FindFeeItemAsync(long id, CancellationToken ct);

    Task<FeeItem> AddFeeItemAsync(FeeItem item, CancellationToken ct);

    Task DeleteFeeItemAsync(FeeItem item, CancellationToken ct);
}
