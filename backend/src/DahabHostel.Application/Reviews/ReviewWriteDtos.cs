using DahabHostel.Application.Common;

namespace DahabHostel.Application.Reviews;

/// <summary>
/// A review typed into the console, for the testimonials that arrive by word of
/// mouth or get imported. Same fields a guest would leave on the site.
/// </summary>
public sealed record ReviewWriteDto(
    string? AuthorName,
    string? Body,
    string? AuthorEmail = null,
    int? Rating = null,
    string? Title = null,
    bool? IsApproved = null);

public static class ReviewValidation
{
    public const int MaxNameLength = 120;
    public const int MaxTitleLength = 160;
    public const int MaxBodyLength = 4000;

    public static AppError? Validate(ReviewWriteDto input)
    {
        var errors = new Dictionary<string, string[]>();

        if (string.IsNullOrWhiteSpace(input.AuthorName))
        {
            errors["authorName"] = ["A guest name is required."];
        }
        else if (input.AuthorName.Trim().Length > MaxNameLength)
        {
            errors["authorName"] = [$"Keep the name under {MaxNameLength} characters."];
        }

        if (string.IsNullOrWhiteSpace(input.Body))
        {
            errors["body"] = ["The review text is required."];
        }
        else if (input.Body.Trim().Length > MaxBodyLength)
        {
            errors["body"] = [$"Keep the review under {MaxBodyLength} characters."];
        }

        if (input.Rating is < 1 or > 5)
        {
            errors["rating"] = ["Rating must be between 1 and 5."];
        }

        if (!string.IsNullOrWhiteSpace(input.AuthorEmail) && !input.AuthorEmail.Contains('@', StringComparison.Ordinal))
        {
            errors["authorEmail"] = ["That email address is not valid."];
        }

        if (!string.IsNullOrWhiteSpace(input.Title) && input.Title.Trim().Length > MaxTitleLength)
        {
            errors["title"] = [$"Keep the headline under {MaxTitleLength} characters."];
        }

        return errors.Count > 0
            ? new AppError(AppErrorKind.Validation, "The review has errors.", errors)
            : null;
    }
}
