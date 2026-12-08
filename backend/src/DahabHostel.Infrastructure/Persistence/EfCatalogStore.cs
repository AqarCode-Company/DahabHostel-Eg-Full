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

    // ---- admin writes -------------------------------------------------------

    public Task SaveChangesAsync(CancellationToken ct) => db.SaveChangesAsync(ct);

    public Task<Room?> FindRoomBySlugAsync(string slug, CancellationToken ct) =>
        db.Rooms.FirstOrDefaultAsync(room => room.Slug == slug, ct);

    public async Task<Room> AddRoomAsync(Room room, CancellationToken ct)
    {
        db.Rooms.Add(room);
        await db.SaveChangesAsync(ct);
        return room;
    }

    public async Task DeleteRoomAsync(Room room, CancellationToken ct)
    {
        db.Rooms.Remove(room);
        await db.SaveChangesAsync(ct);
    }

    public Task<Tour?> FindTourBySlugAsync(string slug, CancellationToken ct) =>
        db.Tours.FirstOrDefaultAsync(tour => tour.Slug == slug, ct);

    public Task<Tour?> FindTourWithChildrenAsync(long id, CancellationToken ct) =>
        db.Tours
            .Include(tour => tour.Variants)
            .Include(tour => tour.Itinerary)
            .Include(tour => tour.Gallery)
            .FirstOrDefaultAsync(tour => tour.Id == id, ct);

    public async Task<Tour> AddTourAsync(Tour tour, CancellationToken ct)
    {
        db.Tours.Add(tour);
        await db.SaveChangesAsync(ct);
        return tour;
    }

    public async Task DeleteTourAsync(Tour tour, CancellationToken ct)
    {
        db.Tours.Remove(tour);
        await db.SaveChangesAsync(ct);
    }

    public Task<BlogPost?> FindBlogPostAsync(long id, CancellationToken ct) =>
        db.BlogPosts.FirstOrDefaultAsync(post => post.Id == id, ct);

    public Task<BlogPost?> FindBlogPostBySlugAsync(string slug, CancellationToken ct) =>
        db.BlogPosts.FirstOrDefaultAsync(post => post.Slug == slug, ct);

    public async Task<BlogPost> AddBlogPostAsync(BlogPost post, CancellationToken ct)
    {
        db.BlogPosts.Add(post);
        await db.SaveChangesAsync(ct);
        return post;
    }

    public async Task DeleteBlogPostAsync(BlogPost post, CancellationToken ct)
    {
        db.BlogPosts.Remove(post);
        await db.SaveChangesAsync(ct);
    }

    public Task<GalleryImage?> FindGalleryImageAsync(long id, CancellationToken ct) =>
        db.GalleryImages.FirstOrDefaultAsync(image => image.Id == id, ct);

    public async Task<GalleryImage> AddGalleryImageAsync(GalleryImage image, CancellationToken ct)
    {
        db.GalleryImages.Add(image);
        await db.SaveChangesAsync(ct);
        return image;
    }

    public async Task DeleteGalleryImageAsync(GalleryImage image, CancellationToken ct)
    {
        db.GalleryImages.Remove(image);
        await db.SaveChangesAsync(ct);
    }

    public Task<FeeGroup?> FindFeeGroupAsync(long id, CancellationToken ct) =>
        db.FeeGroups.Include(group => group.Items).FirstOrDefaultAsync(group => group.Id == id, ct);

    public async Task<FeeGroup> AddFeeGroupAsync(FeeGroup group, CancellationToken ct)
    {
        db.FeeGroups.Add(group);
        await db.SaveChangesAsync(ct);
        return group;
    }

    public async Task DeleteFeeGroupAsync(FeeGroup group, CancellationToken ct)
    {
        db.FeeGroups.Remove(group);
        await db.SaveChangesAsync(ct);
    }

    public Task<FeeItem?> FindFeeItemAsync(long id, CancellationToken ct) =>
        db.FeeItems.FirstOrDefaultAsync(item => item.Id == id, ct);

    public async Task<FeeItem> AddFeeItemAsync(FeeItem item, CancellationToken ct)
    {
        db.FeeItems.Add(item);
        await db.SaveChangesAsync(ct);
        return item;
    }

    public async Task DeleteFeeItemAsync(FeeItem item, CancellationToken ct)
    {
        db.FeeItems.Remove(item);
        await db.SaveChangesAsync(ct);
    }
}
