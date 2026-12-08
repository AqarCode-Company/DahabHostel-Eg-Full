using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Abstractions;

public interface IProfileStore
{
    Task<PagedResult<Profile>> PageAsync(string? search, int page, int pageSize, CancellationToken ct);

    Task<Profile?> FindAsync(Guid id, CancellationToken ct);

    Task<int> CountAsync(CancellationToken ct);

    Task<int> CountAdminsAsync(CancellationToken ct);

    Task UpdateAsync(Profile profile, CancellationToken ct);

    Task<bool> IsAdminAsync(Guid id, CancellationToken ct);
}
