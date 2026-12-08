using DahabHostel.Application.Common;
using DahabHostel.Application.Profiles;
using DahabHostel.Application.Requests;
using DahabHostel.Application.Reviews;
using DahabHostel.Domain.Entities;
using DahabHostel.TestSupport;
using Xunit;

namespace DahabHostel.Application.Tests;

/// <summary>
/// The writes the console gained: adding and editing a review, correcting a
/// request, and editing an account's details.
/// </summary>
public sealed class AdminWriteTests
{
    private static readonly DateTimeOffset Now = DateTimeOffset.UnixEpoch;

    private static (ReviewService Service, FakeReviewStore Store) Reviews()
    {
        var store = new FakeReviewStore();
        return (new ReviewService(store, new FixedClock(Now)), store);
    }

    [Fact]
    public async Task A_review_needs_words()
    {
        var (service, store) = Reviews();

        var result = await service.CreateAsync(new ReviewWriteDto("Sara", "   "), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.Validation, result.Error!.Kind);
        Assert.Contains("body", result.Error.ValidationErrors!.Keys);
        Assert.Empty(store.Reviews);
    }

    [Fact]
    public async Task A_review_is_added_and_trimmed()
    {
        var (service, store) = Reviews();

        var result = await service.CreateAsync(
            new ReviewWriteDto(" Sara ", " Lovely stay ", Rating: 5, IsApproved: true), CancellationToken.None);

        Assert.True(result.Succeeded);
        var saved = Assert.Single(store.Reviews);
        Assert.Equal("Sara", saved.AuthorName);
        Assert.Equal("Lovely stay", saved.Body);
        Assert.Equal(5, saved.Rating);
        Assert.True(saved.IsApproved);
        Assert.Equal(Now, saved.CreatedAt);
    }

    [Fact]
    public async Task A_rating_outside_one_to_five_is_refused()
    {
        var (service, store) = Reviews();

        var result = await service.CreateAsync(new ReviewWriteDto("Sara", "Fine", Rating: 9), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Contains("rating", result.Error!.ValidationErrors!.Keys);
        Assert.Empty(store.Reviews);
    }

    [Fact]
    public async Task Editing_a_review_that_is_gone_reports_not_found()
    {
        var (service, _) = Reviews();

        var result = await service.UpdateAsync(404, new ReviewWriteDto("Sara", "Fine"), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.NotFound, result.Error!.Kind);
    }

    [Fact]
    public async Task Editing_a_review_keeps_the_words_it_is_given()
    {
        var (service, store) = Reviews();
        store.Reviews.Add(new Review { Id = 3, AuthorName = "Typo", Body = "Grate stay", CreatedAt = Now });

        var result = await service.UpdateAsync(3, new ReviewWriteDto("Fixed", "Great stay", Rating: 4), CancellationToken.None);

        Assert.True(result.Succeeded);
        var saved = Assert.Single(store.Reviews);
        Assert.Equal("Fixed", saved.AuthorName);
        Assert.Equal("Great stay", saved.Body);
        Assert.Equal(4, saved.Rating);
    }

    [Fact]
    public async Task A_request_update_writes_the_row()
    {
        var store = new FakeRequestStore();
        store.Bookings.Add(new BookingRequest { Id = 7, Name = "Old", Email = "old@dahab.test", CreatedAt = Now });
        var service = new RequestInboxService(store);

        var result = await service.UpdateAsync(
            RequestKind.Bookings,
            7,
            new RequestWriteDto(" New ", "new@dahab.test", Room: "Sea view", Guests: 3),
            CancellationToken.None);

        Assert.True(result.Succeeded);
        var row = Assert.Single(store.Bookings);
        Assert.Equal("New", row.Name);
        Assert.Equal("new@dahab.test", row.Email);
        Assert.Equal("Sea view", row.Room);
        Assert.Equal(3, row.Guests);
    }

    [Fact]
    public async Task A_negative_party_size_is_refused()
    {
        var store = new FakeRequestStore();
        store.Bookings.Add(new BookingRequest { Id = 7, Name = "Old", Email = "old@dahab.test", CreatedAt = Now });
        var service = new RequestInboxService(store);

        var result = await service.UpdateAsync(
            RequestKind.Bookings, 7, new RequestWriteDto("Guest", "g@dahab.test", Guests: -1), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Contains("guests", result.Error!.ValidationErrors!.Keys);
    }

    [Fact]
    public async Task Checking_out_before_checking_in_is_refused()
    {
        var service = new RequestInboxService(new FakeRequestStore());

        var result = await service.UpdateAsync(
            RequestKind.Bookings,
            1,
            new RequestWriteDto("Guest", "g@dahab.test", CheckIn: new DateOnly(2026, 5, 10), CheckOut: new DateOnly(2026, 5, 9)),
            CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Contains("checkOut", result.Error!.ValidationErrors!.Keys);
    }

    [Fact]
    public async Task Updating_a_missing_request_reports_not_found()
    {
        var service = new RequestInboxService(new FakeRequestStore());

        var result = await service.UpdateAsync(
            RequestKind.Pickups, 99, new RequestWriteDto("Guest", "g@dahab.test"), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.NotFound, result.Error!.Kind);
    }

    [Fact]
    public async Task An_account_keeps_a_name()
    {
        var store = new FakeProfileStore();
        var id = Guid.NewGuid();
        store.Profiles.Add(new Profile { Id = id, Email = "a@dahab.test", Role = "guest", CreatedAt = Now });
        var service = new ProfileService(store, new FixedClock(Now));

        var result = await service.UpdateDetailsAsync(id, new ProfileWriteDto("   "), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Contains("fullName", result.Error!.ValidationErrors!.Keys);
    }

    [Fact]
    public async Task Account_details_are_saved()
    {
        var store = new FakeProfileStore();
        var id = Guid.NewGuid();
        store.Profiles.Add(new Profile { Id = id, Email = "a@dahab.test", Role = "guest", CreatedAt = Now });
        var service = new ProfileService(store, new FixedClock(Now));

        var result = await service.UpdateDetailsAsync(
            id, new ProfileWriteDto(" Mostafa ", "+20 100 000 0000"), CancellationToken.None);

        Assert.True(result.Succeeded);
        var saved = Assert.Single(store.Profiles);
        Assert.Equal("Mostafa", saved.FullName);
        Assert.Equal("+20 100 000 0000", saved.Phone);
        Assert.Equal(Now, saved.UpdatedAt);
    }
}
