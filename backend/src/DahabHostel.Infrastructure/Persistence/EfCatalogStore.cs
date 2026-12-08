using DahabHostel.Application.Abstractions;
using DahabHostel.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DahabHostel.Infrastructure.Persistence;

public sealed class EfCatalogStore(DahabHostelDbContext db) : ICatalogStore
{
    public async Task<IReadOnlyList<Tour>> ListToursAsync(bool activeOnly, CancellationToken ct)
    {
        var query = db.Tours.AsNoTracking();
        if (activeOnly)
        {
            query = query.Where(tour => tour.IsActive == true);
        }

        return await query.OrderBy(tour => tour.SortOrder).ToListAsync(ct);
    }

    public Task<Tour?> FindTourAsync(string slug, CancellationToken ct) =>
        db.Tours.AsNoTracking()
            .Include(tour => tour.Itinerary.OrderBy(item => item.SortOrder))
            .Include(tour => tour.Gallery.OrderBy(image => image.SortOrder))
            .Include(tour => tour.Variants.OrderBy(variant => variant.SortOrder))
            .FirstOrDefaultAsync(tour => tour.Slug == slug && tour.IsActive == true, ct);

    public async Task<IReadOnlyList<Room>> ListRoomsAsync(bool activeOnly, CancellationToken ct)
    {
        var query = db.Rooms.AsNoTracking();
        if (activeOnly)
        {
            query = query.Where(room => room.IsActive == true);
        }

        return await query.OrderBy(room => room.SortOrder).ToListAsync(ct);
    }

    public Task<Room?> FindRoomAsync(long id, CancellationToken ct) => db.Rooms.FirstOrDefaultAsync(room => room.Id == id, ct);

    public async Task UpdateRoomAsync(Room room, CancellationToken ct)
    {
        db.Rooms.Update(room);
        await db.SaveChangesAsync(ct);
    }

    public Task<Tour?> FindTourByIdAsync(long id, CancellationToken ct) => db.Tours.FirstOrDefaultAsync(tour => tour.Id == id, ct);

    public async Task UpdateTourAsync(Tour tour, CancellationToken ct)
    {
        db.Tours.Update(tour);
        await db.SaveChangesAsync(ct);
    }

    public async Task<IReadOnlyList<GalleryImage>> ListGalleryAsync(CancellationToken ct) =>
        await db.GalleryImages.AsNoTracking().OrderBy(image => image.SortOrder).ToListAsync(ct);

    public async Task<IReadOnlyList<FeeGroup>> ListFeeGroupsAsync(CancellationToken ct) =>
        await db.FeeGroups
            .AsNoTracking()
            .Include(group => group.Items.OrderBy(item => item.SortOrder))
            .OrderBy(group => group.SortOrder)
            .ToListAsync(ct);

    public async Task<IReadOnlyList<BlogPost>> ListBlogPostsAsync(CancellationToken ct) =>
        await db.BlogPosts.AsNoTracking().OrderByDescending(post => post.CreatedAt).ToListAsync(ct);
}
