using System.Globalization;
using System.Threading.RateLimiting;
using Microsoft.AspNetCore.RateLimiting;

namespace DahabHostel.Api;

/// <summary>
/// The public form endpoints are the only write path a stranger can reach, so they
/// carry their own budget per client address.
/// </summary>
public static class RateLimits
{
    /// <summary>Policy name applied to the four public form endpoints.</summary>
    public const string PublicForms = "public-forms";

    public static IServiceCollection AddPublicFormRateLimiting(this IServiceCollection services, IConfiguration configuration)
    {
        var permitLimit = configuration.GetValue("RateLimiting:PublicForms:PermitLimit", 10);
        var windowSeconds = configuration.GetValue("RateLimiting:PublicForms:WindowSeconds", 60);

        services.AddRateLimiter(options =>
        {
            options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

            options.AddPolicy(PublicForms, httpContext =>
                RateLimitPartition.GetFixedWindowLimiter(
                    // Partitioned on the caller's address. Behind the host's proxy that may
                    // be the proxy itself, which makes the limit stricter, never looser.
                    partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
                    factory: _ => new FixedWindowRateLimiterOptions
                    {
                        PermitLimit = permitLimit,
                        Window = TimeSpan.FromSeconds(windowSeconds),
                        QueueLimit = 0,
                    }));

            options.OnRejected = (context, _) =>
            {
                if (context.Lease.TryGetMetadata(MetadataName.RetryAfter, out var retryAfter))
                {
                    context.HttpContext.Response.Headers.RetryAfter =
                        ((int)Math.Ceiling(retryAfter.TotalSeconds)).ToString(CultureInfo.InvariantCulture);
                }

                return ValueTask.CompletedTask;
            };
        });

        return services;
    }
}

/// <summary>
/// Refuses a request whose declared body is larger than a form could ever need, before
/// the endpoint reads or validates it.
/// </summary>
public sealed class BodySizeLimitFilter(int maxBytes) : IEndpointFilter
{
    public async ValueTask<object?> InvokeAsync(EndpointFilterInvocationContext context, EndpointFilterDelegate next)
    {
        var length = context.HttpContext.Request.ContentLength;
        if (length is > 0 && length > maxBytes)
        {
            return Results.Problem(
                title: "Request body too large",
                detail: $"A form submission may not exceed {maxBytes} bytes.",
                statusCode: StatusCodes.Status413PayloadTooLarge);
        }

        return await next(context);
    }
}
