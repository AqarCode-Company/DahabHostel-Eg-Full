namespace DahabHostel.Api;

/// <summary>
/// Checks the settings the API cannot run without, before the host is built, so a
/// misconfigured deployment fails with a list of variable names instead of an
/// exception from somewhere inside EF Core.
/// </summary>
public static class StartupConfiguration
{
    public static IReadOnlyList<string> Validate(IConfiguration configuration)
    {
        var errors = new List<string>();

        if (string.IsNullOrWhiteSpace(configuration.GetConnectionString("Postgres")))
        {
            errors.Add("ConnectionStrings__Postgres is missing (the PostgreSQL connection string).");
        }

        var supabaseUrl = configuration["Supabase:Url"];
        var jwtSecret = configuration["Supabase:JwtSecret"];
        if (string.IsNullOrWhiteSpace(supabaseUrl) && string.IsNullOrWhiteSpace(jwtSecret))
        {
            errors.Add("Supabase__Url is missing (and no Supabase__JwtSecret fallback is set), so tokens cannot be validated.");
        }

        var origins = configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
        if (origins.Length == 0)
        {
            errors.Add("Cors__AllowedOrigins__0 is missing: at least one frontend origin is required.");
        }
        else if (origins.Any(origin => origin.Trim() == "*"))
        {
            errors.Add("Cors__AllowedOrigins must list exact origins; a wildcard is not accepted.");
        }

        return errors;
    }
}
