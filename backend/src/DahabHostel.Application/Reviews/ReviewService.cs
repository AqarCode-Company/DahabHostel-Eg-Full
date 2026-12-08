using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Reviews;

public sealed class ReviewService(IReviewStore store, IClock clock)
{
    public Task<PagedResult<Review>> PageAsync(string? status, string? search, int? page, int? pageSize, CancellationToken ct)
    {
        var (currentPage, size) = Paging.Normalize(page, pageSize);
        return store.PageAsync(status, search, currentPage, size, ct);
    }

    public Task<Result<Review>> SetApprovedAsync(long id, bool approved, CancellationToken ct) =>
        ChangeAsync(id, review => review.IsApproved = approved, ct);

    public Task<bool> DeleteAsync(long id, CancellationToken ct) => store.DeleteAsync(id, ct);

    /// <summary>
    /// Adds a review by hand, for testimonials that never went through the site.
    /// </summary>
    public async Task<Result<Review>> CreateAsync(ReviewWriteDto input, CancellationToken ct)
    {
        var problem = ReviewValidation.Validate(input);
        if (problem is not null)
        {
            return Result<Review>.Fail(problem);
        }

        var review = new Review { CreatedAt = clock.UtcNow };
        Apply(review, input);
        await store.AddAsync(review, ct);

        return Result<Review>.Ok(review);
    }

    /// <summary>
    /// Edits the words a guest left, e.g. to fix a typo before publishing.
    /// </summary>
    public Task<Result<Review>> UpdateAsync(long id, ReviewWriteDto input, CancellationToken ct)
    {
        var problem = ReviewValidation.Validate(input);
        return problem is not null
            ? Task.FromResult(Result<Review>.Fail(problem))
            : ChangeAsync(id, review => Apply(review, input), ct);
    }

    private static void Apply(Review review, ReviewWriteDto input)
    {
        review.AuthorName = input.AuthorName!.Trim();
        review.AuthorEmail = string.IsNullOrWhiteSpace(input.AuthorEmail) ? null : input.AuthorEmail.Trim();
        review.Rating = input.Rating;
        review.Title = string.IsNullOrWhiteSpace(input.Title) ? null : input.Title.Trim();
        review.Body = input.Body!.Trim();

        if (input.IsApproved is not null)
        {
            review.IsApproved = input.IsApproved;
        }
    }

    private async Task<Result<Review>> ChangeAsync(long id, Action<Review> change, CancellationToken ct)
    {
        var review = await store.FindAsync(id, ct);
        if (review is null)
        {
            return Result<Review>.Fail(AppError.NotFound("Review not found."));
        }

        change(review);
        await store.UpdateAsync(review, ct);
        return Result<Review>.Ok(review);
    }
}
