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
    /// Edits the details the console owns. The email is Supabase Auth's copy, so
    /// it is not editable here: changing it in one place only would desync them.
    /// </summary>
    public async Task<Result<Profile>> UpdateDetailsAsync(Guid id, ProfileWriteDto input, CancellationToken ct)
    {
        var errors = new Dictionary<string, string[]>();
        var fullName = input.FullName?.Trim();
        var phone = input.Phone?.Trim();
        var avatar = input.AvatarUrl?.Trim();

        if (string.IsNullOrWhiteSpace(fullName))
        {
            errors["fullName"] = ["A name is required."];
        }
        else if (fullName.Length > 120)
        {
            errors["fullName"] = ["Keep the name under 120 characters."];
        }

        if (phone is { Length: > 40 })
        {
            errors["phone"] = ["Keep the phone number under 40 characters."];
        }

        if (!string.IsNullOrWhiteSpace(avatar) && !IsImagePath(avatar))
        {
            errors["avatarUrl"] = ["Use an image path that starts with / or http."];
        }

        if (errors.Count > 0)
        {
            return Result<Profile>.Fail(new AppError(AppErrorKind.Validation, "The account has errors.", errors));
        }

        var profile = await store.FindAsync(id, ct);
        if (profile is null)
        {
            return Result<Profile>.Fail(AppError.NotFound("Profile not found."));
        }

        profile.FullName = fullName;
        profile.Phone = string.IsNullOrWhiteSpace(phone) ? null : phone;
        profile.AvatarUrl = string.IsNullOrWhiteSpace(avatar) ? null : avatar;
        profile.UpdatedAt = clock.UtcNow;
        await store.UpdateAsync(profile, ct);

        return Result<Profile>.Ok(profile);
    }

    private static bool IsImagePath(string value) =>
        value.StartsWith('/') || value.StartsWith("http://", StringComparison.OrdinalIgnoreCase) || value.StartsWith("https://", StringComparison.OrdinalIgnoreCase);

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
