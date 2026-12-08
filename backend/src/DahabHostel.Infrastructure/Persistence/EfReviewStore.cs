using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DahabHostel.Infrastructure.Persistence;

public sealed class EfReviewStore(DahabHostelDbContext db) : IReviewStore
{
    public async Task<IReadOnlyList<Review>> ListApprovedAsync(CancellationToken ct) =>
        await db.Reviews.AsNoTracking()
            .Where(review => review.IsApproved == true)
            .OrderByDescending(review => review.CreatedAt)
            .ToListAsync(ct);

    public async Task<PagedResult<Review>> PageAsync(string? status, string? search, int page, int pageSize, CancellationToken ct)
    {
        var query = db.Reviews.AsNoTracking();

        if (status is "pending")
        {
            query = query.Where(review => review.IsApproved != true);
        }
        else if (status is "approved")
        {
            query = query.Where(review => review.IsApproved == true);
        }

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = $"%{search.Trim()}%";
            query = query.Where(review => EF.Functions.ILike(review.AuthorName, term) || EF.Functions.ILike(review.Body, term));
        }

        var total = await query.CountAsync(ct);
        var items = await query.OrderByDescending(review => review.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return new PagedResult<Review>(items, total, page, pageSize, (int)Math.Ceiling(total / (double)pageSize));
    }

    public Task<Review?> FindAsync(long id, CancellationToken ct) => db.Reviews.FirstOrDefaultAsync(review => review.Id == id, ct);

    public async Task AddAsync(Review review, CancellationToken ct)
    {
        db.Reviews.Add(review);
        await db.SaveChangesAsync(ct);
    }

    public async Task UpdateAsync(Review review, CancellationToken ct)
    {
        db.Reviews.Update(review);
        await db.SaveChangesAsync(ct);
    }

    public async Task<bool> DeleteAsync(long id, CancellationToken ct) =>
        await db.Reviews.Where(review => review.Id == id).ExecuteDeleteAsync(ct) > 0;

    public Task<int> CountPendingAsync(CancellationToken ct) => db.Reviews.CountAsync(review => review.IsApproved != true, ct);

    public Task<int> CountAsync(CancellationToken ct) => db.Reviews.CountAsync(ct);

    public async Task<IReadOnlyList<int>> RatingsAsync(CancellationToken ct) =>
        await db.Reviews.AsNoTracking()
            .Where(review => review.Rating != null)
            .Select(review => review.Rating!.Value)
            .ToListAsync(ct);
}
