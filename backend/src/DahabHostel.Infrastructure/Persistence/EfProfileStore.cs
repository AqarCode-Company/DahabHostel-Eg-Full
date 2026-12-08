using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;
using Microsoft.EntityFrameworkCore;

namespace DahabHostel.Infrastructure.Persistence;

public sealed class EfProfileStore(DahabHostelDbContext db) : IProfileStore
{
    public async Task<PagedResult<Profile>> PageAsync(string? search, int page, int pageSize, CancellationToken ct)
    {
        var query = db.Profiles.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var term = $"%{search.Trim()}%";
            query = query.Where(profile =>
                (profile.Email != null && EF.Functions.ILike(profile.Email, term)) ||
                (profile.FullName != null && EF.Functions.ILike(profile.FullName, term)));
        }

        var total = await query.CountAsync(ct);
        var items = await query.OrderByDescending(profile => profile.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(ct);

        return new PagedResult<Profile>(items, total, page, pageSize, (int)Math.Ceiling(total / (double)pageSize));
    }

    public Task<Profile?> FindAsync(Guid id, CancellationToken ct) => db.Profiles.FirstOrDefaultAsync(profile => profile.Id == id, ct);

    public Task<int> CountAsync(CancellationToken ct) => db.Profiles.CountAsync(ct);

    public Task<int> CountAdminsAsync(CancellationToken ct) => db.Profiles.CountAsync(profile => profile.Role == "admin", ct);

    public async Task UpdateAsync(Profile profile, CancellationToken ct)
    {
        db.Profiles.Update(profile);
        await db.SaveChangesAsync(ct);
    }

    public Task<bool> IsAdminAsync(Guid id, CancellationToken ct) =>
        db.Profiles.AsNoTracking().AnyAsync(profile => profile.Id == id && profile.Role == "admin", ct);
}
