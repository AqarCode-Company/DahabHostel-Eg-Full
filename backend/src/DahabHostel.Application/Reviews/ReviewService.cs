using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Reviews;

public sealed class ReviewService(IReviewStore store)
{
    public Task<PagedResult<Review>> PageAsync(string? status, string? search, int? page, int? pageSize, CancellationToken ct)
    {
        var (currentPage, size) = Paging.Normalize(page, pageSize);
        return store.PageAsync(status, search, currentPage, size, ct);
    }

    public Task<Result<Review>> SetApprovedAsync(long id, bool approved, CancellationToken ct) =>
        ChangeAsync(id, review => review.IsApproved = approved, ct);

    public Task<bool> DeleteAsync(long id, CancellationToken ct) => store.DeleteAsync(id, ct);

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
