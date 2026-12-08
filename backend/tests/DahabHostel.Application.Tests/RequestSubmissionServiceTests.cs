using DahabHostel.Application.Common;
using DahabHostel.Application.Requests;
using DahabHostel.TestSupport;
using Xunit;

namespace DahabHostel.Application.Tests;

public sealed class RequestSubmissionServiceTests
{
    private static readonly DateTimeOffset Now = new(2026, 3, 1, 9, 30, 0, TimeSpan.Zero);

    private static (RequestSubmissionService Service, FakeRequestStore Store) Build()
    {
        var store = new FakeRequestStore();
        return (new RequestSubmissionService(store, new FixedClock(Now)), store);
    }

    [Fact]
    public async Task A_valid_contact_message_is_stored_with_the_clock_time()
    {
        var (service, store) = Build();

        var result = await service.SubmitContactAsync(new ContactRequestDto("Mona", "mona@example.com", "Hi", "Do you have a room?", null), CancellationToken.None);

        Assert.True(result.Succeeded);
        var saved = Assert.Single(store.Contacts);
        Assert.Equal("Mona", saved.Name);
        Assert.Equal("mona@example.com", saved.Email);
        Assert.Equal(Now, saved.CreatedAt);
    }

    [Fact]
    public async Task A_message_without_an_at_sign_is_rejected_and_nothing_is_written()
    {
        var (service, store) = Build();

        var result = await service.SubmitContactAsync(new ContactRequestDto("Mona", "mona.example.com", null, "Hello", null), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.Validation, result.Error!.Kind);
        Assert.Contains("email", result.Error.ValidationErrors!.Keys);
        Assert.Empty(store.Contacts);
    }

    [Fact]
    public async Task A_missing_name_is_rejected()
    {
        var (service, _) = Build();

        var result = await service.SubmitContactAsync(new ContactRequestDto("  ", "mona@example.com", null, "Hello", null), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Contains("name", result.Error!.ValidationErrors!.Keys);
    }

    [Fact]
    public async Task The_honeypot_is_rejected_without_writing()
    {
        var (service, store) = Build();

        var result = await service.SubmitContactAsync(new ContactRequestDto("Bot", "bot@example.com", null, "spam", "http://spam.example"), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Empty(store.Contacts);
    }

    [Fact]
    public async Task A_message_longer_than_the_limit_is_rejected()
    {
        var (service, _) = Build();
        var longMessage = new string('x', RequestValidation.MaxMessageLength + 1);

        var result = await service.SubmitContactAsync(new ContactRequestDto("Mona", "mona@example.com", null, longMessage, null), CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Contains("message", result.Error!.ValidationErrors!.Keys);
    }

    [Fact]
    public async Task A_booking_with_a_backwards_period_is_rejected()
    {
        var (service, store) = Build();

        var result = await service.SubmitBookingAsync(
            new BookingRequestDto("Mona", "mona@example.com", "Double", new DateOnly(2026, 4, 5), new DateOnly(2026, 4, 1), 2, null, null),
            CancellationToken.None);

        Assert.False(result.Succeeded);
        Assert.Equal(AppErrorKind.Validation, result.Error!.Kind);
        Assert.Empty(store.Bookings);
    }

    [Fact]
    public async Task A_valid_booking_is_stored()
    {
        var (service, store) = Build();

        var result = await service.SubmitBookingAsync(
            new BookingRequestDto("Mona", "mona@example.com", "Double", new DateOnly(2026, 4, 1), new DateOnly(2026, 4, 5), 2, "Late arrival", null),
            CancellationToken.None);

        Assert.True(result.Succeeded);
        var saved = Assert.Single(store.Bookings);
        Assert.Equal("Double", saved.Room);
        Assert.Equal(Now, saved.CreatedAt);
    }

    [Fact]
    public async Task A_valid_pickup_is_stored()
    {
        var (service, store) = Build();

        var result = await service.SubmitAirportPickupAsync(
            new AirportPickupDto("Mona", "mona@example.com", "+201000000000", "CAI", "2026-04-01", "22:15", "MS985", 2, null),
            CancellationToken.None);

        Assert.True(result.Succeeded);
        var saved = Assert.Single(store.Pickups);
        Assert.Equal("MS985", saved.FlightNo);
    }

    [Fact]
    public async Task A_valid_tour_request_is_stored()
    {
        var (service, store) = Build();

        var result = await service.SubmitTourRequestAsync(
            new TourRequestDto("Mona", "mona@example.com", 2, "April", "Sinai", "Interested", null),
            CancellationToken.None);

        Assert.True(result.Succeeded);
        Assert.Single(store.Tours);
    }
}
