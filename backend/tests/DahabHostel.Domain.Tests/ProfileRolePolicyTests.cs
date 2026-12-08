using DahabHostel.Domain.Profiles;
using Xunit;

namespace DahabHostel.Domain.Tests;

public sealed class ProfileRolePolicyTests
{
    [Theory]
    [InlineData("guest")]
    [InlineData("staff")]
    [InlineData("admin")]
    public void Known_roles_are_accepted(string role) => Assert.True(ProfileRolePolicy.IsKnownRole(role));

    [Theory]
    [InlineData("owner")]
    [InlineData("")]
    [InlineData(null)]
    public void Unknown_roles_are_refused(string? role) => Assert.False(ProfileRolePolicy.IsKnownRole(role));

    [Fact]
    public void Changing_someone_else_to_staff_is_allowed() =>
        Assert.Null(ProfileRolePolicy.Refuse(ProfileRolePolicy.Staff, ProfileRolePolicy.Guest, isSelf: false, adminCount: 3));

    [Fact]
    public void You_cannot_demote_yourself() =>
        Assert.Equal(
            "You cannot remove your own administrator access.",
            ProfileRolePolicy.Refuse(ProfileRolePolicy.Staff, ProfileRolePolicy.Admin, isSelf: true, adminCount: 3));

    [Fact]
    public void You_can_stay_an_admin() =>
        Assert.Null(ProfileRolePolicy.Refuse(ProfileRolePolicy.Admin, ProfileRolePolicy.Admin, isSelf: true, adminCount: 1));

    [Fact]
    public void The_last_administrator_cannot_be_demoted() =>
        Assert.Equal(
            "The last administrator cannot be demoted.",
            ProfileRolePolicy.Refuse(ProfileRolePolicy.Guest, ProfileRolePolicy.Admin, isSelf: false, adminCount: 1));

    [Fact]
    public void One_of_several_administrators_can_be_demoted() =>
        Assert.Null(ProfileRolePolicy.Refuse(ProfileRolePolicy.Guest, ProfileRolePolicy.Admin, isSelf: false, adminCount: 2));

    [Fact]
    public void An_unknown_role_is_refused_before_any_other_rule() =>
        Assert.Equal(
            "Role must be guest, staff or admin.",
            ProfileRolePolicy.Refuse("owner", ProfileRolePolicy.Admin, isSelf: true, adminCount: 1));
}
