using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace DahabHostel.Domain.Entities;

// These entities are serialised straight to the API responses, so each
// child-to-parent navigation is skipped: the tour detail query includes the
// variants, EF fills their Tour back-reference, and System.Text.Json would then
// walk Tour -> Variants -> Tour until it gives up mid-response.

[Table("rooms")]
public class Room
{
    [Column("id")] public long Id { get; set; }
    [Column("name")] public string Name { get; set; } = string.Empty;
    [Column("slug")] public string Slug { get; set; } = string.Empty;
    [Column("price_egp")] public int PriceEgp { get; set; }
    [Column("price_label")] public string PriceLabel { get; set; } = string.Empty;
    [Column("description")] public string? Description { get; set; }
    [Column("category")] public string Category { get; set; } = string.Empty;
    [Column("capacity")] public int? Capacity { get; set; }
    [Column("amenities")] public string[] Amenities { get; set; } = [];
    [Column("image_url")] public string? ImageUrl { get; set; }
    [Column("sort_order")] public int? SortOrder { get; set; }
    [Column("is_active")] public bool? IsActive { get; set; }
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
    [Column("updated_at")] public DateTimeOffset UpdatedAt { get; set; }
}

[Table("tours")]
public class Tour
{
    [Column("id")] public long Id { get; set; }
    [Column("slug")] public string Slug { get; set; } = string.Empty;
    [Column("title")] public string Title { get; set; } = string.Empty;
    [Column("card_title")] public string? CardTitle { get; set; }
    [Column("category")] public string Category { get; set; } = string.Empty;
    [Column("duration")] public string? Duration { get; set; }
    [Column("description")] public string? Description { get; set; }
    [Column("image_url")] public string? ImageUrl { get; set; }
    [Column("highlights")] public string[] Highlights { get; set; } = [];
    [Column("inclusions")] public string[] Inclusions { get; set; } = [];
    [Column("exclusions")] public string[] Exclusions { get; set; } = [];
    [Column("notes")] public string[] Notes { get; set; } = [];
    [Column("intro")] public string[] Intro { get; set; } = [];
    [Column("details_title")] public string? DetailsTitle { get; set; }
    [Column("extras")] public string[] Extras { get; set; } = [];
    [Column("offer", TypeName = "jsonb")] public string? Offer { get; set; }
    [Column("meta_title")] public string? MetaTitle { get; set; }
    [Column("meta_description")] public string? MetaDescription { get; set; }
    [Column("meta_keywords")] public string? MetaKeywords { get; set; }
    [Column("sort_order")] public int? SortOrder { get; set; }
    [Column("is_active")] public bool? IsActive { get; set; }
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
    [Column("updated_at")] public DateTimeOffset UpdatedAt { get; set; }

    public List<TourItinerary> Itinerary { get; set; } = [];
    public List<TourGalleryImage> Gallery { get; set; } = [];
    public List<TourVariant> Variants { get; set; } = [];
}

/// <summary>
/// A bookable option inside one tour, mirroring the live site's `variants[]`
/// (for example "Giza Pyramids, Saqqara, Memphis & Dahshur" vs the Grand
/// Egyptian Museum option).
/// </summary>
[Table("tour_variants")]
public class TourVariant
{
    [Column("id")] public long Id { get; set; }
    [Column("tour_id")] public long TourId { get; set; }
    [Column("variant_key")] public string VariantKey { get; set; } = string.Empty;
    [Column("label")] public string Label { get; set; } = string.Empty;
    [Column("details_intro")] public string? DetailsIntro { get; set; }
    [Column("details")] public string[] Details { get; set; } = [];
    [Column("details_outro")] public string? DetailsOutro { get; set; }
    [Column("gallery", TypeName = "jsonb")] public string? Gallery { get; set; }
    [Column("sort_order")] public int? SortOrder { get; set; }

    [JsonIgnore] public Tour? Tour { get; set; }
}

[Table("tour_itinerary")]
public class TourItinerary
{
    [Column("id")] public long Id { get; set; }
    [Column("tour_id")] public long TourId { get; set; }
    [Column("day_label")] public string DayLabel { get; set; } = string.Empty;
    [Column("description")] public string Description { get; set; } = string.Empty;
    [Column("sort_order")] public int? SortOrder { get; set; }

    [JsonIgnore] public Tour? Tour { get; set; }
}

[Table("tour_gallery")]
public class TourGalleryImage
{
    [Column("id")] public long Id { get; set; }
    [Column("tour_id")] public long TourId { get; set; }
    [Column("image_url")] public string ImageUrl { get; set; } = string.Empty;
    [Column("caption")] public string? Caption { get; set; }
    [Column("sort_order")] public int? SortOrder { get; set; }

    [JsonIgnore] public Tour? Tour { get; set; }
}

[Table("fee_groups")]
public class FeeGroup
{
    [Column("id")] public long Id { get; set; }
    [Column("group_name")] public string GroupName { get; set; } = string.Empty;
    [Column("tagline")] public string? Tagline { get; set; }
    [Column("note")] public string? Note { get; set; }
    [Column("sort_order")] public int? SortOrder { get; set; }

    public List<FeeItem> Items { get; set; } = [];
}

[Table("fee_items")]
public class FeeItem
{
    [Column("id")] public long Id { get; set; }
    [Column("group_id")] public long GroupId { get; set; }
    [Column("site_name")] public string SiteName { get; set; } = string.Empty;
    [Column("price")] public string Price { get; set; } = string.Empty;
    [Column("is_addon")] public bool? IsAddon { get; set; }
    [Column("sort_order")] public int? SortOrder { get; set; }

    [JsonIgnore] public FeeGroup? Group { get; set; }
}

[Table("gallery")]
public class GalleryImage
{
    [Column("id")] public long Id { get; set; }
    [Column("image_url")] public string ImageUrl { get; set; } = string.Empty;
    [Column("caption")] public string? Caption { get; set; }
    [Column("group_tag")] public string? GroupTag { get; set; }
    [Column("sort_order")] public int? SortOrder { get; set; }
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
}
