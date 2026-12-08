using DahabHostel.Domain.Requests;
using Xunit;

namespace DahabHostel.Domain.Tests;

public sealed class BookingPeriodTests
{
    [Fact]
    public void Checkout_after_checkin_is_valid() =>
        Assert.True(BookingPeriod.IsValid(new DateOnly(2026, 3, 1), new DateOnly(2026, 3, 4)));

    [Fact]
    public void Checkout_before_checkin_is_refused() =>
        Assert.False(BookingPeriod.IsValid(new DateOnly(2026, 3, 4), new DateOnly(2026, 3, 1)));

    [Fact]
    public void Same_day_stay_is_refused() =>
        Assert.False(BookingPeriod.IsValid(new DateOnly(2026, 3, 4), new DateOnly(2026, 3, 4)));

    [Fact]
    public void Missing_dates_are_allowed_because_the_form_is_an_enquiry() =>
        Assert.True(BookingPeriod.IsValid(null, null));
}
