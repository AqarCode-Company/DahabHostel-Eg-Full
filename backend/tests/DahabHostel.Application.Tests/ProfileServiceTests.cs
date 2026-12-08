using DahabHostel.Application.Common;
using DahabHostel.Application.Profiles;
using DahabHostel.Domain.Entities;
using DahabHostel.TestSupport;
using Xunit;

namespace DahabHostel.Application.Tests;

public sealed class ProfileServiceTests
{
    private static readonly Guid AdminId = Guid.Parse("11111111-1111-1111-1111-111111111111");
    private static readonly Guid OtherId = Guid.Parse("22222222-2222-2222-2222-222222222222");

    private static (ProfileService Service, FakeProfileStore Store) Build()
    {
        var store = new FakeProfileStore();
        store.Profiles.Add(new Profile { Id = AdminId, Email = "admin@dahab.test", Role = "admin", CreatedAt = DateTimeOffset.UnixEpoch });
        store.Profiles.Add(new Profile { Id = OtherId, Email = "guest@dahab.test", Role = "guest", CreatedAt = DateTimeOffset.UnixEpoch });
        return (new ProfileService(store, new FixedClock(DateTimeOffset.UnixEpoch)), store);
    }

    [Fact]
    public async Task Promoting_a_guest_to_staff_works()
    {
        var (service, store) = Build();

        var result = await service.ChangeRoleAsync(OtherId, "staff", AdminId, CancellationToken.None);

        Assert.True(result.Succeeded);
        Assert.Equal("staff", store.Profiles.Single(profile => profile.Id == OtherId).Role);
    }

    [Fact]
    public async Task A_different_administrator_can_be_demoted_when_another_remains()
    {
        var (service, store) = Build();
        store.Profiles.Add(new Profile { Id = Guid.NewGuid(), Email = "second@dahab.test", Role = "admin" });

        var result = await service.ChangeRoleAsync(AdminId, "guest", OtherId, CancellationToken.None);

        Assert.True(result.Succeeded);
        Assert.Equal("guest", store.Profiles.Single(profile => profile.Id == AdminId).Role);
    }

    [Fact]
    public async Task The_last_administrator_cannot_be_demoted()
    {
        var (service, _) = Build();

        var result = await service.ChangeRoleAsync(AdminId, "guest", OtherId, CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.Conflict, result.Error!.Kind);
    }

    [Fact]
    public async Task You_cannot_demote_yourself()
    {
        var (service, store) = Build();
        store.Profiles.Add(new Profile { Id = Guid.NewGuid(), Email = "second@dahab.test", Role = "admin" });

        var result = await service.ChangeRoleAsync(AdminId, "staff", AdminId, CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.Conflict, result.Error!.Kind);
    }

    [Fact]
    public async Task An_unknown_role_is_a_validation_error()
    {
        var (service, _) = Build();

        var result = await service.ChangeRoleAsync(OtherId, "owner", AdminId, CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.Validation, result.Error!.Kind);
    }

    [Fact]
    public async Task An_unknown_profile_is_not_found()
    {
        var (service, _) = Build();

        var result = await service.ChangeRoleAsync(Guid.NewGuid(), "staff", AdminId, CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.NotFound, result.Error!.Kind);
    }
}
