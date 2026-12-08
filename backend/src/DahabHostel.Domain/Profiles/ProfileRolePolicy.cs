namespace DahabHostel.Domain.Profiles;

/// <summary>
/// The rules for changing a profile's role. They live here so the API, the
/// dashboard and any future consumer share one answer, and so they can be
/// tested without a database.
/// </summary>
public static class ProfileRolePolicy
{
    public const string Guest = "guest";
    public const string Staff = "staff";
    public const string Admin = "admin";

    public static readonly IReadOnlyList<string> AllRoles = [Guest, Staff, Admin];

    public static bool IsKnownRole(string? role) =>
        role is not null && AllRoles.Contains(role);

    /// <summary>
    /// Returns the reason the change is refused, or null when it is allowed.
    /// </summary>
    public static string? Refuse(string? requestedRole, string currentRole, bool isSelf, int adminCount)
    {
        if (!IsKnownRole(requestedRole))
        {
            return "Role must be guest, staff or admin.";
        }

        if (isSelf && requestedRole != Admin)
        {
            return "You cannot remove your own administrator access.";
        }

        if (requestedRole != Admin && currentRole == Admin && adminCount <= 1)
        {
            return "The last administrator cannot be demoted.";
        }

        return null;
    }
}
