using System.Net;
using System.Net.Http.Json;
using DahabHostel.Application.Requests;
using Microsoft.AspNetCore.Hosting;
using Xunit;

namespace DahabHostel.Api.Tests;

/// <summary>
/// The four public forms are the only write path a stranger can reach, so they are
/// budgeted per caller and refuse bodies larger than a form could need.
/// </summary>
public sealed class PublicFormProtectionTests
{
    private sealed class TightBudgetFactory : ApiFactory
    {
        protected override void ConfigureExtraSettings(IWebHostBuilder builder)
        {
            builder.UseSetting("RateLimiting:PublicForms:PermitLimit", "2");
            builder.UseSetting("RateLimiting:PublicForms:WindowSeconds", "60");
        }
    }

    private static ContactRequestDto Contact() =>
        new("Visitor", "visitor@example.com", "Hello", "A short message.", null);

    [Fact]
    public async Task A_caller_over_the_form_budget_gets_429_with_retry_after()
    {
        using var factory = new TightBudgetFactory();
        var client = factory.CreateClient();

        var first = await client.PostAsJsonAsync("/api/v1/contact", Contact());
        var second = await client.PostAsJsonAsync("/api/v1/contact", Contact());
        var third = await client.PostAsJsonAsync("/api/v1/contact", Contact());

        Assert.Equal(HttpStatusCode.Created, first.StatusCode);
        Assert.Equal(HttpStatusCode.Created, second.StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, third.StatusCode);
        Assert.True(third.Headers.TryGetValues("Retry-After", out var retryAfter));
        Assert.NotEmpty(retryAfter!);
    }

    [Fact]
    public async Task The_budget_is_shared_by_all_four_forms()
    {
        using var factory = new TightBudgetFactory();
        var client = factory.CreateClient();

        var contact = await client.PostAsJsonAsync("/api/v1/contact", Contact());
        var pickup = await client.PostAsJsonAsync("/api/v1/airport-pickups", new AirportPickupDto(
            "Visitor", "visitor@example.com", "01000000000", "SSH", "2026-12-20", "14:00", "MS123", 2, null));
        var blocked = await client.PostAsJsonAsync("/api/v1/tour-requests", new TourRequestDto(
            "Visitor", "visitor@example.com", 2, "December", "Dahab", "A short message.", null));

        Assert.Equal(HttpStatusCode.Created, contact.StatusCode);
        Assert.Equal(HttpStatusCode.Created, pickup.StatusCode);
        Assert.Equal(HttpStatusCode.TooManyRequests, blocked.StatusCode);
    }

    [Fact]
    public async Task A_body_larger_than_a_form_needs_is_refused()
    {
        using var factory = new ApiFactory();
        var client = factory.CreateClient();

        var oversized = Contact() with { Message = new string('x', 20_000) };

        var response = await client.PostAsJsonAsync("/api/v1/contact", oversized);

        Assert.Equal(HttpStatusCode.RequestEntityTooLarge, response.StatusCode);
    }
}
