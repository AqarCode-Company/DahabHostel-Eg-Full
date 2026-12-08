using DahabHostel.Application.Abstractions;
using DahabHostel.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace DahabHostel.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("Postgres");

        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException(
                "ConnectionStrings:Postgres is not configured. Set it to the Supabase session pooler URI " +
                "(host aws-0-<region>.pooler.supabase.com, port 5432, user postgres.<project-ref>).");
        }

        return services.AddInfrastructureCore(options =>
            options.UseNpgsql(connectionString, npgsql =>
            {
                npgsql.EnableRetryOnFailure(maxRetryCount: 3, maxRetryDelay: TimeSpan.FromSeconds(5), errorCodesToAdd: null);
                npgsql.CommandTimeout(30);
            }));
    }

    /// <summary>
    /// Registers the persistence layer without choosing a provider, so tests can
    /// swap in an in-memory database and the API tests never need Postgres.
    /// </summary>
    public static IServiceCollection AddInfrastructureCore(
        this IServiceCollection services,
        Action<DbContextOptionsBuilder> configureDatabase)
    {
        services.AddDbContext<DahabHostelDbContext>(configureDatabase);

        services.AddScoped<ICatalogStore, EfCatalogStore>();
        services.AddScoped<IRequestStore, EfRequestStore>();
        services.AddScoped<IProfileStore, EfProfileStore>();
        services.AddScoped<IReviewStore, EfReviewStore>();
        services.AddScoped<ISettingsStore, EfSettingsStore>();
        services.AddSingleton<IClock, SystemClock>();

        return services;
    }
}
