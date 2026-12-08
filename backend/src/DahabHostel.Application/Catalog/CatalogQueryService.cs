using DahabHostel.Application.Abstractions;
using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Catalog;

/// <summary>
/// The public reads the Next.js site and the dashboard use: only what is active
/// and approved leaves the building.
/// </summary>
public sealed class CatalogQueryService(ICatalogStore catalog, IReviewStore reviews)
{
    public Task<IReadOnlyList<Tour>> ListActiveToursAsync(CancellationToken ct) => catalog.ListToursAsync(activeOnly: true, ct);

    public Task<Tour?> FindActiveTourAsync(string slug, CancellationToken ct) => catalog.FindTourAsync(slug, ct);

    public Task<IReadOnlyList<Room>> ListActiveRoomsAsync(CancellationToken ct) => catalog.ListRoomsAsync(activeOnly: true, ct);

    public Task<IReadOnlyList<GalleryImage>> ListGalleryAsync(CancellationToken ct) => catalog.ListGalleryAsync(ct);

    public Task<IReadOnlyList<FeeGroup>> ListFeeGroupsAsync(CancellationToken ct) => catalog.ListFeeGroupsAsync(ct);

    public Task<IReadOnlyList<Review>> ListApprovedReviewsAsync(CancellationToken ct) => reviews.ListApprovedAsync(ct);
}
