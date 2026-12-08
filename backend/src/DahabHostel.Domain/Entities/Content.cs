using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace DahabHostel.Domain.Entities;

[Table("profiles")]
public class Profile
{
    [Key]
    [Column("id")] public Guid Id { get; set; }
    [Column("email")] public string? Email { get; set; }
    [Column("full_name")] public string? FullName { get; set; }
    [Column("avatar_url")] public string? AvatarUrl { get; set; }
    [Column("role")] public string Role { get; set; } = "guest";
    [Column("phone")] public string? Phone { get; set; }
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
    [Column("updated_at")] public DateTimeOffset UpdatedAt { get; set; }
}

[Table("blog_posts")]
public class BlogPost
{
    [Column("id")] public long Id { get; set; }
    [Column("title")] public string Title { get; set; } = string.Empty;
    [Column("slug")] public string Slug { get; set; } = string.Empty;
    [Column("excerpt")] public string? Excerpt { get; set; }
    [Column("content")] public string? Content { get; set; }
    [Column("image_url")] public string? ImageUrl { get; set; }
    [Column("author_id")] public Guid? AuthorId { get; set; }
    [Column("is_published")] public bool? IsPublished { get; set; }
    [Column("published_at")] public DateTimeOffset? PublishedAt { get; set; }
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
    [Column("updated_at")] public DateTimeOffset UpdatedAt { get; set; }
}

[Table("reviews")]
public class Review
{
    [Column("id")] public long Id { get; set; }
    [Column("author_name")] public string AuthorName { get; set; } = string.Empty;
    [Column("author_email")] public string? AuthorEmail { get; set; }
    [Column("user_id")] public Guid? UserId { get; set; }
    [Column("rating")] public int? Rating { get; set; }
    [Column("title")] public string? Title { get; set; }
    [Column("body")] public string Body { get; set; } = string.Empty;
    [Column("is_approved")] public bool? IsApproved { get; set; }
    [Column("created_at")] public DateTimeOffset CreatedAt { get; set; }
}

[Table("site_settings")]
public class SiteSetting
{
    [Key]
    [Column("key")] public string Key { get; set; } = string.Empty;
    [Column("value")] public string Value { get; set; } = "null";
    [Column("updated_at")] public DateTimeOffset UpdatedAt { get; set; }
}
