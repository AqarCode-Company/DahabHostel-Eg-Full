using System.Text.RegularExpressions;
using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Catalog;

/// <summary>
/// The admin catalog screens: list everything, flip a row active or inactive, and
/// create, edit and delete rooms, tours, blog posts, gallery images and the fee
/// tables. Validation lives here so the API and the dashboard agree on what a
/// valid row looks like.
/// </summary>
public sealed partial class AdminCatalogService(ICatalogStore store, IClock clock)
{
    [GeneratedRegex("^[a-z0-9]+(?:-[a-z0-9]+)*$")]
    private static partial Regex SlugPattern();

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

    // ---- rooms ---------------------------------------------------------------

    public async Task<Result<Room>> CreateRoomAsync(RoomWriteDto input, CancellationToken ct)
    {
        if (ValidateRoom(input) is { } error)
        {
            return Result<Room>.Fail(error);
        }

        var slug = input.Slug!.Trim().ToLowerInvariant();
        if (await store.FindRoomBySlugAsync(slug, ct) is not null)
        {
            return Result<Room>.Fail(AppError.Conflict($"Another room already uses the slug \"{slug}\"."));
        }

        var now = clock.UtcNow;
        var room = new Room
        {
            Name = input.Name!.Trim(),
            Slug = slug,
            PriceEgp = input.PriceEgp ?? 0,
            PriceLabel = Clean(input.PriceLabel) ?? string.Empty,
            Description = Clean(input.Description),
            Category = input.Category!.Trim(),
            Capacity = input.Capacity,
            Amenities = CleanList(input.Amenities),
            ImageUrl = Clean(input.ImageUrl),
            SortOrder = input.SortOrder ?? 0,
            IsActive = input.IsActive ?? true,
            CreatedAt = now,
            UpdatedAt = now,
        };

        await store.AddRoomAsync(room, ct);
        return Result<Room>.Ok(room);
    }

    public async Task<Result<Room>> UpdateRoomAsync(long id, RoomWriteDto input, CancellationToken ct)
    {
        if (ValidateRoom(input) is { } error)
        {
            return Result<Room>.Fail(error);
        }

        var room = await store.FindRoomAsync(id, ct);
        if (room is null)
        {
            return Result<Room>.Fail(AppError.NotFound("Room not found."));
        }

        var slug = input.Slug!.Trim().ToLowerInvariant();
        var clash = await store.FindRoomBySlugAsync(slug, ct);
        if (clash is not null && clash.Id != id)
        {
            return Result<Room>.Fail(AppError.Conflict($"Another room already uses the slug \"{slug}\"."));
        }

        room.Name = input.Name!.Trim();
        room.Slug = slug;
        room.PriceEgp = input.PriceEgp ?? 0;
        room.PriceLabel = Clean(input.PriceLabel) ?? string.Empty;
        room.Description = Clean(input.Description);
        room.Category = input.Category!.Trim();
        room.Capacity = input.Capacity;
        room.Amenities = CleanList(input.Amenities);
        room.ImageUrl = Clean(input.ImageUrl);
        room.SortOrder = input.SortOrder ?? 0;
        room.IsActive = input.IsActive ?? room.IsActive;
        room.UpdatedAt = clock.UtcNow;

        await store.UpdateRoomAsync(room, ct);
        return Result<Room>.Ok(room);
    }

    public async Task<Result> DeleteRoomAsync(long id, CancellationToken ct)
    {
        var room = await store.FindRoomAsync(id, ct);
        if (room is null)
        {
            return Result.Fail(AppError.NotFound("Room not found."));
        }

        await store.DeleteRoomAsync(room, ct);
        return Result.Ok();
    }

    // ---- tours ---------------------------------------------------------------

    public async Task<Result<Tour>> GetTourAsync(long id, CancellationToken ct)
    {
        var tour = await store.FindTourWithChildrenAsync(id, ct);
        return tour is null
            ? Result<Tour>.Fail(AppError.NotFound("Tour not found."))
            : Result<Tour>.Ok(tour);
    }

    public async Task<Result<Tour>> CreateTourAsync(TourWriteDto input, CancellationToken ct)
    {
        if (ValidateTour(input) is { } error)
        {
            return Result<Tour>.Fail(error);
        }

        var slug = input.Slug!.Trim().ToLowerInvariant();
        if (await store.FindTourBySlugAsync(slug, ct) is not null)
        {
            return Result<Tour>.Fail(AppError.Conflict($"Another tour already uses the slug \"{slug}\"."));
        }

        var now = clock.UtcNow;
        var tour = new Tour { CreatedAt = now, UpdatedAt = now };
        ApplyTour(tour, input, slug);
        // A new tour is live and sorted unless the payload says otherwise.
        tour.IsActive = input.IsActive ?? true;
        tour.SortOrder = input.SortOrder ?? 0;
        ApplyTourChildren(tour, input);

        await store.AddTourAsync(tour, ct);
        return Result<Tour>.Ok(tour);
    }

    public async Task<Result<Tour>> UpdateTourAsync(long id, TourWriteDto input, CancellationToken ct)
    {
        if (ValidateTour(input) is { } error)
        {
            return Result<Tour>.Fail(error);
        }

        var tour = await store.FindTourWithChildrenAsync(id, ct);
        if (tour is null)
        {
            return Result<Tour>.Fail(AppError.NotFound("Tour not found."));
        }

        var slug = input.Slug!.Trim().ToLowerInvariant();
        var clash = await store.FindTourBySlugAsync(slug, ct);
        if (clash is not null && clash.Id != id)
        {
            return Result<Tour>.Fail(AppError.Conflict($"Another tour already uses the slug \"{slug}\"."));
        }

        ApplyTour(tour, input, slug);
        // Children are owned by the tour: the payload is the full new set.
        tour.Variants.Clear();
        tour.Itinerary.Clear();
        tour.Gallery.Clear();
        ApplyTourChildren(tour, input);
        tour.UpdatedAt = clock.UtcNow;

        await store.SaveChangesAsync(ct);
        return Result<Tour>.Ok(tour);
    }

    public async Task<Result> DeleteTourAsync(long id, CancellationToken ct)
    {
        var tour = await store.FindTourByIdAsync(id, ct);
        if (tour is null)
        {
            return Result.Fail(AppError.NotFound("Tour not found."));
        }

        await store.DeleteTourAsync(tour, ct);
        return Result.Ok();
    }

    // ---- blog ----------------------------------------------------------------

    public async Task<Result<BlogPost>> CreateBlogPostAsync(BlogPostWriteDto input, CancellationToken ct)
    {
        if (ValidateBlogPost(input) is { } error)
        {
            return Result<BlogPost>.Fail(error);
        }

        var slug = input.Slug!.Trim().ToLowerInvariant();
        if (await store.FindBlogPostBySlugAsync(slug, ct) is not null)
        {
            return Result<BlogPost>.Fail(AppError.Conflict($"Another post already uses the slug \"{slug}\"."));
        }

        var now = clock.UtcNow;
        var post = new BlogPost { CreatedAt = now };
        ApplyBlogPost(post, input, slug);
        post.UpdatedAt = now;
        post.PublishedAt = input.IsPublished == true ? input.PublishedAt ?? now : input.PublishedAt;

        await store.AddBlogPostAsync(post, ct);
        return Result<BlogPost>.Ok(post);
    }

    public async Task<Result<BlogPost>> UpdateBlogPostAsync(long id, BlogPostWriteDto input, CancellationToken ct)
    {
        if (ValidateBlogPost(input) is { } error)
        {
            return Result<BlogPost>.Fail(error);
        }

        var post = await store.FindBlogPostAsync(id, ct);
        if (post is null)
        {
            return Result<BlogPost>.Fail(AppError.NotFound("Post not found."));
        }

        var slug = input.Slug!.Trim().ToLowerInvariant();
        var clash = await store.FindBlogPostBySlugAsync(slug, ct);
        if (clash is not null && clash.Id != id)
        {
            return Result<BlogPost>.Fail(AppError.Conflict($"Another post already uses the slug \"{slug}\"."));
        }

        ApplyBlogPost(post, input, slug);
        post.UpdatedAt = clock.UtcNow;
        post.PublishedAt = input.IsPublished == true
            ? post.PublishedAt ?? clock.UtcNow
            : input.PublishedAt;

        await store.SaveChangesAsync(ct);
        return Result<BlogPost>.Ok(post);
    }

    public async Task<Result> DeleteBlogPostAsync(long id, CancellationToken ct)
    {
        var post = await store.FindBlogPostAsync(id, ct);
        if (post is null)
        {
            return Result.Fail(AppError.NotFound("Post not found."));
        }

        await store.DeleteBlogPostAsync(post, ct);
        return Result.Ok();
    }

    // ---- gallery -------------------------------------------------------------

    public async Task<Result<GalleryImage>> CreateGalleryImageAsync(GalleryWriteDto input, CancellationToken ct)
    {
        if (ValidateImage(input.ImageUrl) is { } error)
        {
            return Result<GalleryImage>.Fail(error);
        }

        var image = new GalleryImage
        {
            ImageUrl = input.ImageUrl!.Trim(),
            Caption = Clean(input.Caption),
            GroupTag = Clean(input.GroupTag),
            SortOrder = input.SortOrder ?? 0,
            CreatedAt = clock.UtcNow,
        };

        await store.AddGalleryImageAsync(image, ct);
        return Result<GalleryImage>.Ok(image);
    }

    public async Task<Result<GalleryImage>> UpdateGalleryImageAsync(long id, GalleryWriteDto input, CancellationToken ct)
    {
        if (ValidateImage(input.ImageUrl) is { } error)
        {
            return Result<GalleryImage>.Fail(error);
        }

        var image = await store.FindGalleryImageAsync(id, ct);
        if (image is null)
        {
            return Result<GalleryImage>.Fail(AppError.NotFound("Photo not found."));
        }

        image.ImageUrl = input.ImageUrl!.Trim();
        image.Caption = Clean(input.Caption);
        image.GroupTag = Clean(input.GroupTag);
        image.SortOrder = input.SortOrder ?? 0;

        await store.SaveChangesAsync(ct);
        return Result<GalleryImage>.Ok(image);
    }

    public async Task<Result> DeleteGalleryImageAsync(long id, CancellationToken ct)
    {
        var image = await store.FindGalleryImageAsync(id, ct);
        if (image is null)
        {
            return Result.Fail(AppError.NotFound("Photo not found."));
        }

        await store.DeleteGalleryImageAsync(image, ct);
        return Result.Ok();
    }

    // ---- fees ----------------------------------------------------------------

    public async Task<Result<FeeGroup>> CreateFeeGroupAsync(FeeGroupWriteDto input, CancellationToken ct)
    {
        if (Clean(input.GroupName) is not { } name)
        {
            return Result<FeeGroup>.Fail(AppError.Invalid("groupName", "Give the fee group a name."));
        }

        var group = new FeeGroup
        {
            GroupName = name,
            Tagline = Clean(input.Tagline),
            Note = Clean(input.Note),
            SortOrder = input.SortOrder ?? 0,
        };

        await store.AddFeeGroupAsync(group, ct);
        return Result<FeeGroup>.Ok(group);
    }

    public async Task<Result<FeeGroup>> UpdateFeeGroupAsync(long id, FeeGroupWriteDto input, CancellationToken ct)
    {
        if (Clean(input.GroupName) is not { } name)
        {
            return Result<FeeGroup>.Fail(AppError.Invalid("groupName", "Give the fee group a name."));
        }

        var group = await store.FindFeeGroupAsync(id, ct);
        if (group is null)
        {
            return Result<FeeGroup>.Fail(AppError.NotFound("Fee group not found."));
        }

        group.GroupName = name;
        group.Tagline = Clean(input.Tagline);
        group.Note = Clean(input.Note);
        group.SortOrder = input.SortOrder ?? 0;

        await store.SaveChangesAsync(ct);
        return Result<FeeGroup>.Ok(group);
    }

    public async Task<Result> DeleteFeeGroupAsync(long id, CancellationToken ct)
    {
        var group = await store.FindFeeGroupAsync(id, ct);
        if (group is null)
        {
            return Result.Fail(AppError.NotFound("Fee group not found."));
        }

        await store.DeleteFeeGroupAsync(group, ct);
        return Result.Ok();
    }

    public async Task<Result<FeeItem>> CreateFeeItemAsync(FeeItemWriteDto input, CancellationToken ct)
    {
        if (ValidateFeeItem(input) is { } error)
        {
            return Result<FeeItem>.Fail(error);
        }

        if (await store.FindFeeGroupAsync(input.GroupId!.Value, ct) is null)
        {
            return Result<FeeItem>.Fail(AppError.NotFound("Fee group not found."));
        }

        var item = new FeeItem
        {
            GroupId = input.GroupId!.Value,
            SiteName = input.SiteName!.Trim(),
            Price = input.Price!.Trim(),
            IsAddon = input.IsAddon ?? false,
            SortOrder = input.SortOrder ?? 0,
        };

        await store.AddFeeItemAsync(item, ct);
        return Result<FeeItem>.Ok(item);
    }

    public async Task<Result<FeeItem>> UpdateFeeItemAsync(long id, FeeItemWriteDto input, CancellationToken ct)
    {
        if (ValidateFeeItem(input) is { } error)
        {
            return Result<FeeItem>.Fail(error);
        }

        var item = await store.FindFeeItemAsync(id, ct);
        if (item is null)
        {
            return Result<FeeItem>.Fail(AppError.NotFound("Fee line not found."));
        }

        if (await store.FindFeeGroupAsync(input.GroupId!.Value, ct) is null)
        {
            return Result<FeeItem>.Fail(AppError.NotFound("Fee group not found."));
        }

        item.GroupId = input.GroupId!.Value;
        item.SiteName = input.SiteName!.Trim();
        item.Price = input.Price!.Trim();
        item.IsAddon = input.IsAddon ?? false;
        item.SortOrder = input.SortOrder ?? 0;

        await store.SaveChangesAsync(ct);
        return Result<FeeItem>.Ok(item);
    }

    public async Task<Result> DeleteFeeItemAsync(long id, CancellationToken ct)
    {
        var item = await store.FindFeeItemAsync(id, ct);
        if (item is null)
        {
            return Result.Fail(AppError.NotFound("Fee line not found."));
        }

        await store.DeleteFeeItemAsync(item, ct);
        return Result.Ok();
    }

    // ---- shared mapping and validation ---------------------------------------

    // Optional members are only written when the payload carries them, so a
    // screen that does not edit a field cannot blank it. An empty string or an
    // empty list still clears the field.
    private void ApplyTour(Tour tour, TourWriteDto input, string slug)
    {
        tour.Slug = slug;
        tour.Title = input.Title!.Trim();
        tour.Category = input.Category!.Trim();

        if (input.CardTitle is not null) tour.CardTitle = Clean(input.CardTitle);
        if (input.Duration is not null) tour.Duration = Clean(input.Duration);
        if (input.Description is not null) tour.Description = Clean(input.Description);
        if (input.ImageUrl is not null) tour.ImageUrl = Clean(input.ImageUrl);
        if (input.Highlights is not null) tour.Highlights = CleanList(input.Highlights);
        if (input.Inclusions is not null) tour.Inclusions = CleanList(input.Inclusions);
        if (input.Exclusions is not null) tour.Exclusions = CleanList(input.Exclusions);
        if (input.Notes is not null) tour.Notes = CleanList(input.Notes);
        if (input.Intro is not null) tour.Intro = CleanList(input.Intro);
        if (input.DetailsTitle is not null) tour.DetailsTitle = Clean(input.DetailsTitle);
        if (input.Extras is not null) tour.Extras = CleanList(input.Extras);
        if (input.SortOrder is not null) tour.SortOrder = input.SortOrder;
        if (input.IsActive is not null) tour.IsActive = input.IsActive;
    }

    private static void ApplyTourChildren(Tour tour, TourWriteDto input)
    {
        var variants = input.Variants ?? [];
        for (var index = 0; index < variants.Count; index++)
        {
            var variant = variants[index];
            if (Clean(variant.Label) is not { } label)
            {
                continue;
            }

            tour.Variants.Add(new TourVariant
            {
                VariantKey = Clean(variant.VariantKey) ?? label.ToLowerInvariant().Replace(' ', '-'),
                Label = label,
                DetailsIntro = Clean(variant.DetailsIntro),
                Details = CleanList(variant.Details),
                DetailsOutro = Clean(variant.DetailsOutro),
                SortOrder = variant.SortOrder ?? index,
            });
        }

        var itinerary = input.Itinerary ?? [];
        for (var index = 0; index < itinerary.Count; index++)
        {
            var day = itinerary[index];
            if (Clean(day.DayLabel) is not { } label || Clean(day.Description) is not { } description)
            {
                continue;
            }

            tour.Itinerary.Add(new TourItinerary
            {
                DayLabel = label,
                Description = description,
                SortOrder = day.SortOrder ?? index,
            });
        }

        var gallery = input.Gallery ?? [];
        for (var index = 0; index < gallery.Count; index++)
        {
            var image = gallery[index];
            if (Clean(image.ImageUrl) is not { } url)
            {
                continue;
            }

            tour.Gallery.Add(new TourGalleryImage
            {
                ImageUrl = url,
                Caption = Clean(image.Caption),
                SortOrder = image.SortOrder ?? index,
            });
        }
    }

    private static void ApplyBlogPost(BlogPost post, BlogPostWriteDto input, string slug)
    {
        post.Title = input.Title!.Trim();
        post.Slug = slug;
        post.Excerpt = Clean(input.Excerpt);
        post.Content = Clean(input.Content);
        post.ImageUrl = Clean(input.ImageUrl);
        post.IsPublished = input.IsPublished ?? false;
    }

    private static AppError? ValidateRoom(RoomWriteDto input)
    {
        if (Clean(input.Name) is null)
        {
            return AppError.Invalid("name", "Give the room a name.");
        }

        if (Clean(input.Slug) is not { } slug || !SlugPattern().IsMatch(slug.ToLowerInvariant()))
        {
            return AppError.Invalid("slug", "Use a slug of lowercase letters, numbers and dashes, for example deluxe-double.");
        }

        if (Clean(input.Category) is null)
        {
            return AppError.Invalid("category", "Give the room a category, for example Dorm or Private.");
        }

        if (input.PriceEgp is < 0)
        {
            return AppError.Invalid("priceEgp", "The price cannot be negative.");
        }

        if (input.Capacity is < 1)
        {
            return AppError.Invalid("capacity", "Capacity is at least one guest.");
        }

        return null;
    }

    private static AppError? ValidateTour(TourWriteDto input)
    {
        if (Clean(input.Title) is null)
        {
            return AppError.Invalid("title", "Give the tour a title.");
        }

        if (Clean(input.Slug) is not { } slug || !SlugPattern().IsMatch(slug.ToLowerInvariant()))
        {
            return AppError.Invalid("slug", "Use a slug of lowercase letters, numbers and dashes, for example white-desert.");
        }

        if (Clean(input.Category) is null)
        {
            return AppError.Invalid("category", "Give the tour a category, for example Day trip.");
        }

        return null;
    }

    private static AppError? ValidateBlogPost(BlogPostWriteDto input)
    {
        if (Clean(input.Title) is null)
        {
            return AppError.Invalid("title", "Give the post a title.");
        }

        if (Clean(input.Slug) is not { } slug || !SlugPattern().IsMatch(slug.ToLowerInvariant()))
        {
            return AppError.Invalid("slug", "Use a slug of lowercase letters, numbers and dashes.");
        }

        return null;
    }

    private static AppError? ValidateImage(string? imageUrl)
    {
        if (Clean(imageUrl) is not { } url)
        {
            return AppError.Invalid("imageUrl", "Give the photo a path or URL, for example /images/tours--giza.webp.");
        }

        if (!url.StartsWith('/') && !url.StartsWith("http://", StringComparison.OrdinalIgnoreCase) &&
            !url.StartsWith("https://", StringComparison.OrdinalIgnoreCase))
        {
            return AppError.Invalid("imageUrl", "Start the path with / or use a full http(s) URL.");
        }

        return null;
    }

    private static AppError? ValidateFeeItem(FeeItemWriteDto input)
    {
        if (input.GroupId is null or <= 0)
        {
            return AppError.Invalid("groupId", "Choose the fee group this line belongs to.");
        }

        if (Clean(input.SiteName) is null)
        {
            return AppError.Invalid("siteName", "Give the line a name, for example Giza Pyramids Area.");
        }

        if (Clean(input.Price) is null)
        {
            return AppError.Invalid("price", "Give the line a price, for example EGP 700.");
        }

        return null;
    }

    private static string? Clean(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static string[] CleanList(string[]? values) =>
        (values ?? [])
            .Select(value => value?.Trim())
            .Where(value => !string.IsNullOrWhiteSpace(value))
            .Select(value => value!)
            .ToArray();
}
