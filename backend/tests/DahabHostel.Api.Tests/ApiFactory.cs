using DahabHostel.Application.Abstractions;
using DahabHostel.TestSupport;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace DahabHostel.Api.Tests;

/// <summary>
/// Hosts the real pipeline (routing, auth, JSON options) with the persistence
/// layer replaced by the in-memory doubles, so the tests need no database.
/// </summary>
public class ApiFactory : WebApplicationFactory<Program>
{
    public FakeCatalogStore Catalog { get; } = new();

    public FakeRequestStore Requests { get; } = new();

    public FakeProfileStore Profiles { get; } = new();

    public FakeReviewStore Reviews { get; } = new();

    public FakeSettingsStore Settings { get; } = new();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Development");
        builder.UseSetting("ConnectionStrings:Postgres", "Host=localhost;Port=5432;Database=dahab_tests;Username=test;Password=test");
        builder.UseSetting("Supabase:Url", "https://test.supabase.co");

        ConfigureExtraSettings(builder);

        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<ICatalogStore>();
            services.RemoveAll<IRequestStore>();
            services.RemoveAll<IProfileStore>();
            services.RemoveAll<IReviewStore>();
            services.RemoveAll<ISettingsStore>();
            services.RemoveAll<IClock>();

            services.AddSingleton<ICatalogStore>(Catalog);
            services.AddSingleton<IRequestStore>(Requests);
            services.AddSingleton<IProfileStore>(Profiles);
            services.AddSingleton<IReviewStore>(Reviews);
            services.AddSingleton<ISettingsStore>(Settings);
            services.AddSingleton<IClock>(new FixedClock(new DateTimeOffset(2026, 3, 1, 9, 30, 0, TimeSpan.Zero)));
        });
    }

    /// <summary>Lets a test tighten configuration, such as the rate-limit budget.</summary>
    protected virtual void ConfigureExtraSettings(IWebHostBuilder builder)
    {
    }
}
