namespace DahabHostel.Application.Catalog;

// Payloads the admin screens post. Every member is nullable so a partial or
// empty body reaches the validation below instead of failing model binding.

public sealed record RoomWriteDto(
    string? Name,
    string? Slug,
    int? PriceEgp,
    string? PriceLabel,
    string? Description,
    string? Category,
    int? Capacity,
    string[]? Amenities,
    string? ImageUrl,
    int? SortOrder,
    bool? IsActive);

public sealed record VariantWriteDto(
    string? VariantKey,
    string? Label,
    string? DetailsIntro,
    string[]? Details,
    string? DetailsOutro,
    int? SortOrder);

public sealed record ItineraryWriteDto(string? DayLabel, string? Description, int? SortOrder);

public sealed record TourImageWriteDto(string? ImageUrl, string? Caption, int? SortOrder);

public sealed record TourWriteDto(
    string? Slug,
    string? Title,
    string? CardTitle,
    string? Category,
    string? Duration,
    string? Description,
    string? ImageUrl,
    string[]? Highlights,
    string[]? Inclusions,
    string[]? Exclusions,
    string[]? Notes,
    string[]? Intro,
    string? DetailsTitle,
    string[]? Extras,
    int? SortOrder,
    bool? IsActive,
    IReadOnlyList<VariantWriteDto>? Variants,
    IReadOnlyList<ItineraryWriteDto>? Itinerary,
    IReadOnlyList<TourImageWriteDto>? Gallery);

public sealed record BlogPostWriteDto(
    string? Title,
    string? Slug,
    string? Excerpt,
    string? Content,
    string? ImageUrl,
    bool? IsPublished,
    DateTimeOffset? PublishedAt);

public sealed record GalleryWriteDto(string? ImageUrl, string? Caption, string? GroupTag, int? SortOrder);

public sealed record FeeGroupWriteDto(string? GroupName, string? Tagline, string? Note, int? SortOrder);

public sealed record FeeItemWriteDto(long? GroupId, string? SiteName, string? Price, bool? IsAddon, int? SortOrder);
