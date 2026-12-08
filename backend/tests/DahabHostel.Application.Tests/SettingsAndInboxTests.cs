using DahabHostel.Application.Common;
using DahabHostel.Application.Requests;
using DahabHostel.Application.Settings;
using DahabHostel.Domain.Entities;
using DahabHostel.TestSupport;
using Xunit;

namespace DahabHostel.Application.Tests;

public sealed class SettingsServiceTests
{
    private static SettingsService Build(out FakeSettingsStore store)
    {
        store = new FakeSettingsStore();
        return new SettingsService(store, new FixedClock(DateTimeOffset.UnixEpoch));
    }

    [Fact]
    public async Task A_json_value_is_stored()
    {
        var service = Build(out var store);

        var result = await service.PutAsync("hero_title", "\"Dahab Hostel\"", CancellationToken.None);

        Assert.True(result.Succeeded);
        Assert.Equal("\"Dahab Hostel\"", store.Settings["hero_title"].Value);
    }

    [Fact]
    public async Task A_value_that_is_not_json_is_refused()
    {
        var service = Build(out _);

        var result = await service.PutAsync("hero_title", "not json", CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.Validation, result.Error!.Kind);
    }

    [Fact]
    public async Task An_empty_key_is_refused()
    {
        var service = Build(out _);

        Assert.False((await service.PutAsync("   ", "{}", CancellationToken.None)).Succeeded);
    }

    [Fact]
    public async Task A_key_longer_than_the_limit_is_refused()
    {
        var service = Build(out _);

        Assert.False((await service.PutAsync(new string('k', SettingsService.MaxKeyLength + 1), "{}", CancellationToken.None)).Succeeded);
    }
}

public sealed class RequestInboxServiceTests
{
    private static FakeRequestStore WithBookings(int count)
    {
        var store = new FakeRequestStore();
        for (var i = 1; i <= count; i++)
        {
            store.Bookings.Add(new BookingRequest { Id = i, Name = $"Guest {i}", Email = $"g{i}@dahab.test", CreatedAt = DateTimeOffset.UnixEpoch.AddDays(i) });
        }

        return store;
    }

    [Fact]
    public async Task A_page_defaults_to_the_first_page_of_twenty()
    {
        var service = new RequestInboxService(WithBookings(45));

        var page = await service.PageAsync(RequestKind.Bookings, null, null, null, CancellationToken.None);

        Assert.Equal(1, page.Page);
        Assert.Equal(20, page.PageSize);
        Assert.Equal(45, page.Total);
        Assert.Equal(3, page.TotalPages);
    }

    [Fact]
    public async Task An_oversized_page_size_is_clamped()
    {
        var service = new RequestInboxService(WithBookings(5));

        var page = await service.PageAsync(RequestKind.Bookings, null, 1, 5000, CancellationToken.None);

        Assert.Equal(20, page.PageSize);
    }

    [Fact]
    public async Task A_negative_page_falls_back_to_the_first_page()
    {
        var service = new RequestInboxService(WithBookings(5));

        var page = await service.PageAsync(RequestKind.Bookings, null, -3, 10, CancellationToken.None);

        Assert.Equal(1, page.Page);
    }

    [Fact]
    public async Task Deleting_a_missing_row_reports_false()
    {
        var service = new RequestInboxService(WithBookings(2));

        Assert.False(await service.DeleteAsync(RequestKind.Bookings, 99, CancellationToken.None));
        Assert.True(await service.DeleteAsync(RequestKind.Bookings, 1, CancellationToken.None));
    }
}
