using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Abstractions;

public interface IReviewStore
{
    Task<IReadOnlyList<Review>> ListApprovedAsync(CancellationToken ct);

    Task<PagedResult<Review>> PageAsync(string? status, string? search, int page, int pageSize, CancellationToken ct);

    Task<Review?> FindAsync(long id, CancellationToken ct);

    Task AddAsync(Review review, CancellationToken ct);

    Task UpdateAsync(Review review, CancellationToken ct);

    Task<bool> DeleteAsync(long id, CancellationToken ct);

    Task<int> CountPendingAsync(CancellationToken ct);

    Task<int> CountAsync(CancellationToken ct);

    Task<IReadOnlyList<int>> RatingsAsync(CancellationToken ct);
}
