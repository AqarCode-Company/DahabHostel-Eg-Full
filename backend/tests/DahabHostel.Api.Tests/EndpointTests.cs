using System.Net;
using System.Net.Http.Json;
using DahabHostel.Application.Requests;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace DahabHostel.Api.Tests;

public sealed class EndpointTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    [Fact]
    public async Task Health_reports_ok()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/health");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("ok", await response.Content.ReadAsStringAsync());
    }

    [Fact]
    public async Task The_root_redirects_to_the_docs()
    {
        var client = factory.CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        var response = await client.GetAsync("/");

        Assert.Equal(HttpStatusCode.Redirect, response.StatusCode);
        Assert.Equal("/swagger", response.Headers.Location?.OriginalString);

        var head = await client.SendAsync(new HttpRequestMessage(HttpMethod.Head, "/"));
        Assert.Equal(HttpStatusCode.Redirect, head.StatusCode);
    }

    [Fact]
    public async Task The_public_tour_list_is_reachable_without_a_token()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/api/v1/tours");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
    }

    [Fact]
    public async Task The_public_review_list_only_returns_approved_reviews()
    {
        factory.Reviews.Reviews.Clear();
        factory.Reviews.Reviews.Add(new Domain.Entities.Review { Id = 1, AuthorName = "Approved", Body = "Great", IsApproved = true, CreatedAt = DateTimeOffset.UnixEpoch });
        factory.Reviews.Reviews.Add(new Domain.Entities.Review { Id = 2, AuthorName = "Pending", Body = "Waiting", IsApproved = false, CreatedAt = DateTimeOffset.UnixEpoch });

        var client = factory.CreateClient();
        var reviews = await client.GetFromJsonAsync<List<Domain.Entities.Review>>("/api/v1/reviews");

        var only = Assert.Single(reviews!);
        Assert.Equal("Approved", only.AuthorName);
    }

    [Fact]
    public async Task The_admin_overview_requires_a_token()
    {
        var client = factory.CreateClient();

        var response = await client.GetAsync("/api/v1/admin/overview");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task A_valid_contact_form_is_created()
    {
        factory.Requests.Contacts.Clear();
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/v1/contact", new ContactRequestDto("Mona", "mona@example.com", "Hi", "A room please", null));

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Single(factory.Requests.Contacts);
    }

    [Fact]
    public async Task A_contact_form_with_a_bad_email_is_rejected()
    {
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/v1/contact", new ContactRequestDto("Mona", "nope", null, "Hello", null));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task A_filled_honeypot_is_accepted_quietly_and_writes_nothing()
    {
        factory.Requests.Contacts.Clear();
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync("/api/v1/contact", new ContactRequestDto("Bot", "bot@example.com", null, "spam", "http://spam.example"));

        Assert.Equal(HttpStatusCode.Accepted, response.StatusCode);
        Assert.Empty(factory.Requests.Contacts);
    }

    [Fact]
    public async Task A_booking_with_a_backwards_period_is_rejected()
    {
        var client = factory.CreateClient();

        var response = await client.PostAsJsonAsync(
            "/api/v1/bookings",
            new BookingRequestDto("Mona", "mona@example.com", "Double", new DateOnly(2026, 4, 5), new DateOnly(2026, 4, 1), 2, null, null));

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }
}
