using System.Security.Claims;
using DahabHostel.Infrastructure;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;

namespace DahabHostel.Api.Auth;

/// <summary>
/// Supabase Auth proves who the caller is; the profiles table decides what they
/// may do. A signed-in user only reaches /api/v1/admin/* when their profile row
/// has role = 'admin', which is the same rule the RLS policies use.
/// </summary>
public sealed class AdminRoleRequirement : IAuthorizationRequirement;

public sealed class AdminRoleHandler(DahabHostelDbContext db) : AuthorizationHandler<AdminRoleRequirement>
{
    protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, AdminRoleRequirement requirement)
    {
        var subject = context.User.FindFirstValue("sub");

        if (!Guid.TryParse(subject, out var userId))
        {
            return;
        }

        var isAdmin = await db.Profiles
            .AsNoTracking()
            .AnyAsync(profile => profile.Id == userId && profile.Role == "admin");

        if (isAdmin)
        {
            context.Succeed(requirement);
        }
    }
}

public static class CurrentUser
{
    public static Guid? Id(ClaimsPrincipal principal) =>
        Guid.TryParse(principal.FindFirstValue("sub"), out var id) ? id : null;
}
