using DahabHostel.Domain.Entities;

namespace DahabHostel.Application.Abstractions;

public interface ISettingsStore
{
    Task<IReadOnlyList<SiteSetting>> ListAsync(CancellationToken ct);

    Task<SiteSetting> UpsertAsync(string key, string jsonValue, DateTimeOffset now, CancellationToken ct);
}
