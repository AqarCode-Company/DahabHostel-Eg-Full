using DahabHostel.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DahabHostel.Infrastructure;

/// <summary>
/// EF Core model over the existing Supabase Postgres schema.
/// Table and column names are mapped explicitly (snake_case) so the API can
/// run against the database the Next.js app already created, without a rename
/// migration. The DDL stays owned by ../db (supabase SQL), not by EF.
/// </summary>
public class DahabHostelDbContext(DbContextOptions<DahabHostelDbContext> options) : DbContext(options)
{
    public DbSet<Room> Rooms => Set<Room>();
    public DbSet<Tour> Tours => Set<Tour>();
    public DbSet<TourItinerary> TourItineraries => Set<TourItinerary>();
    public DbSet<TourGalleryImage> TourGalleryImages => Set<TourGalleryImage>();
    public DbSet<TourVariant> TourVariants => Set<TourVariant>();
    public DbSet<FeeGroup> FeeGroups => Set<FeeGroup>();
    public DbSet<FeeItem> FeeItems => Set<FeeItem>();
    public DbSet<GalleryImage> GalleryImages => Set<GalleryImage>();
    public DbSet<BlogPost> BlogPosts => Set<BlogPost>();
    public DbSet<Review> Reviews => Set<Review>();
    public DbSet<Profile> Profiles => Set<Profile>();
    public DbSet<SiteSetting> SiteSettings => Set<SiteSetting>();
    public DbSet<ContactMessage> ContactMessages => Set<ContactMessage>();
    public DbSet<TourRequest> TourRequests => Set<TourRequest>();
    public DbSet<BookingRequest> BookingRequests => Set<BookingRequest>();
    public DbSet<AirportPickup> AirportPickups => Set<AirportPickup>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        modelBuilder.Entity<SiteSetting>(entity =>
        {
            entity.Property(x => x.Value).HasColumnType("jsonb");
        });

        modelBuilder.Entity<Room>(entity =>
        {
            entity.Property(x => x.Amenities).HasColumnType("text[]");
        });

        modelBuilder.Entity<Tour>(entity =>
        {
            entity.Property(x => x.Highlights).HasColumnType("text[]");
            entity.Property(x => x.Inclusions).HasColumnType("text[]");
            entity.Property(x => x.Exclusions).HasColumnType("text[]");
            entity.Property(x => x.Notes).HasColumnType("text[]");
            entity.HasMany(x => x.Itinerary).WithOne(x => x.Tour).HasForeignKey(x => x.TourId);
            entity.HasMany(x => x.Gallery).WithOne(x => x.Tour).HasForeignKey(x => x.TourId);
            entity.HasMany(x => x.Variants).WithOne(x => x.Tour).HasForeignKey(x => x.TourId);
        });

        modelBuilder.Entity<FeeGroup>(entity =>
        {
            entity.HasMany(x => x.Items).WithOne(x => x.Group).HasForeignKey(x => x.GroupId);
        });
    }
}
