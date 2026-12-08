using System.Text.Json;
using DahabHostel.Application.Abstractions;
using DahabHostel.Application.Common;
using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Settings;

public sealed class SettingsService(ISettingsStore store, IClock clock)
{
    public const int MaxKeyLength = 160;

    public Task<IReadOnlyList<SiteSetting>> ListAsync(CancellationToken ct) => store.ListAsync(ct);

    /// <summary>
    /// Values are jsonb, so the payload has to parse as JSON before it is stored.
    /// </summary>
    public async Task<Result<SiteSetting>> PutAsync(string key, string? rawJson, CancellationToken ct)
    {
        if (string.IsNullOrWhiteSpace(key) || key.Length > MaxKeyLength)
        {
            return Result<SiteSetting>.Fail(AppError.Invalid("key", "Setting keys must be 1-160 characters."));
        }

        if (string.IsNullOrWhiteSpace(rawJson))
        {
            return Result<SiteSetting>.Fail(AppError.Invalid("value", "A JSON value is required."));
        }

        try
        {
            using var _ = JsonDocument.Parse(rawJson);
        }
        catch (JsonException)
        {
            return Result<SiteSetting>.Fail(AppError.Invalid("value", "Value must be valid JSON."));
        }

        var setting = await store.UpsertAsync(key, rawJson, clock.UtcNow, ct);
        return Result<SiteSetting>.Ok(setting);
    }
}
