using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;
using DahabHostel.Domain.Profiles;

namespace DahabHostel.Application.Profiles;

public sealed class ProfileService(IProfileStore store, IClock clock)
{
    public Task<PagedResult<Profile>> PageAsync(string? search, int? page, int? pageSize, CancellationToken ct)
    {
        var (currentPage, size) = Paging.Normalize(page, pageSize);
        return store.PageAsync(search, currentPage, size, ct);
    }

    /// <summary>
    /// Changes a role, refusing the two moves that would lock everyone out:
    /// demoting yourself, and demoting the last administrator.
    /// </summary>
    public async Task<Result<Profile>> ChangeRoleAsync(Guid id, string? requestedRole, Guid? actingUserId, CancellationToken ct)
    {
        var role = requestedRole?.Trim().ToLowerInvariant();

        if (!ProfileRolePolicy.IsKnownRole(role))
        {
            return Result<Profile>.Fail(AppError.Invalid("role", "Role must be guest, staff or admin."));
        }

        var profile = await store.FindAsync(id, ct);
        if (profile is null)
        {
            return Result<Profile>.Fail(AppError.NotFound("Profile not found."));
        }

        var adminCount = await store.CountAdminsAsync(ct);
        var refusal = ProfileRolePolicy.Refuse(role, profile.Role, isSelf: profile.Id == actingUserId, adminCount);

        if (refusal is not null)
        {
            return Result<Profile>.Fail(AppError.Conflict(refusal));
        }

        profile.Role = role!;
        profile.UpdatedAt = clock.UtcNow;
        await store.UpdateAsync(profile, ct);

        return Result<Profile>.Ok(profile);
    }
}
