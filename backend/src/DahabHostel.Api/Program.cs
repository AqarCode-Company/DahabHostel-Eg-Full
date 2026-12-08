using System.Text;
using System.Text.Json.Serialization;
using DahabHostel.Api.Auth;
using DahabHostel.Api.Endpoints;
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
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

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

builder.Services.AddOpenApi();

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

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        if (allowedOrigins.Length == 0)
        {
            policy.WithOrigins("http://localhost:4200");
        }
        else
        {
            policy.WithOrigins(allowedOrigins);
        }

        policy.AllowAnyHeader().AllowAnyMethod();
    });
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors();
app.UseAuthentication();
app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "ok", service = "dahabhostel-api" }));
app.MapPublicEndpoints();
app.MapAdminEndpoints();

app.Run();

/// <summary>
/// Exposed so the integration tests can host the real pipeline with
/// WebApplicationFactory.
/// </summary>
public partial class Program;
