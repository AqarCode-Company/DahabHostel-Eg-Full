using System.Security.Claims;
using DahabHostel.Application.Abstractions;
using Microsoft.AspNetCore.Authorization;

namespace DahabHostel.Api.Auth;

/// <summary>
/// Supabase Auth proves who the caller is; the profiles table decides what they
/// may do. A signed-in user only reaches /api/v1/admin/* when their profile row
/// has role = 'admin', which is the same rule the RLS policies use.
/// </summary>
public sealed class AdminRoleRequirement : IAuthorizationRequirement;

public sealed class AdminRoleHandler(IProfileStore profiles) : AuthorizationHandler<AdminRoleRequirement>
{
    protected override async Task HandleRequirementAsync(AuthorizationHandlerContext context, AdminRoleRequirement requirement)
    {
        if (CurrentUser.Id(context.User) is not { } userId)
        {
            return;
        }

        if (await profiles.IsAdminAsync(userId, CancellationToken.None))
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
