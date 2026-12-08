using System.Text;
using System.Text.Json.Serialization;
using DahabHostel.Api;
using DahabHostel.Api.Auth;
using DahabHostel.Api.Endpoints;
using DahabHostel.Api.OpenApi;
using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Catalog;
using DahabHostel.Application.Dashboard;
using DahabHostel.Application.Profiles;
using DahabHostel.Application.Requests;
using DahabHostel.Application.Reviews;
using DahabHostel.Application.Settings;
using DahabHostel.Infrastructure;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// Fail fast, and say what is missing in plain words. A host that starts with half
// its configuration throws later, deep inside EF or the JWT handler, where the
// message is unreadable.
var configurationErrors = StartupConfiguration.Validate(builder.Configuration);
if (configurationErrors.Count > 0)
{
    throw new InvalidOperationException(
        "The API cannot start because required configuration is missing:" + Environment.NewLine +
        string.Join(Environment.NewLine, configurationErrors.Select(error => "  - " + error)) + Environment.NewLine +
        "On MonsterASP set these under Scripting -> Environment variables, then restart the application. " +
        "See docs/DEPLOY-MONSTERASP.md.");
}

builder.Services.AddInfrastructure(builder.Configuration);

// Use cases. They only know the Application interfaces; the implementations
// arrive from Infrastructure.
builder.Services.AddScoped<CatalogQueryService>();
builder.Services.AddScoped<AdminCatalogService>();
builder.Services.AddScoped<RequestSubmissionService>();
builder.Services.AddScoped<RequestInboxService>();
builder.Services.AddScoped<DashboardService>();
builder.Services.AddScoped<ReviewService>();
builder.Services.AddScoped<ProfileService>();
builder.Services.AddScoped<SettingsService>();

builder.Services.ConfigureHttpJsonOptions(options =>
{
    options.SerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
});

// The OpenAPI document is built in every environment, so the public Swagger UI
// always describes the API that is actually deployed.
builder.Services.AddOpenApi("v1", options => options.AddDocumentTransformer<BearerSecuritySchemeTransformer>()
                                 .AddOperationTransformer<BearerOperationTransformer>());

var supabaseUrl = builder.Configuration["Supabase:Url"];
var jwtSecret = builder.Configuration["Supabase:JwtSecret"];

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateAudience = false,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromSeconds(30)
        };

        if (!string.IsNullOrWhiteSpace(jwtSecret))
        {
            // Legacy Supabase projects sign access tokens with the project JWT secret (HS256).
            options.TokenValidationParameters.ValidateIssuer = false;
            options.TokenValidationParameters.IssuerSigningKey =
                new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret));
        }
        else if (!string.IsNullOrWhiteSpace(supabaseUrl))
        {
            // Newer projects use asymmetric signing keys published at /auth/v1/.well-known/jwks.json.
            options.Authority = $"{supabaseUrl.TrimEnd('/')}/auth/v1";
            options.RequireHttpsMetadata = true;
        }
    });

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("Admin", policy =>
    {
        policy.RequireAuthenticatedUser();
        policy.AddRequirements(new AdminRoleRequirement());
    });
});

builder.Services.AddScoped<IAuthorizationHandler, AdminRoleHandler>();

// Origins come from Cors:AllowedOrigins (Cors__AllowedOrigins__0, __1, ... on the
// host). Never a wildcard, and never AllowCredentials: the SPA sends a bearer
// token, not a cookie.
var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod();
    });
});

builder.Services.AddPublicFormRateLimiting(builder.Configuration);

var app = builder.Build();

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.UseRateLimiter();

// Liveness: answers without touching the database, so the host's health check
// stays cheap and cannot flap when Postgres is briefly unreachable.
app.MapGet("/health", () => Results.Ok(new { status = "ok", service = "dahabhostel-api" }));

// Readiness: says whether the API can actually reach its database.
app.MapGet("/health/ready", async (DahabHostelDbContext db, CancellationToken ct) =>
{
    var reachable = await db.Database.CanConnectAsync(ct);
    return reachable
        ? Results.Ok(new { status = "ready", database = "reachable" })
        : Results.Json(new { status = "not-ready", database = "unreachable" }, statusCode: StatusCodes.Status503ServiceUnavailable);
});

var swaggerEnabled = builder.Configuration.GetValue("Swagger:Enabled", true);
if (swaggerEnabled)
{
    // Public on purpose: the API is a public catalogue and the dashboard talks to
    // the same routes. Set Swagger__Enabled=false to take the UI and document down.
    app.MapOpenApi();
    app.UseSwaggerUI(options =>
    {
        options.RoutePrefix = "swagger";
        options.SwaggerEndpoint("/openapi/v1.json", "Dahab Hostel API v1");
        options.DocumentTitle = "Dahab Hostel API";
        options.DisplayRequestDuration();
    });
}

// The bare host is what people type and what the host's landing page links to, so
// send it to the docs instead of answering 404. Temporary on purpose: the target
// can move later without browsers holding on to the old one.
// GET and HEAD both, because link checkers and uptime monitors probe with HEAD and
// a 405 there reads as a broken host.
var rootTarget = swaggerEnabled ? "/swagger" : "/health";
app.MapMethods("/", new[] { "GET", "HEAD" }, () => Results.Redirect(rootTarget, permanent: false));

app.MapPublicEndpoints();
app.MapAdminEndpoints();

app.Run();

/// <summary>
/// Exposed so the integration tests can host the real pipeline with
/// WebApplicationFactory.
/// </summary>
public partial class Program;
